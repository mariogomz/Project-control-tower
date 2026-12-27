// La hoja de Google es la base de datos: una pestaña por tema, una fila por registro.
// Todo lo que toca la hoja está aquí. Los nombres que terminan en «_» no se pueden llamar desde la página.
const SIN_REVISION = ['historial', 'avisos', 'mensajes'];      // solo las escribe la torre
const NATURALES = ['mediciones', 'avance', 'gasto'];           // su clave sale de la semana y lo que miden
const INTERNAS = { historial: 500, mensajes: 100 };            // cuántas filas recientes viajan a la página
const TOPE_CELDA = 49000;
var MEM = {};                                                  // memoria de esta ejecución; cada llamada empieza en cero

function libro_() {
  if (MEM.libro) return MEM.libro;
  let l = null;
  try { l = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { /* se busca por su clave */ }
  if (!l && prop_('HOJA_ID')) l = SpreadsheetApp.openById(prop_('HOJA_ID'));
  if (!l) throw new Error('La torre no encuentra su hoja. Abre la hoja y elige Torre de control › Preparar la torre.');
  return MEM.libro = l;
}
const zona_ = () => MEM.zona || (MEM.zona = libro_().getSpreadsheetTimeZone() || Session.getScriptTimeZone());
const hoy_ = d => Utilities.formatDate(d || new Date(), zona_(), 'yyyy-MM-dd');
const hora_ = () => Number(Utilities.formatDate(new Date(), zona_(), 'H'));

// ---------- ajustes y llaves (viven en las propiedades del proyecto, nunca en una celda)
function props_() { return MEM.props || (MEM.props = PropertiesService.getScriptProperties().getProperties()); }
function prop_(k) { return props_()[k] || ''; }
function ponerProp_(k, v) {
  const s = PropertiesService.getScriptProperties();
  if (v === null || v === undefined || v === '') { s.deleteProperty(k); delete props_()[k]; }
  else { s.setProperty(k, String(v)); props_()[k] = String(v); }
}
function propJson_(k, otro) { try { return JSON.parse(prop_(k)) || otro; } catch (e) { return otro; } }

// ---------- candado: una escritura a la vez
function conCandado_(hacer) {
  if (MEM.candado) return hacer();
  const c = LockService.getScriptLock();
  try { c.waitLock(25000); } catch (e) { throw new Error('La torre está guardando otra cosa. Espera unos segundos y vuelve a intentar.'); }
  MEM.candado = true;
  try { return hacer(); }
  finally { try { SpreadsheetApp.flush(); } finally { MEM.candado = false; c.releaseLock(); } }
}
const nuevaRevision_ = () => ponerProp_('REVISION', `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);

// ---------- pestañas
const cabezaDe_ = col => [...Object.keys(Nucleo.ESQUEMA[col]), '_v', ...(SIN_REVISION.includes(col) ? [] : ['_huella'])];
function pestana_(col) {
  const l = libro_();
  let h = l.getSheetByName(col);
  if (h) return h;
  h = l.insertSheet(col, l.getSheets().length);
  const filas = col === 'ficha' ? [['campo', 'valor']] : [cabezaDe_(col)];
  if (filas[0].length > h.getMaxColumns()) h.insertColumnsAfter(h.getMaxColumns(), filas[0].length - h.getMaxColumns());
  h.getRange(1, 1, h.getMaxRows(), h.getMaxColumns()).setNumberFormat('@');
  h.getRange(1, 1, 1, filas[0].length).setValues(filas).setFontWeight('bold');
  h.setFrozenRows(1);
  return h;
}
function escribir_(h, fila, columna, valores) {
  if (!valores.length || !valores[0].length) return;
  const f = fila + valores.length - 1, c = columna + valores[0].length - 1;
  if (f > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), Math.max(f - h.getMaxRows(), 50));
  if (c > h.getMaxColumns()) h.insertColumnsAfter(h.getMaxColumns(), c - h.getMaxColumns());
  h.getRange(fila, columna, valores.length, valores[0].length).setNumberFormat('@').setValues(valores);
}
const celdaFecha_ = v => Object.prototype.toString.call(v) === '[object Date]' ? Utilities.formatDate(v, zona_(), 'yyyy-MM-dd') : v;

// ---------- cuidar la hoja de lo que alguien escribe a mano
const ESENCIAL = { indicadores: 'nombre', riesgos: 'riesgo', supuestos: 'supuesto', permisos: 'accion', decisiones: 'decision', hitos: 'hito', senales: 'texto', cambios: 'solicitud', peticiones: 'pido' };
function ultimoBueno_(col, id) {
  if (SIN_REVISION.includes(col) || !id) return null;
  const h = Object.values(tabla_('historial').filas).map(f => f.obj).filter(x => x.coleccion === col && x.objetivo === id).sort((a, b) => a.cuando < b.cuando ? 1 : -1)[0];
  return h ? h.despues : null;
}
// Si a una columna le cambiaron el título, se lo devuelve: los datos siguen debajo. Regresa las columnas que ya no están.
// Una columna que agregó el equipo no es un título cambiado, aunque una versión nueva de la torre espere ahí una suya: o ya se leía con ese nombre, o sus vecinas no son las de la que falta.
function cuidarTitulos_(col, t, filas) {
  const sabe = cabezaDe_(col), faltan = [], lleno = x => x !== '' && x !== null && x !== undefined;
  const yaSeLeiaAsi = f => { const o = {}; let sello = ''; t.cabeza.forEach((k, j) => { const c = celdaFecha_(f[j]); if (!k || !lleno(c) || k === '_v') return; if (k === '_huella') { sello = String(c); return; } const x = Nucleo.leerCampo(col, k, c); if (lleno(x)) o[k] = x; }); return !!sello && sello === Nucleo.huella(col, o); };
  const esDelEquipo = j => t.cabeza[j - 1] !== sabe[j - 1] && t.cabeza[j + 1] !== sabe[j + 1] || filas.some(f => lleno(f[j]) && yaSeLeiaAsi(f));
  sabe.forEach((k, j) => {
    if (t.cabeza.includes(k)) return;
    const hay = t.cabeza[j];
    if (j < t.cabeza.length && !sabe.includes(hay) && !(hay && esDelEquipo(j))) {
      t.hoja.getRange(1, j + 1).setValue(k); t.cabeza[j] = k;
      bitacora_('hoja', `En la pestaña «${col}» el título «${k}» decía «${hay || 'nada'}». La torre lo devolvió a su lugar.`, 'error');
    } else faltan.push(k);
  });
  return faltan;
}
const ilegibles_ = () => Object.values(MEM).flatMap(t => (t && t.ilegibles) || []);

// ---------- leer
// Devuelve { hoja, cabeza, filas: { id: { n: fila, obj } }, orden, porArreglar }
function leerPestana_(col) {
  const h = pestana_(col), t = { hoja: h, cabeza: [], filas: {}, orden: [], porArreglar: [], repetidas: [], ilegibles: [] };
  let v;
  if (col === 'historial' || col === 'mensajes') {               // crecen sin fin: solo lo reciente
    const ult = h.getLastRow(), ancho = Math.max(h.getLastColumn(), 1), desde = Math.max(2, ult - INTERNAS[col] + 1);
    v = [h.getRange(1, 1, 1, ancho).getValues()[0]];
    if (ult >= 2) v = v.concat(h.getRange(desde, 1, ult - desde + 1, ancho).getValues());
    t.desde = desde;
  } else { v = h.getDataRange().getValues(); t.desde = 2; }
  if (col === 'ficha') return leerFicha_(t, v);
  t.cabeza = v[0].map(x => String(x).trim());
  if (!t.cabeza.includes('id')) throw new Error(`En la pestaña «${col}» falta la columna «id» en la primera fila. Deshaz el cambio con Ctrl+Z o desde Archivo › Historial de versiones.`);
  const perdidas = cuidarTitulos_(col, t, v.slice(1));
  for (let i = 1; i < v.length; i++) {
    const obj = {}, malas = [];
    let lleno = false, sello = '';
    t.cabeza.forEach((k, j) => {
      if (!k) return;
      const celda = celdaFecha_(v[i][j]);
      if (celda === '' || celda === null) return;
      if (k === '_huella') { sello = String(celda); return; }
      if (k === '_v') { obj._v = Number(celda) || 0; return; }
      const x = Nucleo.leerCampo(col, k, celda);
      if (x !== null && x !== undefined && x !== '') { obj[k] = x; lleno = true; }
      else malas.push([k, String(celda)]);
    });
    if (!lleno) continue;
    if (obj.id) obj.id = String(obj.id).trim();
    const f = { n: t.desde + i - 1, obj, sello, tocada: !SIN_REVISION.includes(col) && sello !== Nucleo.huella(col, obj) };
    const eje = ESENCIAL[col];
    if (eje && f.tocada && obj.id && !obj[eje] && !malas.some(m => m[0] === eje)) malas.push([eje, '']);
    if (malas.length && !SIN_REVISION.includes(col)) {           // se queda con lo último que entendió y lo dice
      const bueno = obj._v ? ultimoBueno_(col, obj.id) : null;
      for (const [k, dice] of malas) {
        const queda = bueno && bueno[k] !== undefined && bueno[k] !== null && bueno[k] !== '';
        if (queda) obj[k] = bueno[k];
        t.ilegibles.push(`Pestaña «${col}», fila ${f.n}, columna «${k}»: ${dice ? `«${dice.slice(0, 40)}» no se entiende` : 'quedó vacía'}. ${queda ? `La torre sigue usando «${String(bueno[k]).slice(0, 40)}».` : 'La torre no usa ese dato.'} ${dice ? 'Corrige la celda.' : 'Si querías borrarlo, borra la fila completa.'}`);
      }
      f.tocada = malas.every(([k]) => bueno && bueno[k]) && sello !== Nucleo.huella(col, obj);
      if (eje && !obj[eje]) continue;
    }
    const antes = obj.id && t.filas[obj.id];
    if (!obj.id) t.repetidas.push(f);
    else if (antes) { if (antes.tocada && !f.tocada) { t.filas[obj.id] = f; t.repetidas.push(antes); } else t.repetidas.push(f); }
    else { t.filas[obj.id] = f; t.orden.push(obj.id); }
  }
  t.porArreglar = Object.values(t.filas).filter(f => f.tocada);
  // Si todas las filas conservan su sello, la columna que falta nunca tuvo datos: la Hoja viene de una versión anterior de la torre, y se agrega
  if (perdidas.length && !SIN_REVISION.includes(col) && !t.porArreglar.some(f => f.obj._v)) asegurarColumnas_(col, t, []);
  // Si ya hay celdas tocadas a mano, el historial dice si esa columna tuvo algo
  const quitadas = perdidas.filter(k => t.porArreglar.some(f => { if (!f.obj._v) return false; const b = ultimoBueno_(col, f.obj.id); return !b || b[k] !== undefined && b[k] !== null && b[k] !== ''; }));
  if (quitadas.length) throw new Error(`En la pestaña «${col}» falta la columna ${quitadas.map(k => `«${k}»`).join(', ')}. Deshaz el cambio con Ctrl+Z o desde Archivo › Historial de versiones.`);
  return t;
}
function leerFicha_(t, v) {
  const obj = {}; let sello = '';
  t.cabeza = ['campo', 'valor']; t.renglones = {};
  for (let i = 1; i < v.length; i++) {
    const k = String(v[i][0]).trim(), celda = celdaFecha_(v[i][1]);
    if (!k) continue;
    t.renglones[k] = i + 1;
    if (celda === '' || celda === null || celda === undefined) continue;
    if (k === '_huella') sello = String(celda);
    else if (k === '_v') obj._v = Number(celda) || 0;
    else { const x = Nucleo.leerCampo('ficha', k, celda); if (x !== null && x !== undefined && x !== '') obj[k] = x; }
  }
  const hay = Object.keys(obj).some(k => k !== '_v' && k !== 'id');
  if (hay) { obj.id = 'principal'; const f = { n: 0, obj, sello, tocada: sello !== Nucleo.huella('ficha', obj) }; t.filas.principal = f; t.orden = ['principal']; if (f.tocada) t.porArreglar = [f]; }
  return t;
}
// Si alguien escribió directo en la hoja, la torre lo acepta, le sube la versión y lo apunta en el historial.
function tabla_(col, { fresca = false } = {}) {
  if (MEM[col] && !fresca) return MEM[col];
  let t = leerPestana_(col);
  if (t.porArreglar.length || t.repetidas.some(f => !SIN_REVISION.includes(col) && Nucleo.idNatural(col, f.obj, {}))) t = conCandado_(() => cuadrar_(col, leerPestana_(col)));
  return MEM[col] = t;
}
function cuadrar_(col, t) {
  const apuntes = [], escribir = [], quitar = [];
  const ultimo = id => ultimoBueno_(col, id);
  const mapa = () => Object.fromEntries(Object.entries(t.filas).map(([k, f]) => [k, f.obj]));
  for (const f of t.porArreglar) { f.antes = ultimo(f.obj.id); f.nueva = !f.obj._v; escribir.push(f); }
  for (const f of t.repetidas) {
    const { _v, id: vieja, ...resto } = f.obj, id = SIN_REVISION.includes(col) ? null : Nucleo.idNatural(col, resto, mapa());
    if (!id) continue;                                            // le falta lo esencial: se queda en la hoja y la torre no la usa
    if (NATURALES.includes(col) && t.filas[id]) {                 // misma semana y mismo dato: manda la fila de más abajo
      const buena = t.filas[id];
      buena.antes = copia_(sinMarcas_(buena.obj));
      buena.obj = { ...buena.obj, ...resto, id };
      if (!escribir.includes(buena)) escribir.push(buena);
      quitar.push(f.n); continue;
    }
    f.obj = { ...resto, id }; f.nueva = true; f.antes = null;
    t.filas[id] = f; t.orden.push(id); escribir.push(f);
  }
  for (const f of escribir) {
    if (f.antes) f.obj = marcarAMano_(col, f.antes, f.obj);
    f.obj._v = (f.obj._v || 0) + 1; f.tocada = false;
    if (col !== 'propuestas') apuntes.push({ quien: 'Alguien en la hoja', accion: f.nueva ? 'Agregó una fila en la hoja' : 'Cambió en la hoja', origen: 'hoja', coleccion: col, objetivo: f.obj.id, antes: f.antes || null, despues: sinMarcas_(f.obj) });
  }
  if (escribir.length) grabarFilas_(col, t, escribir);
  quitar.sort((a, b) => b - a).forEach(n => t.hoja.deleteRow(n));
  if (escribir.length || quitar.length) { apuntar_(apuntes); nuevaRevision_(); }
  if (quitar.length) t = leerPestana_(col);
  t.porArreglar = []; t.repetidas = t.repetidas.filter(f => !f.obj._v);
  return t;
}
// Un dato que salió de un mensaje y alguien cambió en la hoja ya no dice lo que decía su fuente: se marca, y la cita se queda solo en el historial.
function marcarAMano_(col, antes, obj) {
  const MARCA = 'Cambiado a mano en la hoja; ya no coincide con su fuente', igual = k => String(antes[k] ?? '') === String(obj[k] ?? '');
  if (col === 'propuestas' || !antes.cita || !igual('cita') || !igual('fuente') || String(obj.fuente || '').startsWith(MARCA)) return obj;
  if (Object.keys({ ...antes, ...obj }).every(k => k.startsWith('_') || JSON.stringify(antes[k] ?? '') === JSON.stringify(obj[k] ?? ''))) return obj;
  const { cita, ...x } = obj;
  return Nucleo.ESQUEMA[col].fuente ? { ...x, fuente: antes.fuente ? `${MARCA}: ${antes.fuente}` : MARCA } : x;
}
const copia_ = x => x === null || x === undefined ? null : JSON.parse(JSON.stringify(x));
function sinMarcas_(o) { const x = { ...o }; for (const k of Object.keys(x)) if (k.startsWith('_')) delete x[k]; return x; }

// ---------- escribir
function celda_(col, k, x) {
  const s = Nucleo.escribirCampo(col, k, x);
  if (s.length <= TOPE_CELDA) return s;
  if (col === 'historial') return '';
  if (col === 'mensajes' && k === 'texto') return s.slice(0, TOPE_CELDA);
  throw new Error(`«${k}» es demasiado largo para una celda de la hoja. Acórtalo y vuelve a guardar.`);
}
// lo que quedará al volver a leer la fila: la huella se calcula sobre eso
function comoQueda_(col, obj) {
  const x = {};
  for (const k of Object.keys(obj)) { if (k.startsWith('_')) continue; const y = Nucleo.leerCampo(col, k, celda_(col, k, obj[k])); if (y !== null && y !== undefined && y !== '') x[k] = y; }
  if (obj._v) x._v = obj._v;
  return x;
}
function asegurarColumnas_(col, t, objs) {
  const faltan = [...new Set([...cabezaDe_(col), ...objs.flatMap(o => Object.keys(o))])].filter(k => !t.cabeza.includes(k));
  if (!faltan.length) return;
  escribir_(t.hoja, 1, t.cabeza.length + 1, [faltan]);
  t.cabeza = t.cabeza.concat(faltan);
}
function grabarFilas_(col, t, filas) {
  if (col === 'ficha') return grabarFicha_(t, filas[0]);
  asegurarColumnas_(col, t, filas.map(f => f.obj));
  let sig = Math.max(t.hoja.getLastRow(), 1);
  const listas = filas.map(f => {
    const nuevo = comoQueda_(col, f.obj);
    f.obj = nuevo;
    if (!f.n) f.n = ++sig;
    return { n: f.n, v: t.cabeza.map(k => !k ? '' : k === '_v' ? String(nuevo._v || '') : k === '_huella' ? Nucleo.huella(col, nuevo) : nuevo[k] === undefined ? '' : celda_(col, k, nuevo[k])) };
  }).sort((a, b) => a.n - b.n);
  for (let i = 0; i < listas.length;) {                            // filas seguidas se escriben de una vez
    let j = i + 1; while (j < listas.length && listas[j].n === listas[j - 1].n + 1) j++;
    escribir_(t.hoja, listas[i].n, 1, listas.slice(i, j).map(x => x.v)); i = j;
  }
}
function grabarFicha_(t, f) {
  const obj = f.obj = { ...comoQueda_('ficha', f.obj), id: 'principal' };
  const campos = [...new Set([...Object.keys(Nucleo.ESQUEMA.ficha), ...Object.keys(t.renglones || {}), ...Object.keys(obj)])].filter(k => k && !k.startsWith('_') && k !== 'id');
  const filas = [...campos.map(k => [k, obj[k] === undefined ? '' : celda_('ficha', k, obj[k])]), ['_v', String(obj._v || '')], ['_huella', Nucleo.huella('ficha', obj)]];
  const sobran = t.hoja.getLastRow() - 1 - filas.length;
  for (let i = 0; i < sobran; i++) filas.push(['', '']);
  escribir_(t.hoja, 2, 1, filas);
  t.renglones = Object.fromEntries(filas.map((x, i) => [x[0], i + 2]).filter(x => x[0]));
}
let CUENTA_ = 0;
function apuntar_(lista) {
  if (!lista.length) return [];
  const t = tabla_('historial'), base = Date.now(), listos = lista.map((x, i) => {
    const cuando = new Date(base + i).toISOString();
    return { id: `${cuando.replace(/\D/g, '').slice(0, 17)}-${Math.random().toString(36).slice(2, 5)}${(CUENTA_++ % 36).toString(36)}`, cuando, ...x };
  });
  const filas = listos.map(obj => ({ n: 0, obj: copia_(obj) }));
  grabarFilas_('historial', t, filas);
  filas.forEach(f => { t.filas[f.obj.id] = f; t.orden.push(f.obj.id); });
  return listos;
}
// Dice quién se adelantó y qué hizo, si se sabe.
function quienCambio_(col, id, antes) {
  if (col === 'propuestas' && antes && antes.estado !== 'pendiente') return `${antes.quien && antes.quien !== 'Torre' ? antes.quien : 'Alguien'} ya la ${{ aprobada: 'aprobó', corregida: 'aprobó con cambios', rechazada: 'rechazó' }[antes.estado] || 'cerró'}. No hace falta hacer nada más.`;
  tabla_('historial');
  const u = MEM.historial.orden.map(k => MEM.historial.filas[k]?.obj).filter(x => x && x.coleccion === col && x.objetivo === id).sort((a, b) => String(a.cuando) < String(b.cuando) ? 1 : -1)[0];
  return `${u?.quien ? (u.quien === 'Torre' ? 'La torre' : u.quien) : 'Alguien'} ${antes ? 'cambió' : 'borró'} este registro mientras lo editabas.`;
}
function choque_(texto) { return Object.assign(new Error(texto), { tipo: 'conflicto' }); }

// Guarda una lista de cambios: primero revisa todos y solo si todos caben escribe. Devuelve cómo quedó cada uno.
function guardar_(ops) {
  return conCandado_(() => {
    const cols = [...new Set(ops.map(o => o.col))];
    for (const c of cols) { if (!Nucleo.ESQUEMA[c]) throw new Error(`La torre no conoce «${c}».`); tabla_(c, { fresca: true }); }
    const puesto = {}, listos = [];                                // puesto: cómo va quedando cada registro durante la revisión
    const actual = (c, id) => { const k = `${c}/${id}`; if (k in puesto) return puesto[k]; const f = MEM[c].filas[id]; return f ? f.obj : null; };
    const mapa = c => { const m = {}; for (const id of MEM[c].orden) if (MEM[c].filas[id]) m[id] = MEM[c].filas[id].obj; for (const k in puesto) if (k.startsWith(c + '/')) { if (puesto[k]) m[k.slice(c.length + 1)] = puesto[k]; else delete m[k.slice(c.length + 1)]; } return m; };
    for (const o of ops) {
      const id = o.col === 'ficha' ? 'principal' : o.id ? String(o.id) : Motor.siguienteId(o.col, mapa(o.col));
      const antes = actual(o.col, id), v = antes ? antes._v || 0 : 0;
      if (o.tipo === 'crear' && antes) throw choque_('Alguien creó otro registro con la misma clave al mismo tiempo.');
      if (o.version !== undefined && o.version !== null && Number(o.version) !== v) throw choque_(quienCambio_(o.col, id, antes));
      // dos personas deciden la misma propuesta: vale la primera. Volver a «pendiente» sí se puede, eso es deshacer.
      if (o.col === 'propuestas' && antes && o.obj && antes.estado !== 'pendiente' && o.obj.estado !== 'pendiente' && o.obj.estado !== antes.estado) throw choque_(quienCambio_(o.col, id, antes));
      if (o.tipo === 'borrar') { puesto[`${o.col}/${id}`] = null; if (antes) listos.push({ o, id, antes, obj: null }); continue; }
      const obj = comoQueda_(o.col, { ...sinMarcas_(o.obj || {}), id, _v: v + 1 });
      puesto[`${o.col}/${id}`] = obj; listos.push({ o, id, antes, obj });
    }
    for (const c of cols) {
      const t = MEM[c], toca = [...new Set(listos.filter(x => x.o.col === c).map(x => x.id))], filas = [], quita = [];
      for (const id of toca) {
        const obj = puesto[`${c}/${id}`], f = t.filas[id];
        if (obj) { const g = f || { n: 0 }; g.obj = obj; g.tocada = false; if (!f) { t.filas[id] = g; t.orden.push(id); } filas.push(g); }
        else if (f) { quita.push(f.n); delete t.filas[id]; t.orden = t.orden.filter(x => x !== id); }
      }
      if (c === 'ficha' && quita.length) { t.hoja.getRange(2, 1, Math.max(t.hoja.getLastRow() - 1, 1), 2).clearContent(); continue; }
      if (filas.length) grabarFilas_(c, t, filas);
      if (quita.length) { quita.sort((a, b) => b - a).forEach(n => t.hoja.deleteRow(n)); delete MEM[c]; }
    }
    const historial = apuntar_(listos.filter(x => !['propuestas', ...SIN_REVISION].includes(x.o.col) && !x.o.callado).map(({ o, id, antes, obj }) => ({
      quien: o.quien || 'Torre', accion: o.accion || 'Guardó', origen: o.origen || 'persona', ...(o.grupo && { grupo: o.grupo }), coleccion: o.col, objetivo: id,
      antes: antes ? sinMarcas_(antes) : null, despues: obj ? sinMarcas_(obj) : null })));
    nuevaRevision_();
    return { registros: listos.map(x => ({ col: x.o.col, id: x.id, obj: x.obj })), historial };
  });
}

// Cambia todo el proyecto: cargar el ejemplo, abrir un respaldo o empezar de cero.
function reemplazar_(datos, { quien, accion }) {
  return conCandado_(() => {
    for (const c of Nucleo.COLS) {
      if (c === 'historial') continue;
      const h = pestana_(c), t = leerCabeza_(c, h);
      if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, h.getMaxColumns()).clearContent();
      const objs = c === 'ficha' ? (Object.keys(datos.ficha || {}).length ? [datos.ficha] : []) : SIN_REVISION.includes(c) ? [] : Object.entries(datos[c] || {}).map(([id, o]) => ({ ...o, id }));
      if (objs.length) grabarFilas_(c, t, objs.map(o => ({ n: 0, obj: { ...sinMarcas_(o), _v: (o._v || 0) + 1 } })));
      delete MEM[c];
    }
    if (datos.historial && Object.keys(datos.historial).length) {
      const h = pestana_('historial');
      if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, h.getMaxColumns()).clearContent();
      delete MEM.historial;
      const t = tabla_('historial');
      grabarFilas_('historial', t, Object.values(datos.historial).sort((a, b) => a.cuando < b.cuando ? -1 : 1).map(obj => ({ n: 0, obj: copia_(obj) })));
      delete MEM.historial;
    }
    ponerInterno_('memoria_tabla', null);
    apuntar_([{ quien, accion, origen: 'persona', coleccion: 'todo', objetivo: '', antes: null, despues: null }]);
    nuevaRevision_();
  });
}
function leerCabeza_(col, h) {
  if (col === 'ficha') return { hoja: h, cabeza: ['campo', 'valor'], renglones: {} };
  return { hoja: h, cabeza: h.getRange(1, 1, 1, Math.max(h.getLastColumn(), 1)).getValues()[0].map(x => String(x).trim()) };
}

// Todos los datos, con la misma forma que usa la página.
function datos_({ fresca = false } = {}) {
  const d = {};
  for (const c of Nucleo.COLS) {
    const t = tabla_(c, { fresca });
    if (c === 'ficha') { d.ficha = t.filas.principal ? t.filas.principal.obj : {}; continue; }
    d[c] = {}; for (const id of t.orden) if (t.filas[id]) d[c][id] = t.filas[id].obj;
  }
  return d;
}

// ---------- memoria larga y bitácora
function interna_() {
  const l = libro_();
  let h = l.getSheetByName('_interno');
  if (!h) { h = l.insertSheet('_interno', l.getSheets().length); h.getRange(1, 1, h.getMaxRows(), h.getMaxColumns()).setNumberFormat('@'); h.getRange(1, 1, 1, 2).setValues([['clave', 'valor']]); h.hideSheet(); }
  return h;
}
function interno_(clave, otro) {
  const trozos = interna_().getDataRange().getValues().filter(f => f[0] === clave || String(f[0]).indexOf(clave + '#') === 0).sort((a, b) => Number(String(a[0]).split('#')[1] || 0) - Number(String(b[0]).split('#')[1] || 0)).map(f => String(f[1]));
  try { return trozos.length ? JSON.parse(trozos.join('')) : otro; } catch (e) { return otro; }
}
function ponerInterno_(clave, valor) {
  const h = interna_(), quedan = h.getDataRange().getValues().slice(1).filter(f => f[0] && f[0] !== clave && String(f[0]).indexOf(clave + '#') !== 0).map(f => [String(f[0]), String(f[1])]);
  if (valor !== null && valor !== undefined) { const s = JSON.stringify(valor); for (let i = 0, n = 0; i < s.length; i += 45000, n++) quedan.push([`${clave}#${n}`, s.slice(i, i + 45000)]); }
  if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, 2).clearContent();
  escribir_(h, 2, 1, quedan);
}
function bitacora_(fuente, que, nivel) {
  try {
    const l = libro_();
    let h = l.getSheetByName('bitacora');
    if (!h) { h = l.insertSheet('bitacora', l.getSheets().length); h.getRange(1, 1, h.getMaxRows(), h.getMaxColumns()).setNumberFormat('@'); h.getRange(1, 1, 1, 4).setValues([['cuando', 'fuente', 'nivel', 'que']]).setFontWeight('bold'); h.setFrozenRows(1); }
    escribir_(h, h.getLastRow() + 1, 1, [[new Date().toISOString(), fuente, nivel || 'bien', String(que).slice(0, 500)]]);
    if (h.getLastRow() > 400) h.deleteRows(2, 200);
  } catch (e) { console.warn(fuente, que, e); }
}
function ultimasBitacora_(n) {
  const h = libro_().getSheetByName('bitacora');
  if (!h || h.getLastRow() < 2) return [];
  const desde = Math.max(2, h.getLastRow() - n + 1);
  return h.getRange(desde, 1, h.getLastRow() - desde + 1, 4).getValues().map(f => ({ cuando: celdaTexto_(f[0]), fuente: String(f[1]), nivel: String(f[2]), que: String(f[3]) })).reverse();
}
const celdaTexto_ = v => Object.prototype.toString.call(v) === '[object Date]' ? v.toISOString() : String(v);
