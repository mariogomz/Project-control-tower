// Pedir una decisión por correo, recibir respuestas, registrar y confirmar. Y quién recibe qué, desde la página.
const fs = require('fs'), path = require('path'), { Mundo } = require('../emulador/google.js'), { crearRed } = require('../emulador/red.js');
const D = path.join(__dirname, '../para-pegar'), leer = () => Object.fromEntries(fs.readdirSync(D).map(n => [n, fs.readFileSync(path.join(D, n), 'utf8')]));
const FARO = JSON.parse(fs.readFileSync(path.join(__dirname, '../../torre/ejemplo-faro.json'), 'utf8')).datos;
let bien = 0, mal = 0; const ok = (c, q, x) => { if (c) bien++; else { mal++; console.log('✗ ' + q + (x === undefined ? '' : ' → ' + JSON.stringify(x).slice(0, 600))); } };
let contesta = () => '[]';
const m = new Mundo({ archivos: leer(), ahora: Date.parse('2027-01-20T15:00:00Z'), red: crearRed({ ia: t => contesta(t) }) });
const menu = (f, ...r) => { m.dichos = []; m.contestar = r; m.correr(f); return m.dichos.map(x => x.texto).join(' ¶ '); };
const api = (que, o = {}) => JSON.parse(m.correr('api', [JSON.stringify({ k: m.e.props.CLAVE_EQUIPO, que, quien: 'Ana', ...o })], { origen: 'web' }));
const abrir = () => api('abrir').datos, uno = o => Object.values(o), cartas = () => m.e.enviados;
menu('menuPreparar'); menu('menuLlave', 'llave-de-practica-1'); m.implementar(); menu('menuEnlaces', m.url()); api('reemplazar', { datos: FARO, accion: 'cargó el ejemplo' });

// quién recibe qué
let r = api('guardarContactos', { equipo: 'ana@ejemplo.mx', patrocinador: 'dir@ejemplo', lista: [] }); ok(/No se guardó nada/.test(r.error), 'correo incompleto se rechaza', r); ok(!/ana@/.test(m.e.props.AVISAR_A), 'y no guarda a medias', m.e.props.AVISAR_A);
r = api('guardarContactos', { equipo: '', patrocinador: '', lista: [{ nombre: '', correo: 'a@b.mx' }] }); ok(/falta el nombre/.test(r.error), 'correo sin nombre', r);
r = api('guardarContactos', { equipo: 'ana@ejemplo.mx, beto@ejemplo.mx', patrocinador: 'dir@ejemplo.mx', lista: [{ nombre: 'Ana Ruiz', correo: 'ana@ejemplo.mx' }, { nombre: '=1+1', correo: '' }, { nombre: 'Beto', correo: 'beto@ejemplo.mx' }] });
ok(r.ok && r.contactos.lista.length === 3 && r.contactos.lista[1].nombre === '=1+1', 'guarda y un nombre raro no es fórmula', r); ok(r.estado.contactos.patrocinador === 'dir@ejemplo.mx', 'las conexiones lo muestran', r.estado?.contactos);
r = api('guardarContactos', { equipo: 'ana@ejemplo.mx', patrocinador: 'dir@ejemplo.mx', lista: [{ nombre: 'Ana Ruiz', correo: 'ana@ejemplo.mx' }] }); ok(api('contactos').contactos.lista.length === 1, 'quitar personas las quita', api('contactos'));

