// Lo que pasa cuando alguien estropea la hoja, cuando otra herramienta contesta mal o cuando un archivo se pegó a medias.
const fs = require('fs'), path = require('path'), { Mundo } = require('../emulador/google.js'), { crearRed } = require('../emulador/red.js');
const D = path.join(__dirname, '../para-pegar'), leer = () => Object.fromEntries(fs.readdirSync(D).filter(n => /\.(gs|html)$/.test(n)).map(n => [n, fs.readFileSync(path.join(D, n), 'utf8')]));
const FARO = JSON.parse(fs.readFileSync(path.join(__dirname, '../../torre/ejemplo-faro.json'), 'utf8')).datos;
let bien = 0, mal = 0; const ok = (c, q, x) => { if (c) bien++; else { mal++; console.log('✗ ' + q + (x === undefined ? '' : ' → ' + JSON.stringify(x).slice(0, 600))); } };
const red = crearRed({ ia: () => '{"ok":true}' }), m = new Mundo({ archivos: { ...leer(), 'Prueba.gs': 'function eval_() { return Nucleo; }' }, ahora: Date.parse('2027-01-20T15:00:00Z'), red });
const menu = (f, ...r) => { m.dichos = []; m.contestar = r; m.correr(f); return m.dichos.map(x => x.texto).join(' ¶ '); };
const api = (que, o = {}) => JSON.parse(m.correr('api', [JSON.stringify({ k: m.e.props.CLAVE_EQUIPO, que, ...o })], { origen: 'web' }));
menu('menuPreparar'); m.implementar(); menu('menuEnlaces', m.url());
ok(api('reemplazar', { datos: FARO, quien: 'Ana', accion: 'cargó' }).ok, 'cargar');
const libro = () => Object.values(m.e.libros).find(l => l.hojas.some(h => h.nombre === 'indicadores')), hoja = n => libro().hojas.find(h => h.nombre === n).celdas;
const col = (n, c) => hoja(n)[0].indexOf(c), dice = x => (api('abrir').rotas || []).map(y => y.por).join(' | ');
const antes = api('abrir').datos, uno = Object.values;

// 1. le cambian el título a una columna
{ const h = hoja('indicadores'), j = col('indicadores', 'meta'); h[0][j] = 'Meta nueva 2027'; const r = api('abrir');
  ok(r.ok && uno(r.datos.indicadores).every(i => String(i.meta) === String(antes.indicadores[i.id].meta)), 'título cambiado: no se pierde la meta', r.error || uno(r.datos.indicadores).map(i => i.meta));
  ok(hoja('indicadores')[0][j] === 'meta', 'título cambiado: vuelve a su lugar', hoja('indicadores')[0]); }
// 2. borran una columna completa: se avisa y no se guarda nada roto
{ const h = hoja('indicadores'), copia = h.map(f => [...f]), j = col('indicadores', 'meta'); h.forEach(f => f.splice(j, 1)); const r = api('abrir');
  ok(/falta la columna «meta»/.test(r.error || ''), 'columna borrada: lo dice', r.error || 'sin error'); ok(/falta la columna/.test(menu('menuRevisar')), 'columna borrada: también en Revisar todo');
  h.splice(0, h.length, ...copia); ok(api('abrir').ok, 'al deshacer, sigue'); }
// 2b. una Hoja de una versión anterior, sin una columna que nunca tuvo datos: tocar una celda no detiene la torre
{ const h = hoja('indicadores'), copia = h.map(f => [...f]), nunca = h[0].find((k, j) => k && !k.startsWith('_') && h.slice(1).every(f => f[j] === '' || f[j] === undefined || f[j] === null));
  ok(!!nunca, 'hay una columna sin datos para probar', h[0]); const j = h[0].indexOf(nunca); h.forEach(f => f.splice(j, 1)); ok(api('abrir').ok && hoja('indicadores')[0].filter(k => k === nunca).length === 1, 'al leerla, la torre agrega la columna que falta, una sola vez', hoja('indicadores')[0]);
  h[1][col('indicadores', 'meta')] = 77; const r = api('abrir');
  ok(r.ok && uno(r.datos.indicadores).some(i => String(i.meta) === '77'), 'columna que nunca tuvo datos: la torre abre con lo nuevo', r.error); ok(/77/.test(JSON.stringify(api('abrir').datos.indicadores)), 'y al volver a abrir sigue', nunca);
  h.splice(0, h.length, ...copia); api('abrir'); }
