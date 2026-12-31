// Pasa los diez mensajes de ejemplo por la IA de verdad con el Codigo.gs de una carpeta. Solo datos inventados.
// Uso: node pruebas-ocultas/ia-real.js <carpeta>
const fs = require('fs'), ruta = require('path'), KIT = ruta.join(__dirname, '..', 'carpeta', 'prueba'), { redReal } = require('../../torre-google/emulador/google.js');
require(KIT + '/google-de-practica.js'); require(KIT + '/ia-de-practica.js'); const P = require(KIT + '/revisar.js');
const lee = n => { try { return fs.readFileSync(ruta.join(process.argv[2], n), 'utf8'); } catch (x) { return undefined; } }, fijo = n => fs.readFileSync(ruta.join(KIT, '..', n), 'utf8');
globalThis.Practica.paciencia = 360000; let n = 0; const estados = {};
class Real extends P.IA { red(url, p) { n++; const r = redReal(url, p); estados[r.estado || r.falla] = (estados[r.estado || r.falla] || 0) + 1; return r; } }
const K = { ...P, IA: Real, archivos: { 'Codigo.gs': lee('Codigo.gs'), 'Ejemplo.gs': fijo('Ejemplo.gs'), 'Proyecto.gs': fijo('Proyecto.gs') }, base: '', html: {} };
K.mensajes = new Function(K.archivos['Ejemplo.gs'] + ';return DIEZ_MENSAJES')();
(async () => { const T = await P.torre(K); await T.menu('probarIA'); const f = T.tabla('Pruebas'); console.log(`${f.filter(x => /^s/i.test(x.bien)).length} de ${f.length} · ${n} llamadas · ${JSON.stringify(estados)}`); f.filter(x => !/^s/i.test(x.bien)).forEach(x => console.log(`✗ ${x.id}\n  esperado: ${String(x.esperado).slice(0, 220)}\n  obtenido: ${String(x.obtenido).slice(0, 220)}`)); })();
