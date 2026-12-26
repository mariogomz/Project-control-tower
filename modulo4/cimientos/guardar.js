// PIEZA «Guardar»: ya está probada. No la edites; se usa como dice referencia/datos.md.
// Publicada en claude.ai guarda en la base compartida. Abierta como archivo guarda en este navegador.
const Guardar = (() => {
  let COLS = ['ficha', 'historial'], PREFIJO = {}, CLAVE = 'torre-1';
  let db = null, modo = 'abriendo', D = nuevo(), avisar = () => {}, oyendo = new Set(), falla = () => {};
  function nuevo() { return Object.fromEntries(COLS.map(c => [c, {}])); }
  const copia = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
  const azar = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const claveDe = (col, id) => col === 'ficha' ? 'principal' : id;
  const enD = (col, id) => col === 'ficha' ? (D.ficha.id ? D.ficha : null) : D[col][id] || null;
  function poner(col, id, obj) { if (col === 'ficha') D.ficha = obj || {}; else if (obj) D[col][id] = obj; else delete D[col][id]; }

  class Conflicto extends Error {}

  // ---- navegador
  const caja = {
    leer() { try { const t = localStorage.getItem(CLAVE); return t ? { ...nuevo(), ...JSON.parse(t) } : nuevo(); } catch (e) { throw new Error('Este navegador no deja guardar datos en la página. Descarga un respaldo antes de cerrar.'); } },
    escribir(d) { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { throw new Error('No se guardó: el navegador no tiene espacio o no permite guardar. Descarga un respaldo de tu torre.'); } },
  };
  // ---- acceso común
  async function fresco(col, id) {
    if (modo === 'compartida') { const s = await db.doc(`${col}/${claveDe(col, id)}`).get(); return s.exists ? copia(s.data()) : null; }
    D = caja.leer(); return copia(enD(col, id));
  }
  async function grabar(col, id, obj) {
    if (modo === 'compartida') {
      const ref = db.doc(`${col}/${claveDe(col, id)}`);
      if (obj) await ref.set(obj); else await ref.delete();
      const s = await ref.get(), queda = s.exists ? s.data() : null;
      if ((queda?._sello || null) !== (obj?._sello || null)) return false;
      poner(col, id, copia(obj)); return true;
    }
    poner(col, id, obj); caja.escribir(D);
    return (caja.leer(), true);
  }
  function traducir(e) {
    if (e instanceof Conflicto) return e;
    const c = e?.code || '';
    if (/perm|denied|forbidden|not_granted/i.test(c + e?.message)) return new Error('No tienes permiso para guardar en esta torre. Pide a quien la creó que te dé acceso de colaborador.');
    if (/rate/i.test(c)) return new Error('Hay demasiados cambios al mismo tiempo. Espera unos segundos y vuelve a guardar.');
    return e instanceof Error && !c ? e : new Error('No se guardó. Revisa tu conexión y vuelve a intentar.');
  }
  async function apuntar(m) {
    const cuando = new Date().toISOString(), id = cuando.replace(/\D/g, '').slice(0, 17) + '-' + azar().slice(0, 4);
    try { await grabar('historial', id, { id, cuando, _sello: azar(), ...m }); } catch (e) { console.warn('historial', e); }
  }
  // Siguiente identificador: I1, I2, I3… según el prefijo de la colección.
  function siguienteId(col, mapa) {
    const p = PREFIJO[col] || col[0].toUpperCase();
    return p + (Math.max(0, ...Object.keys(mapa).map(k => k.startsWith(p) ? Number(k.slice(p.length)) || 0 : 0)) + 1);
  }
  // Una tarjeta nueva puede traer su propia colección: se agrega sin tocar esta pieza.
  function conocer(cols) { for (const c of cols) if (!COLS.includes(c)) { COLS.push(c); D[c] ||= {}; if (db) escuchar(c); } }
  const limpiar = o => { const x = { ...o }; delete x._v; delete x._sello; return x; };

  // Guarda un registro. version: la que la persona tenía enfrente cuando empezó a editar.
  async function guardar(col, id, obj, { quien, accion, origen = 'persona', version } = {}) {
    try {
      const antes = await fresco(col, id);
      if (version !== undefined && (antes?._v || 0) !== version) throw new Conflicto('Alguien cambió este registro mientras lo editabas.');
      const listo = { ...limpiar(copia(obj)), id: claveDe(col, id), _v: (antes?._v || 0) + 1, _sello: azar() };
      if (!await grabar(col, id, listo)) throw new Conflicto('Alguien guardó este registro al mismo tiempo que tú.');
      if (col !== 'propuestas') await apuntar({ quien, accion, origen, coleccion: col, objetivo: listo.id, antes: antes && limpiar(antes), despues: limpiar(listo) });
      avisar(); return listo;
    } catch (e) { throw traducir(e); }
  }
  async function crear(col, obj, op = {}) {
    for (let n = 0; n < 4; n++) {
      if (modo === 'compartida') { const s = await db.collection(col).get(); D[col] = Object.fromEntries(s.docs.map(x => [x.id, copia(x.data())])); } else D = caja.leer();
      const id = siguienteId(col, D[col]);
      try { return await guardar(col, id, { ...obj, id }, { ...op, version: 0 }); } catch (e) { if (!(e instanceof Conflicto)) throw e; }
    }
    throw new Error('No se guardó: varias personas están creando registros a la vez. Vuelve a intentar.');
  }
  async function borrar(col, id, { quien, accion, version } = {}) {
    try {
      const antes = await fresco(col, id);
      if (version !== undefined && (antes?._v || 0) !== version) throw new Conflicto('Alguien cambió este registro mientras lo editabas.');
      await grabar(col, id, null);
      if (col !== 'propuestas') await apuntar({ quien, accion, origen: 'persona', coleccion: col, objetivo: id, antes: antes && limpiar(antes), despues: null });
      avisar();
    } catch (e) { throw traducir(e); }
  }
  // Reemplaza todo: cargar ejemplo, importar respaldo o bloque, borrar.
  async function reemplazar(datos, { quien, accion, avance = () => {} }) {
    conocer(Object.keys(datos || {}).filter(c => datos[c] && typeof datos[c] === 'object'));
    const n = nuevo(); for (const c of COLS) if (datos?.[c]) n[c] = copia(datos[c]);
    try {
      if (modo !== 'compartida') { D = n; caja.escribir(D); }
      else {
        const pasos = [];
        for (const c of COLS) {
          const hay = await db.collection(c).get(), quiere = c === 'ficha' ? (n.ficha.id ? { principal: n.ficha } : {}) : n[c];
          for (const [id, o] of Object.entries(quiere)) pasos.push(() => db.doc(`${c}/${id}`).set({ ...o, id, _v: (o._v || 0) + 1, _sello: azar() }));
          for (const s of hay.docs) if (!quiere[s.id]) pasos.push(() => db.doc(`${c}/${s.id}`).delete());
        }
        let hechos = 0;
        const fila = [...pasos], obrero = async () => {
          for (let p; (p = fila.shift());) {
            for (let k = 0; ; k++) try { await p(); break; } catch (e) { if (k > 5 || !/rate/i.test(e?.code || '')) throw e; await new Promise(r => setTimeout(r, 800 * (k + 1))); }
            avance(++hechos, pasos.length);
          }
        };
        await Promise.all([obrero(), obrero(), obrero(), obrero()]);
        // Se vuelve a leer lo guardado: trae las versiones que la base puso, sin ellas la primera edición chocaría.
        for (const c of COLS) { const m = Object.fromEntries((await db.collection(c).get()).docs.map(x => [x.id, copia(x.data())])); if (c === 'ficha') D.ficha = m.principal || {}; else D[c] = m; }
      }
      await apuntar({ quien, accion, origen: 'persona', coleccion: 'todo', objetivo: '', antes: null, despues: null });
      avisar();
    } catch (e) { throw traducir(e); }
  }
  function abrirLocal() { modo = 'navegador'; D = caja.leer(); conocer(Object.keys(D)); addEventListener('storage', e => { if (e.key === CLAVE) { D = caja.leer(); avisar(); } }); avisar(); }
  function escuchar(c) {
    if (oyendo.has(c)) return; oyendo.add(c);
    db.collection(c).onSnapshot(s => {
      const m = Object.fromEntries(s.docs.map(x => [x.id, copia(x.data())]));
      if (c === 'ficha') D.ficha = m.principal || {}; else D[c] = m;
      if (!s.metadata?.fromCache || s.docs.length) listas.add(c);
      if (COLS.every(x => listas.has(x))) { modo = 'compartida'; avisar(); }
    }, e => falla(traducir(e)));
  }
  const listas = new Set();
  // colecciones: { indicadores: 'I', riesgos: 'R', … } nombre → letra del identificador.
  async function abrir({ clave, colecciones = {}, alCambiar = () => {}, alFallar = e => console.error(e) }) {
    if (clave) CLAVE = clave;
    if (location.protocol === 'file:') CLAVE += location.pathname; // cada carpeta guarda lo suyo
    PREFIJO = { ...colecciones }; COLS = [...new Set(['ficha', ...Object.keys(colecciones), 'historial'])]; D = nuevo();
    avisar = () => alCambiar(D, modo); falla = alFallar;
    if (!window.claude?.use) return abrirLocal();
    db = await window.claude.use('db');
    if (!db) return alFallar(new Error('Esta vista no puede abrir los datos compartidos. Entra a claude.ai con tu cuenta y vuelve a abrir el enlace.'));
    COLS.forEach(escuchar);
  }
  const respaldo = () => ({ formato: 'torre-1', fecha: new Date().toISOString(), datos: Object.fromEntries(COLS.map(c => [c, copia(D[c])])) });
  // Respaldo a un archivo. Dentro de claude.ai el navegador no deja descargar: ahí se copia el texto.
  function descargar(nombre = 'respaldo.json') {
    if (window.claude?.use) return false;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(respaldo(), null, 1)], { type: 'application/json' })); a.download = nombre;
    document.body.append(a); a.click(); a.remove(); return true;
  }
  return { abrir, guardar, crear, borrar, reemplazar, respaldo, descargar, Conflicto, get datos() { return D; }, get modo() { return modo; }, version: (c, id) => enD(c, id)?._v || 0 };
})();