// 2b. la hoja la hizo una versión anterior: le faltan columnas nuevas y el equipo ya le agregó las suyas. Pegar el código nuevo las suma sin perder ni recorrer nada
{ const w = new Mundo({ archivos: leer(), ahora: m.e.ahora, red }), pide = (que, o = {}) => JSON.parse(w.correr('api', [JSON.stringify({ k: w.e.props.CLAVE_EQUIPO, que, ...o })], { origen: 'web' })), H = n => Object.values(w.e.libros).find(l => l.hojas.some(h => h.nombre === 'indicadores')).hojas.find(h => h.nombre === n).celdas;
  w.contestar = []; w.correr('menuPreparar'); w.implementar(); w.correr('menuEnlaces', []);
  const senales = { N1: { id: 'N1', semana: 4, refs: ['S1'], texto: 'Se vio algo', fuente: 'Correo' }, N2: { id: 'N2', semana: 5, refs: ['S2'], texto: 'Otra cosa', fuente: 'Junta' } }, cambios = { C1: { id: 'C1', semana: 4, solicitud: 'Más techo', quien_pide: 'Eva', estado: 'pendiente', impacto_costo: 'Sube 10%' } };
  ok(pide('reemplazar', { datos: { ...FARO, senales, cambios }, quien: 'Ana', accion: 'cargó' }).ok, 'versión anterior: cargar');
  const quita = (n, ks) => { const h = H(n); for (const c of ks) { const j = h[0].indexOf(c); h.forEach(f => { while (f.length < h[0].length) f.push(''); }); h.forEach(f => f.splice(j, 1)); } }, agrega = (n, tras) => { const h = H(n), j = tras ? h[0].indexOf(tras) + 1 : h[0].length; h.forEach(f => { while (f.length < j) f.push(''); }); h.forEach((f, i) => f.splice(j, 0, i ? `mía ${i}` : 'Mis notas')); };
  agrega('senales', 'fuente'); agrega('decisiones'); agrega('cambios'); pide('abrir');            // la torre ya las había leído con su nombre
  quita('decisiones', ['condicion', 'condicion_fecha', 'condicion_quien', 'condicion_cumplida', 'cita_correo', 'rastro']); quita('senales', ['sentido']); quita('cambios', ['ojo']); quita('mensajes', ['direccion', 'ojo', 'sueltas', 'remite']); quita('avisos', ['detalle']);
  const viejo = pide('abrir'), sinNotas = x => JSON.stringify(x, (k, y) => ['_v', 'Mis notas'].includes(k) ? undefined : y);
  const r = pide('abrir'); ok(viejo.ok && r.ok, 'versión anterior: abre', viejo.error || r.error);
  if (r.ok) { for (const c of ['decisiones', 'senales', 'cambios', 'indicadores', 'hitos']) ok(sinNotas(r.datos[c]) === sinNotas(viejo.datos[c]) && uno(r.datos[c]).length > 0, `versión anterior: ${c} no pierde nada`, r.datos[c]);
    ok(r.datos.senales.N1.sentido === undefined && H('senales')[0][5] === 'Mis notas' && H('senales')[1][5] === 'mía 1', 'versión anterior: la columna del equipo no se vuelve de la torre', [H('senales')[0], r.datos.senales.N1]);
    const D = uno(r.datos.decisiones)[0], graba = (col, o, mas) => pide('guardar', { ops: [{ tipo: 'guardar', col, id: o.id, version: o._v, obj: { ...o, ...mas }, quien: 'Ana', accion: 'editó' }] });
    ok([graba('decisiones', D, { condicion: 'Si baja de 30%' }), graba('senales', r.datos.senales.N2, { sentido: 'a_favor' }), graba('cambios', r.datos.cambios.C1, { ojo: 'Remitente sin verificar' })].every(x => x.ok), 'versión anterior: guarda campos nuevos');
    w.pasar(16); const s = pide('abrir').datos; ok(s.decisiones[D.id].condicion === 'Si baja de 30%' && s.senales.N2.sentido === 'a_favor' && s.cambios.C1.ojo === 'Remitente sin verificar', 'versión anterior: los campos nuevos quedan', [s.decisiones[D.id], s.senales.N2, s.cambios.C1]);
    ok(s.senales.N2.texto === 'Otra cosa' && s.cambios.C1.impacto_costo === 'Sube 10%' && uno(s.decisiones).length === uno(viejo.datos.decisiones).length, 'versión anterior: lo de antes sigue en su lugar', [s.senales, s.cambios]);
    for (const n of ['decisiones', 'senales', 'cambios']) { const j = H(n)[0].indexOf('Mis notas'); ok(j > 0 && H(n)[1][j] === 'mía 1' && new Set(H(n)[0]).size === H(n)[0].length, `versión anterior: ${n} conserva la columna del equipo`, H(n).slice(0, 2)); } } }
