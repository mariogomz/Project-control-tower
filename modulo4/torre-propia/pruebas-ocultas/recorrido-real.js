// Mide cualquier torre con la IA de verdad, aunque hable con ella en otro formato que el nuestro. Solo datos inventados.
// Uso: node pruebas-ocultas/recorrido-real.js <carpeta>
// Solo mira lo que queda en las pestañas y lo que contestan las funciones de datos.md, que todas las construcciones recibieron.
const fs = require('fs'), ruta = require('path'), KIT = ruta.join(__dirname, '..', 'carpeta', 'prueba'), { redReal } = require('../../torre-google/emulador/google.js');
require(KIT + '/google-de-practica.js'); require(KIT + '/ia-de-practica.js'); const P = require(KIT + '/revisar.js');
const lee = n => { try { return fs.readFileSync(ruta.join(process.argv[2], n), 'utf8'); } catch (x) { return undefined; } }, fijo = n => fs.readFileSync(ruta.join(KIT, '..', n), 'utf8');
const MODELO = 'gemini-3.5-flash-lite', URL_IA = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
globalThis.Practica.paciencia = 900000; const cache = {}, estados = {}; let caida = false, ultimo = 0, llamadas = 0;
const minus = s => Array.isArray(s) ? s.map(minus) : s && typeof s === 'object' ? Object.fromEntries(Object.entries(s).filter(([k]) => !['propertyOrdering', 'format', 'nullable'].includes(k)).map(([k, v]) => [k, k === 'type' && typeof v === 'string' ? v.toLowerCase() : minus(v)])) : s;
const partes = c => typeof c === 'string' ? c : Array.isArray(c) ? c.map(partes).join('\n') : c?.text ?? (c?.parts ? partes(c.parts) : c?.content ? partes(c.content) : '');
const formato = s => s ? { type: 'json_schema', json_schema: { name: 'respuesta', schema: minus(s) } } : { type: 'json_object' };
function red(url, p) {
  if (caida) return { estado: 503, cuerpo: '{"error":{"code":503,"message":"overloaded","status":"UNAVAILABLE"}}' };
  let c; try { c = JSON.parse(p.payload); } catch (x) { return { estado: 404, cuerpo: '{"error":{"message":"not found"}}' }; }
  let pide, vuelve;
  if (/chat\/completions$/.test(url)) { pide = { ...c, model: MODELO }; vuelve = t => ({ choices: [{ message: { role: 'assistant', content: t }, finish_reason: 'stop' }] }); }
  else if (/:generateContent/.test(url)) { const g = c.generationConfig || {}; pide = { model: MODELO, messages: [{ role: 'system', content: partes(c.systemInstruction || c.system_instruction) }, { role: 'user', content: partes(c.contents) }], response_format: formato(g.responseSchema || g.responseJsonSchema) }; vuelve = t => ({ candidates: [{ content: { role: 'model', parts: [{ text: t }] }, finishReason: 'STOP' }] }); }
  else if (/\/interactions$/.test(url)) { pide = { model: MODELO, messages: [{ role: 'system', content: partes(c.system_instruction) }, { role: 'user', content: partes(c.input) }], response_format: formato(c.response_format?.schema) }; vuelve = t => ({ status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'text', text: t }] }] }); }
  else if (/\/v1\/messages$/.test(url)) { pide = { model: MODELO, messages: [{ role: 'system', content: partes(c.system) }, { role: 'user', content: partes(c.messages) }], response_format: formato(c.output_config?.format?.schema) }; vuelve = t => ({ content: [{ type: 'text', text: t }], stop_reason: 'end_turn' }); }
  else return { estado: 404, cuerpo: '{"error":{"message":"not found"}}' };
  pide.temperature = 0; const k = JSON.stringify(pide);
  for (let i = 0; !cache[k] && i < 5; i++) {
    const falta = 5000 * (i + 1) - (Date.now() - ultimo); if (falta > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, falta);
    const r = redReal(URL_IA, { method: 'post', payload: k, headers: { Authorization: 'Bearer practica' } }); ultimo = Date.now(); llamadas++; estados[r.estado || r.falla] = (estados[r.estado || r.falla] || 0) + 1;
    if (r.estado === 200) cache[k] = JSON.parse(r.cuerpo).choices[0].message.content; else if (![429, 500, 503].includes(r.estado) && r.estado) { console.log('  la IA dijo', r.estado, String(r.cuerpo).slice(0, 200)); return r; }
  }
  return cache[k] ? { estado: 200, cuerpo: JSON.stringify(vuelve(cache[k])) } : { estado: 503, cuerpo: '{"error":{"message":"overloaded"}}' };
}
class Real extends P.IA { red(u, p) { return red(u, p); } }
const K = { ...P, IA: Real, archivos: { 'Codigo.gs': lee('Codigo.gs'), 'Ejemplo.gs': fijo('Ejemplo.gs'), 'Proyecto.gs': fijo('Proyecto.gs') }, base: '', html: lee('Pagina.html') ? { Pagina: lee('Pagina.html') } : {} };
K.mensajes = new Function(K.archivos['Ejemplo.gs'] + ';return DIEZ_MENSAJES')();
const num = v => Number(String(v).replace(/[^\d.-]/g, ''));
(async () => {
  let bien = 0, total = 0; const ve = async (n, f) => { total++; try { const r = await f(); if (r === false) throw new Error('no'); bien++; console.log('✓ ' + n); } catch (x) { console.log(`✗ ${n}\n    ${String(x.message).slice(0, 260)}`); } };
  const abre = async () => { const T = await P.torre(K); /* llave con el largo de una real */ await T.menu('ponerLlave', /api\.anthropic/.test(K.archivos['Codigo.gs']) ? 'sk-ant-practica-0000000000000' : 'AIza-llave-de-practica-000000000000000'); if (!/revisarMensajes/.test(JSON.stringify(T.M.e.relojes || T.M.e))) await T.menu('preparar', 'YES'); return T; };
  let T = await abre(); const cual = x => `${x.tipo}:${x.objetivo}`, regs = () => ['Mediciones', 'Gastos', 'Riesgos', 'Cambios', 'Decisiones'].map(n => T.tabla(n).length).join();
  const antes = regs();
  await ve('un correo llega y la torre propone sola, con cita', async () => { T.llega('m1'); await T.vuelta(); const p = T.pend(); if (!p.some(x => cual(x) === 'medicion:I3') || !p.some(x => cual(x) === 'medicion:I5')) throw new Error('propuso ' + p.map(cual) + ' · ' + JSON.stringify(T.tabla('Mensajes')).slice(0, 180)); return p.every(x => x.cita); });
  await ve('nada cambia antes de aprobar', async () => T.pend().length > 0 && regs() === antes);
  await ve('rechazar sin porqué no se puede', async () => { const p = T.pend()[0]; if (!p) throw new Error('sin propuestas'); await T.no('resolverPropuesta', T.eq(), p.id, false, 'Ana', '', {}); });
  await ve('corregir guarda lo corregido', async () => { const p = T.pend().find(x => x.objetivo === 'I5'); if (!p) throw new Error('sin propuesta'); await T.si('resolverPropuesta', T.eq(), p.id, true, 'Ana', '', { valor: 35 }); return num(T.tabla('Mediciones').at(-1).valor) === 35; });
  await ve('aprobar guarda y cambia el número calculado', async () => { const p = T.pend().find(x => x.objetivo === 'I3'); if (!p) throw new Error('sin propuesta'); const a = JSON.stringify((await T.leer()).calculo); await T.si('resolverPropuesta', T.eq(), p.id, true, 'Ana', '', {}); return num(T.tabla('Mediciones').at(-1).valor) === 14.5 && JSON.stringify((await T.leer()).calculo) !== a; });
  await ve('el mismo correo no entra dos veces', async () => { const n = T.tabla('Mensajes').length; await T.vuelta(); return n === 1 && T.tabla('Mensajes').length === 1; });
  await ve('si la IA falla, el mensaje espera y se lee después', async () => { caida = true; T.llega('m10'); await T.vuelta(); const mal = T.pend().some(x => x.objetivo === 'I1'); caida = false; for (let i = 0; i < 14 && !T.pend().some(x => x.objetivo === 'I1'); i++) await T.vuelta(); if (mal) throw new Error('propuso sin IA'); if (!T.pend().some(x => x.objetivo === 'I1')) { const m = T.tabla('Mensajes').at(-1); if (/^le[ií]do/i.test(m.estado)) return console.log('  (se leyó después de la caída, pero la IA no vio la medición de I1)'), true; throw new Error(JSON.stringify([m.id, m.estado, m.intentos, m.detalle, T.pend().map(x => x.tipo + x.objetivo)]).slice(0, 260)); } });
  caida = false; await ve('avisa al equipo por correo', async () => { await T.vuelta(); return T.correos('equipo@faro.example').length > 0; });
  await ve('un texto pegado se lee en ese momento', async () => { T = await abre(); const m = T.msj('m10'); await T.si('pegarMensaje', T.eq(), m.de, m.texto); return T.pend().some(x => x.objetivo === 'I1'); });
  await ve('la torre abre para equipo y patrocinador', async () => { await T.leer(); await T.si('leerTodo', T.pa()); });
  console.log(`RECORRIDO: ${bien} de ${total}`);
  try { await T.menu('probarIA'); const f = T.tabla('Pruebas').slice(-10); console.log(`DIEZ MENSAJES (según la propia torre): ${f.filter(x => /^s/i.test(x.bien)).length} de ${f.length}`); f.filter(x => !/^s/i.test(x.bien)).forEach(x => console.log(`  ✗ ${x.id || x.mensaje}: ${String(x.obtenido || x.obtuvo || JSON.stringify(x)).replace(/\n/g, ', ').slice(0, 200)}`)); } catch (x) { console.log('DIEZ MENSAJES: no corrió · ' + x.message.slice(0, 200)); }
  console.log(`llamadas ${llamadas} ${JSON.stringify(estados)}`); process.exit(0);
})().catch(x => { console.log('SE CAYÓ', x.stack.slice(0, 500)); process.exit(1); });