// pedir, contestar dos veces, registrar, confirmar
const obj = { semana: 8, pido: '¿Seguimos con dos personas o contratamos una más?', a_quien: 'Director de Experiencia del Cliente', para_cuando: 9, opciones: 'Seguir igual: terminamos en la semana 12\nContratar: cuesta 40,000 y terminamos en la 10', recomendacion: 'Contratar', si_no: 'Se cobra la semana 12 como fecha final', refs: [], estado: 'abierta' };
r = api('guardar', { ops: [{ tipo: 'crear', col: 'peticiones', id: 'Q9', obj, quien: 'Ana', accion: 'pidió' }] }); ok(r.ok, 'crear petición', r);
let n = cartas().length; r = api('enviarPeticion', { id: 'Q9' }); let c = cartas().at(-1); ok(r.ok && cartas().length === n + 1 && /dir@ejemplo\.mx/.test(JSON.stringify(c)), 'se envía a quien decide', r); ok(/Si no contestas/.test(c.body || c.texto) && /fecha final/.test(c.body || c.texto), 'dice qué pasa si no contesta', c);
const asunto = c.subject || c.asunto; ok(!/Q9/.test(asunto), 'sin claves internas en el asunto', asunto);
m.pasar(6); n = cartas().length;
m.llega({ de: 'dir@ejemplo.mx', asunto: 'Re: ' + asunto, texto: 'Elijo B.' }); m.llega({ de: 'asistente@ejemplo.mx', asunto: 'Re: ' + asunto, texto: 'El director pide saber de quién sale el dinero.' }); m.pasar(11);
let d = abrir(); ok(uno(d.mensajes).filter(x => x.estado === 'respuesta' && x.peticion === 'Q9').length === 2, 'las dos respuestas quedan junto a la petición', uno(d.mensajes).slice(-2));
const avisos = cartas().slice(n).map(x => JSON.stringify(x)).join(' '); ok(/Elijo B/.test(avisos) && /de quién sale el dinero/.test(avisos), 'el equipo se entera de las dos', avisos.slice(0, 500)); ok(!cartas().slice(n).some(x => /\bQ9\b/.test(x.asunto + ' ' + x.texto)), 'sin claves internas en ese aviso', cartas().slice(n).map(x => x.texto));
n = cartas().length; m.pasar(11); ok(!cartas().slice(n).some(x => /Elijo B/.test(JSON.stringify(x))), 'y no se repiten', cartas().slice(n));
const p = abrir().peticiones.Q9, { _v, ...limpia } = p; n = cartas().length;
r = api('guardar', { ops: [{ tipo: 'crear', col: 'decisiones', id: 'D9', obj: { semana: 8, decision: 'Contratar a una persona más', decide: 'Director de Experiencia del Cliente', por_que: 'Termina antes', revisar: 10, refs: [] }, quien: 'Ana', accion: 'registró' }, { tipo: 'guardar', col: 'peticiones', id: 'Q9', version: _v, obj: { ...limpia, estado: 'decidida', decision: 'D9', respuesta: 'B', semana_cierre: 8 }, quien: 'Ana', accion: 'cerró' }] }); ok(r.ok, 'registrar', r);
m.pasar(11); c = cartas().slice(n).filter(x => /Registramos tu decisión/.test(JSON.stringify(x))); ok(c.length === 1 && /Contratar a una persona más/.test(JSON.stringify(c)), 'quien decidió recibe un solo acuse', cartas().slice(n)); ok(abrir().peticiones.Q9.confirmada, 'queda marcada');
n = cartas().length; m.pasar(30); ok(!cartas().slice(n).some(x => /Registramos/.test(JSON.stringify(x))), 'el acuse no se repite');

// el correo de propuestas dice qué cambia
const riesgo = uno(d.riesgos).find(x => x.estado === 'abierto') || uno(d.riesgos)[0]; n = cartas().length;
contesta = () => JSON.stringify([{ tipo: 'riesgo_estado', objetivo: riesgo.id, datos: { estado: 'materializado' }, cita: 'ya nos pasó con tres cuentas', motivo: 'ocurrió' }]);
m.llega({ de: 'luis@x.mx', asunto: 'Aviso', texto: 'Les cuento que ya nos pasó con tres cuentas.' }); m.pasar(11); c = JSON.stringify(cartas().slice(n));
ok(c.includes(String(riesgo.riesgo).slice(0, 25)), 'el correo nombra el riesgo', c.slice(0, 700)); ok(!/\. : /.test(c), 'sin puntos sueltos');
console.log(`${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