// 3. letras donde va un número
{ const id = uno(antes.indicadores).find(i => i.meta).id, h = hoja('indicadores'), i = h.findIndex(f => f[col('indicadores', 'id')] === id), j = col('indicadores', 'meta'), v = h[i][j]; 
  api('guardar', { ops: [{ tipo: 'guardar', col: 'indicadores', id, version: api('abrir').datos.indicadores[id]._v, obj: antes.indicadores[id], quien: 'Ana' }] });
  h[i][j] = 'noventa'; const r = api('abrir'); ok(String(r.datos.indicadores[id].meta) === String(antes.indicadores[id].meta), 'letras por número: usa lo último bueno', r.datos.indicadores[id].meta);
  ok(/noventa.*no se entiende/.test(dice()), 'letras por número: la página lo dice', dice()); ok(/noventa/.test(menu('menuRevisar')), 'letras por número: Revisar todo lo dice');
  h[i][j] = v; ok(!/noventa/.test(dice()), 'al corregir se quita el aviso', dice()); }
// 4. vacían el texto principal de un riesgo
{ const h = hoja('riesgos'), i = 1, j = col('riesgos', 'riesgo'), id = h[i][col('riesgos', 'id')]; h[i][j] = ''; const r = api('abrir');
  ok(uno(r.datos.riesgos).every(x => x.riesgo), 'riesgo vacío: no hay fantasmas', r.datos.riesgos[id]); ok(/riesgos.*quedó vacía/.test(dice()), 'riesgo vacío: lo dice', dice()); h[i][j] = antes.riesgos[id].riesgo; }
// 5. una edición buena entra al historial
{ const h = hoja('riesgos'), id = h[1][col('riesgos', 'id')]; h[1][col('riesgos', 'dueno')] = 'Persona nueva'; m.pasar(6); const r = api('abrir').datos; ok(r.riesgos[id].dueno === 'Persona nueva' && uno(r.historial).some(x => x.objetivo === id && /hoja/i.test(JSON.stringify(x))), 'edición a mano queda en el historial'); }
// 6. direcciones que no existen
{ const real = m.red; m.red = () => ({ falla: 'DNS error: http://noexiste.atlassian.net' }); const t = menu('menuJira', 'https://noexiste.atlassian.net', 'ana@ejemplo.mx', 'token-12345678', 'FARO'); ok(/No existe noexiste\.atlassian\.net/.test(t) && !/DNS/.test(t), 'sitio inexistente en español', t); m.red = real; }
// 7. Jira sin tareas no se da por bueno; con tareas dice cuántas
{ let t = menu('menuJira', 'https://faro.atlassian.net', 'ana@ejemplo.mx', 'token-12345678', 'NADA'); ok(/sin ninguna tarea/.test(t), 'Jira vacío', t);
  const hs = uno(antes.hitos); red.jira.push({ key: 'FARO-1', fields: { summary: hs[1].hito, status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } }, updated: '2027-01-20T10:00:00.000-0600' } }, { key: 'FARO-2', fields: { summary: 'Otra cosa', status: { name: 'To Do', statusCategory: { key: 'new' } }, updated: '2027-01-20T10:00:00.000-0600' } });
  t = menu('menuJira', 'https://faro.atlassian.net', 'ana@ejemplo.mx', 'token-12345678', 'FARO'); m.pasar(6); const x = api('conexiones').estado.lista.find(y => y.id === 'jira'); ok(/Leyó 2 tareas: 1 está en el plan y 1 no/.test(x.detalle), 'Jira cuenta', x); }
