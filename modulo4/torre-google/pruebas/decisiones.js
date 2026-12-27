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

// quién contestó, qué pasa si contesta después y qué pasa si la decisión se corrige
contesta = () => '[]'; const resp = id => uno(abrir().mensajes).filter(x => x.estado === 'respuesta' && x.peticion === id);
ok(resp('Q9').map(x => x.remite).sort().join() === 'desconocida,pedida', 'distingue a quien se le preguntó de quien nadie registró', resp('Q9').map(x => x.remite)); ok(/Ojo: no escribió Director/.test(avisos), 'y el aviso al equipo lo dice', avisos.slice(0, 900));
n = cartas().length; m.llega({ de: 'dir@ejemplo.mx', asunto: 'Re: [Torre] Registramos tu decisión: ' + obj.pido, texto: 'Me arrepiento: mejor sigan igual.' }); m.pasar(11);
ok(resp('Q9').length === 3 && /arrepiento/.test(JSON.stringify(resp('Q9'))), 'contestar el acuse queda junto a la petición', resp('Q9').length); ok(/ya estaba registrada/.test(JSON.stringify(cartas().slice(n))), 'el equipo se entera de que llegó tarde', cartas().slice(n).map(x => x.texto)); ok(abrir().decisiones.D9.decision === 'Contratar a una persona más', 'y nada cambia solo');
const cambia = (col, id, mas) => { const { _v, id: _, ...o } = abrir()[col][id]; return api('guardar', { ops: [{ tipo: 'guardar', col, id, version: _v, obj: { ...o, ...mas }, quien: 'Ana', accion: 'corrigió' }] }); };
n = cartas().length; r = cambia('decisiones', 'D9', { decision: 'Seguir igual', cita_correo: 'Me arrepiento: mejor sigan igual.', rastro: [{ cuando: '2027-01-01T00:00:00Z', quien: 'Ana' }, { cuando: '2027-01-02T00:00:00Z', quien: 'Ana', antes: { decision: 'Contratar a una persona más', cita_correo: 'Me arrepiento: mejor sigan igual.' } }] }); ok(r.ok, 'corregir la decisión', r); m.pasar(11);
c = cartas().slice(n).filter(x => /Se corrigió tu decisión/.test(x.asunto)); ok(c.length === 1 && /dir@ejemplo\.mx/.test(JSON.stringify(c)) && /Antes decía: «Contratar a una persona más»/.test(c[0].texto) && /Ahora dice: «Seguir igual»/.test(c[0].texto), 'quien decidió recibe la corrección con el antes y el ahora', cartas().slice(n).map(x => x.asunto));
n = cartas().length; m.pasar(30); ok(!cartas().slice(n).some(x => /Se corrigió/.test(x.asunto)), 'la corrección no se repite'); ok((x => x.length === 1 && !!x[0])(abrir().peticiones.Q9.confirmado.previas || []), 'y queda la fecha del primer acuse', abrir().peticiones.Q9.confirmado);
r = api('enviarPeticion', { id: 'Q9' }); ok(/ya está contestada/.test(r.error), 'una petición contestada no se vuelve a mandar', r);
const tarde = resp('Q9').find(x => /arrepiento/.test(x.texto)); r = api('olvidar', { id: tarde.id }); ok(r.ok !== false && !r.error && !/Me arrepiento/.test(JSON.stringify(abrir())), 'olvidar el correo borra también lo que se copió a la decisión', r); ok((x => x?.length === 2 && x[1].antes.decision === 'Contratar a una persona más' && x[1].antes.cita_correo === 'Texto borrado')(abrir().decisiones.D9.rastro), 'y del rastro solo borra la cita', abrir().decisiones.D9.rastro);

// pasarla a otra persona
api('guardarContactos', { equipo: 'ana@ejemplo.mx', patrocinador: 'dir@ejemplo.mx', lista: [{ nombre: 'Luis Prado', correo: 'luis@ejemplo.mx' }] });
api('guardar', { ops: [{ tipo: 'crear', col: 'peticiones', id: 'Q10', obj: { ...obj, pido: '¿Pagamos el turno extra?', refs: ['dinero'] }, quien: 'Ana', accion: 'pidió' }] }); api('enviarPeticion', { id: 'Q10' }); ok(/Techo: /.test(cartas().at(-1).texto), 'si es de dinero, el correo trae el dinero', cartas().at(-1).texto);
cambia('peticiones', 'Q10', { a_quien: 'Luis Prado', enviada: null, pasada: [{ de: 'Director', a: 'Luis Prado', semana: 8, cuando: new Date(m.ahora || Date.parse('2027-01-21')).toISOString(), hasta: 'Hasta 40,000' }] });
n = cartas().length; r = api('enviarPeticion', { id: 'Q10' }); ok(r.ok && /luis@ejemplo\.mx/.test(JSON.stringify(cartas().slice(n))) && abrir().peticiones.Q10.estado === 'abierta' && abrir().peticiones.Q10.pasada[0].a === 'Luis Prado', 'le llega a la nueva persona y sigue abierta', [r, cartas().slice(n)]);
m.pasar(6); m.llega({ de: 'dir@ejemplo.mx', asunto: cartas().slice(n)[0]?.asunto || '', texto: 'B' }); m.llega({ de: 'luis@ejemplo.mx', asunto: cartas().slice(n)[0]?.asunto || '', texto: 'A' }); m.pasar(11);
ok(resp('Q10').find(x => x.texto.includes('A'))?.remite === 'pedida' && resp('Q10').find(x => /\bB\b/.test(x.texto))?.remite === 'otra', 'ahora la que vale es la suya', resp('Q10').map(x => [x.remite, x.texto]));
console.log(`${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
