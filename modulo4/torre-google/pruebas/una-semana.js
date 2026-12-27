// Siete días de reloj seguidos (2,016 ciclos): cuántos correos salen y si algo se repite o se cae.
const fs = require('fs'), path = require('path'), { Mundo } = require('../emulador/google.js'), { crearRed } = require('../emulador/red.js');
const D = path.join(__dirname, '../para-pegar'), FARO = JSON.parse(fs.readFileSync(path.join(__dirname, '../../torre/ejemplo-faro.json'), 'utf8')).datos;
const m = new Mundo({ archivos: Object.fromEntries(fs.readdirSync(D).map(n => [n, fs.readFileSync(path.join(D, n), 'utf8')])), ahora: Date.parse('2027-01-20T15:00:00Z'), red: crearRed({ ia: () => 'El proyecto sigue con asuntos por decidir.' }) });
let mal = 0; const ok = (c, q, x) => { if (!c) { mal++; console.log('✗ ' + q, JSON.stringify(x || '').slice(0, 400)); } };
m.correr('menuPreparar'); m.contestar = ['llave-de-practica-1']; m.correr('menuLlave'); m.contestar = ['ana@ejemplo.mx']; m.correr('menuAvisar'); m.implementar(); m.correr('doGet', [{ parameter: {} }], { origen: 'web' });
const api = (que, o) => JSON.parse(m.correr('api', [JSON.stringify({ k: m.e.props.CLAVE_EQUIPO, que, ...o })], { origen: 'web' })); api('reemplazar', { datos: FARO, quien: 'Ana', accion: 'cargó' });
const n = m.e.enviados.length; let llamadas = 0, ciclos = 0; for (let i = 0; i < 7 * 24; i++) { m.pasar(60); llamadas = Math.max(llamadas, m.cuentaDe.llamadas); }
const s = m.e.enviados.slice(n), por = {}; s.forEach(x => por[x.asunto] = (por[x.asunto] || 0) + 1);
ok(s.filter(x => /semana \d+:/.test(x.asunto)).length === 1, 'un resumen por semana', por); ok(s.filter(x => /Falta/.test(x.asunto)).length >= 1, 'pide datos el jueves', por); ok(s.length <= 6, 'no satura', por);
ok(!m.e.bitacora.some(x => /error|falló/i.test(JSON.stringify(x))), 'ningún ciclo se cayó', m.e.bitacora.slice(-2)); ok(llamadas < 80, 'un ciclo sin novedades es corto', llamadas);
ok(!/error/i.test(JSON.stringify(api('conexiones').estado.lista.map(x => x.error))), 'conexiones sanas');
console.log('una semana:', por, 'máximo de llamadas por ciclo:', llamadas, '·', mal ? mal + ' fallas' : 'bien'); process.exit(mal ? 1 : 0);