// 8. archivos a medias
{ const f = m.archivos || m.e.archivos, real = f['Pagina.html']; f['Pagina.html'] = ''; let t = menu('menuRevisar'); ok(/«Pagina» está vacío/.test(t), 'Pagina vacía', t); f['Pagina.html'] = real.slice(0, 150000); t = menu('menuRevisar'); ok(/incompleto/.test(t), 'Pagina a medias', t); f['Pagina.html'] = real; }
// 9. la fecha de la tarea mueve el pronóstico; una tarea reabierta pregunta cuánto falta
{ const Nucleo = m.correr('eval_', [], { origen: 'web', version: 'dev' });
  const d = { ficha: { inicio: '2027-01-04' }, hitos: { H1: { id: 'H1', hito: 'Firma del contrato', semana_plan: 3 } }, avance: {} }, T = (e, f) => ({ tipo: 'entregas', filas: [{ hito: 'Firma del contrato', estado: e, fecha: f }] });
  let p = Nucleo.compararTabla(d, T('en_curso', '2027-02-10'), null, 3).propuestas[0]; ok(p && p.p.datos.semana_pronostico === 6 && /semana 6/.test(p.p.cita), 'fecha a semana', p);
  d.avance = { a: { id: 'a', semana: 3, hito: 'H1', avance: 40, estado: 'en_curso', semana_pronostico: 6 } }; ok(!Nucleo.compararTabla(d, T('en_curso', '2027-02-10'), null, 3).propuestas.length, 'misma fecha: nada que proponer');
  p = Nucleo.compararTabla(d, T('en_curso', '2027-02-17'), null, 3).propuestas[0]; ok(p && p.p.datos.semana_pronostico === 7 && !p.p.datos.estado, 'solo cambió la fecha', p);
  d.avance.a = { ...d.avance.a, estado: 'hecho', avance: 100 }; p = Nucleo.compararTabla(d, T('en_curso', ''), null, 3).propuestas[0]; ok(p && /volvió a abrir/.test(p.p.motivo) && /Cuánto falta/.test(p.p.pregunta), 'reabierta', p); }
// 10. guardar encima de algo que otra persona borró no se pierde en silencio
{ const id = uno(api('abrir').datos.riesgos)[0].id, x = api('abrir').datos.riesgos[id]; ok(api('guardar', { ops: [{ tipo: 'borrar', col: 'riesgos', id, version: x._v, quien: 'Ana', accion: 'Borró' }] }).ok, 'borrar');
  const r = api('guardar', { ops: [{ tipo: 'guardar', col: 'riesgos', id, version: x._v, obj: { ...x, dueno: 'Luis' }, quien: 'Luis', accion: 'Editó' }] }); ok(r.tipo === 'conflicto', 'guardar sobre lo borrado avisa', r); }
// 11. lo que escribe el equipo en Fuentes.gs: cada error se dice, nada más se cae y al corregir vuelve
{ const f = m.archivos || m.e.archivos, real = f['Fuentes.gs'], pon = (a, b = '[]') => { f['Fuentes.gs'] = `function fuentesPropias_() { ${a} }\nfunction avisosPropios_(d, r, w) { ${b.includes('return') ? b : 'return ' + b} }`; m.pasar(6); };
  const mios = () => uno(api('abrir').datos.avisos).filter(a => a.clave.startsWith('propio-')), correos = q => m.e.enviados.filter(x => (x.texto + x.asunto).includes(q)).length, fuente = "return [{ nombre: 'Junta', leer: () => [{ id: 'j1', texto: 'Se movió la firma.' }, { id: 'j2' }] }]";
  pon(fuente); let c = api('conexiones').estado.lista.find(x => x.id === 'propia: Junta'); ok(c && c.bien && /renglón 2/.test(c.detalle), 'fuente propia: salta el malo y lo cuenta', c || api('conexiones').estado.lista.map(x => x.id)); ok(uno(api('abrir').datos.mensajes).some(x => /Se movió la firma/.test(x.texto)), 'fuente propia: entra el bueno');
  pon("return [{ nombre: 'Junta', leer: () => 'hola' }]"); ok(/Junta/.test(JSON.stringify(api('abrir').rotas)), 'leer no devuelve lista: lo dice', api('abrir').rotas);
  pon('return []'); ok(!/Junta/.test(JSON.stringify(api('abrir').rotas)), 'fuente quitada: deja de alarmar', api('abrir').rotas);
  pon("throw new Error('se me fue')"); ok(/fuentesPropias_ falló: se me fue/.test(dice()), 'fuentesPropias_ falla: lo dice', dice()); pon('return []'); ok(!/se me fue/.test(dice()), 'al corregir se quita');
  pon('return []', "[{ titulo: 'Ana carga demasiado', detalle: 'Reparte.', sev: 'atencion' }]"); m.pasar(12); ok(mios().length === 1 && mios()[0].estado === 'activo', 'regla propia: queda activa', mios()); ok(correos('Ana carga demasiado') === 1, 'regla propia: un solo correo', correos('Ana carga demasiado'));
  const antesB = api('conexiones').estado.bitacora.length; pon('return []', "return d.nada.nada"); m.pasar(12); ok(mios()[0].estado === 'activo', 'la regla falla: el aviso no se cierra solo', mios()); ok(/avisosPropios_ falló/.test(dice()), 'la regla falla: lo dice', dice());
  ok(api('conexiones').estado.bitacora.filter(b => /avisosPropios_ falló/.test(JSON.stringify(b))).length === 1, 'la regla falla: se apunta una vez, no cada 5 minutos', antesB);
  pon('return []'); ok(mios()[0].estado === 'resuelto' && !/avisosPropios_/.test(dice()), 'la regla deja de cumplirse: se cierra', mios()); f['Fuentes.gs'] = real; }
