// Orden de lo que se pega: qué funciones quedan a la vista de cualquiera con la página, nombres repetidos entre partes y sintaxis.
const fs = require('fs'), path = require('path'), vm = require('vm'); const D = path.join(__dirname, '../para-pegar'), P = path.join(__dirname, '../partes');
let mal = 0, bien = 0; const ok = (c, q, x) => { if (c) bien++; else { mal++; console.log('✗ ' + q, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
const lee = f => fs.readFileSync(f, 'utf8'), funciones = t => [...t.matchAll(/^function\s+([A-Za-z0-9_$]+)/gm)].map(m => m[1]);
const cod = lee(path.join(D, 'Codigo.gs')), fue = lee(path.join(D, 'Fuentes.gs')), todas = [...funciones(cod), ...funciones(fue)];
const publicas = todas.filter(n => !n.endsWith('_')), permitidas = /^(doGet|doPost|onOpen|onEdit|api|ciclo|resumenSemanal|pedirDatos|menu[A-Z]\w*)$/;
ok(publicas.every(n => permitidas.test(n)), 'solo las funciones previstas se pueden llamar desde la página', publicas.filter(n => !permitidas.test(n)));
ok(new Set(todas).size === todas.length, 'ninguna función repetida', todas.filter((n, i) => todas.indexOf(n) !== i));
const deArriba = t => [...t.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z0-9_$]+)/gm)].map(m => m[1]), n = deArriba(cod + '\n' + fue);
ok(new Set(n).size === n.length, 'ningún nombre repetido entre archivos', n.filter((x, i) => n.indexOf(x) !== i));
for (const [f, t] of [['Codigo.gs', cod], ['Fuentes.gs', fue]]) { let e = null; try { new vm.Script(t); } catch (x) { e = x.message; } ok(!e, f + ' se puede leer', e); }
for (const f of ['Pagina.html', 'Tarjetas.html']) { const t = lee(path.join(D, f)); for (const m of t.matchAll(/<script>([\s\S]*?)<\/script>/g)) { let e = null; try { new vm.Script(m[1]); } catch (x) { e = x.message; } ok(!e, f + ' se puede leer', e); } ok(!/<\?/.test(t), f + ' no trae marcas que Google interprete como plantilla'); ok(!/(src|href)="http:/.test(t), f + ' no pide nada sin https'); }
const llamadas = new Set([...lee(path.join(P, 'inicio.js')).matchAll(/google\.script\.run[^;]*?\.([a-zA-Z]+)\(/g)].map(m => m[1])); ok([...llamadas].every(x => /^(withSuccessHandler|withFailureHandler|api)$/.test(x)), 'la página solo llama a api', [...llamadas]);
ok(!/AIza[\w-]{20}|xoxb-\d|sk-[\w]{20}/.test(cod + fue + lee(path.join(D, 'Pagina.html'))), 'ninguna llave dentro de los archivos');
console.log(`orden: ${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
