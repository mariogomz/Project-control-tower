// ---------- Almacén en Google: los datos viven en la hoja del equipo. Misma forma de usarse que el almacén de la otra torre.
const Almacen = (() => {
  const COLS = ['ficha', 'indicadores', 'mediciones', 'riesgos', 'supuestos', 'permisos', 'decisiones', 'hitos', 'avance', 'gasto', 'senales', 'cambios', 'peticiones', 'propuestas', 'historial'];
  const TODAS = [...COLS, 'mensajes', 'avisos'], CADA = 15000;
  let modo = 'abriendo', D = nuevo(), avisar = () => {}, revision = '', turno = 0, mandando = 0, cola = null, extra = { hayIA: false, rotas: [], hoy: '', correo: '' };
  function nuevo() { return Object.fromEntries(TODAS.map(c => [c, {}])); }
  const copia = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
  const claveDe = (col, id) => col === 'ficha' ? 'principal' : id;
  const enD = (col, id) => col === 'ficha' ? (D.ficha.id ? D.ficha : null) : D[col][id] || null;
  function poner(col, id, obj) { if (col === 'ficha') D.ficha = obj || {}; else if (obj) D[col][id] = obj; else delete D[col][id]; }
  const limpiar = o => { const x = { ...o }; delete x._v; delete x._sello; return x; };
  const llave = (c, id) => c + '/' + claveDe(c, id);

  class Conflicto extends Error {}
  function traducir(e) { return e instanceof Conflicto ? e : e?.tipo === 'conflicto' ? new Conflicto(e.message) : e; }
  function recibir(x) {
    if (x.igual) { const cambio = JSON.stringify(x.rotas || []) !== JSON.stringify(extra.rotas); if (cambio) extra = { ...extra, rotas: x.rotas || [] }; return cambio; }
    D = { ...nuevo(), ...x.datos }; for (const c of TODAS) D[c] = D[c] || {};
    revision = x.revision; extra = { hayIA: x.hayIA, rotas: x.rotas, hoy: x.hoy, correo: x.correo || '' }; modo = 'compartida'; return true;
  }
  const letrero = si => { mandando += si ? 1 : -1; document.body.classList.toggle('guardando', mandando > 0); };

  // Manda varios cambios juntos: entran todos o ninguno.
  async function mandar(ops) {
    turno++; letrero(true);
    try {
      const x = await Servidor.pedir('guardar', { ops }, 'Google tardó demasiado en contestar. Recarga la página y revisa si tu cambio quedó.');
      for (const g of x.registros) poner(g.col, g.id, g.obj);
      for (const g of x.historial || []) D.historial[g.id] = g;
      revision = ''; // la próxima lectura trae todo: así no se pierde lo que alguien más guardó en medio
      avisar(); return x.registros;
    } catch (e) {
      const t = traducir(e);
      if (t instanceof Conflicto || e.red) await cargar(true).catch(() => {});
      throw t;
    } finally { turno++; letrero(false); }
  }
  const versionDe = (col, id) => cola?.v.has(llave(col, id)) ? cola.v.get(llave(col, id)) : enD(col, id)?._v || 0;
  async function pedir(op) {
    if (!cola) return (await mandar([op])).find(g => g.col === op.col && g.id === op.id)?.obj;
    // Dentro de un lote no viaja nada todavía: se contesta con lo que va a quedar
    const listo = op.tipo === 'borrar' ? null : { ...op.obj, id: op.id, _v: op.version + 1 };
    cola.ops.push(op); cola.v.set(llave(op.col, op.id), listo ? listo._v : 0); cola.nuevos[op.col] = { ...(cola.nuevos[op.col] || {}), ...(listo && { [op.id]: listo }) };
    return listo;
  }
  function guardar(col, id, obj, { quien, accion, origen = 'persona', version, grupo } = {}) {
    id = claveDe(col, id); const sabe = versionDe(col, id);
    if (cola?.v.has(llave(col, id))) version = sabe;
    return pedir({ tipo: 'guardar', col, id, obj: { ...limpiar(copia(obj)), id }, version: version ?? sabe, quien, accion, origen, grupo });
  }
  async function crear(col, obj, op = {}) {
    for (let n = 0; ; n++) {
      const id = Motor.siguienteId(col, { ...D[col], ...(cola?.nuevos[col] || {}) });
      try { return await pedir({ tipo: 'crear', col, id, obj: { ...limpiar(copia(obj)), id }, version: 0, origen: 'persona', ...op }); }
      catch (e) { if (!(e instanceof Conflicto)) throw e; if (n > 2) throw new Error('No se guardó: varias personas están creando registros a la vez. Vuelve a intentar.'); }
    }
  }
  async function borrar(col, id, { quien, accion, version, grupo } = {}) { await pedir({ tipo: 'borrar', col, id: claveDe(col, id), version: version ?? versionDe(col, id), quien, accion, origen: 'persona', grupo }); }
  async function lote(hacer) {
    if (cola) return hacer();
    cola = { ops: [], v: new Map(), nuevos: {} };
    let sale, ops;
    try { sale = await hacer(); ops = cola.ops; } finally { cola = null; }
    if (ops.length) await mandar(ops);
    return sale;
  }
  async function reemplazar(datos, { quien, accion, avance = () => {} }) {
    turno++; letrero(true); avance(0, 1);
    try {
      const n = Object.fromEntries(COLS.map(c => [c, Object.fromEntries(Object.entries(c === 'ficha' ? {} : datos?.[c] || {}).map(([k, o]) => [k, limpiar(o)]))])); n.ficha = limpiar(datos?.ficha || {});
      recibir(await Servidor.pedir('reemplazar', { datos: n, quien, accion })); avance(1, 1); avisar();
    } catch (e) { throw traducir(e); } finally { turno++; letrero(false); }
  }
  async function cargar(todo) {
    const mio = turno, x = await Servidor.pedir(modo === 'abriendo' ? 'abrir' : 'cambios', { revision: todo ? '' : revision });
    if (mio !== turno && !todo) return false; // mientras leía se guardó algo: esta copia ya es vieja
    if (recibir(x)) { avisar(); return true; }
    return false;
  }
  async function abrir({ alCambiar, alFallar }) {
    avisar = alCambiar;
    try { await cargar(true); } catch (e) { return alFallar(e); }
    let fallas = 0, leyendo = false;
    const mira = async () => {
      if (document.hidden || leyendo || mandando || cola) return;
      leyendo = true;
      try { await cargar(); if (fallas > 2) decir('Volvió la conexión con la hoja.'); fallas = 0; }
      catch (e) { if (e.tipo === 'enlace') { decir(e.message, true); return clearInterval(reloj); } if (++fallas === 3) decir('La página perdió la conexión con la hoja. Lo que ves puede ser viejo.', true); }
      finally { leyendo = false; }
    };
    const reloj = setInterval(mira, CADA);
    document.addEventListener('visibilitychange', mira);
  }
  const respaldo = semana => ({ formato: 'torre-1', fecha: new Date().toISOString(), ...(Number.isFinite(semana) && { semana }), datos: Object.fromEntries(COLS.map(c => [c, copia(D[c])])) });
  return { abrir, lote, guardar, crear, borrar, reemplazar, respaldo, Conflicto, cargar, get extra() { return extra; }, get datos() { return D; }, get modo() { return modo; }, version: (c, id) => enD(c, id)?._v || 0 };
})();