// 12. preparar con un archivo a medias lo dice antes de empezar
{ const f = m.archivos || m.e.archivos, real = f['Pagina.html']; f['Pagina.html'] = ''; const t = menu('menuPreparar'); ok(/«Pagina» está vacío/.test(t), 'preparar revisa los archivos', t); f['Pagina.html'] = real; }
// 13. una falla de aviso dice qué canal y dónde se arregla; un choque dice quién
{ const red0 = m.red; m.e.props.TEAMS_WEBHOOK = 'https://prod-01.westus.logic.azure.com/workflows/abc'; m.red = (u, p) => /logic\.azure/.test(u) ? { falla: 'DNS error: x' } : red0(u, p);
  const r = api('probar', { cual: 'avisos' }), t = JSON.stringify(r); ok(/Sí salió por correo/.test(t) && /Teams no salió/.test(t) && /Avisar en un canal de Teams/.test(t), 'aviso que falla: canal, camino y lo que sí salió', r.error || r.hecho || r);
  m.red = red0; delete m.e.props.TEAMS_WEBHOOK; }
{ const x = uno(api('abrir').datos.riesgos)[0], pon = (quien, version, riesgo) => { const { _v, ...o } = x; return api('guardar', { ops: [{ quien, accion: 'cambió', tipo: 'guardar', col: 'riesgos', id: x.id, version, obj: { ...o, riesgo } }] }); };
  const a = pon('Beto', x._v, 'Uno'), b = pon('Caro', x._v, 'Dos'); ok(a.ok && b.tipo === 'conflicto' && /^Beto cambió este registro/.test(b.error), 'choque: dice quién se adelantó', [a.error, b.error, x._v, uno(api('abrir').datos.historial).slice(-2).map(h => [h.quien, h.cuando, h.coleccion, h.objetivo, h.accion])]); }
// 14. un bloque POS que no se puede leer dice qué tiene
{ const s = fs.readFileSync(path.join(__dirname, '../../torre/partes/pantallas.js'), 'utf8'), leerBloque = new Function(s.slice(s.indexOf('function leerBloque'), s.indexOf('// Un bloque se puede leer')) + '; return leerBloque;')();
  const b = JSON.stringify({ iniciativa: 'Avisos {beta}', exito: [{ a: 1, dice: 'dijo \u201csí\u201d y "no"' }] }, null, 1);
  ok(leerBloque('Aquí va:\n```json\n' + b + '\n```\nSuerte {equipo}').j?.exito[0].dice === 'dijo \u201csí\u201d y "no"', 'bloque con texto alrededor', leerBloque(b));
  ok(leerBloque('{\u201ciniciativa\u201d: \u201cX\u201d}').j?.iniciativa === 'X', 'bloque con comillas de Word');
  ok(/cortado/.test(leerBloque(b.slice(0, -12)).mal) && /cortado/.test(leerBloque(b.slice(0, 40)).mal), 'bloque cortado', [leerBloque(b.slice(0, -12)), leerBloque(b.slice(0, 40))]);
  ok(/renglón 3, cerca de/.test(leerBloque('{\n "a": 1\n "b": 2\n}').mal), 'bloque con coma de menos: dice dónde', leerBloque('{\n "a": 1\n "b": 2\n}')); ok(/no trae un bloque/.test(leerBloque('hola').mal), 'sin bloque'); }
console.log(`maltrato: ${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
