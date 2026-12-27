// ---------- Conexiones: qué entra solo, qué sale solo y qué falta por conectar. Solo existe en la torre de Google.
{
  const pregunta = async prompt => ({ text: (await Servidor.pedir('ia', { prompt })).texto, truncated: false });
  Object.defineProperty(S, 'sample', { get: () => Almacen.extra.hayIA ? pregunta : null, set() {}, configurable: true });
}
const hace = iso => {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  return !iso || !Number.isFinite(m) ? 'nunca' : m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${M.plural(Math.round(m / 1440), 'día', 'días')}`;
};
const Enchufes = { estado: null, error: '', pidiendo: false, hecho: [], ocupado: '', carta: null };
async function verEnchufes() {
  if (Enchufes.pidiendo) return; Enchufes.pidiendo = true;
  try { Enchufes.estado = (await Servidor.pedir('conexiones')).estado; Enchufes.error = ''; } catch (e) { Enchufes.error = e.message; }
  Enchufes.pidiendo = false; if (S.vista === 'conexiones') pintar();
}
async function alServidor(que, mas, dice) {
  if (Enchufes.ocupado) return; Enchufes.ocupado = que + (mas?.cual || mas?.id || mas?.para || ''); pintar();
  let r = null;
  try { r = await Servidor.pedir(que, mas); if (r.estado) Enchufes.estado = r.estado; if (r.hecho) Enchufes.hecho = [r.hecho].flat(); if (que === 'leerAhora') Enchufes.leyo = { bien: true, dice: r.hecho.map(x => sinPunto(x)).join('. ') + '.' }; if (dice) decir(dice(r)); }
  catch (e) { Enchufes.hecho = []; if (que === 'leerAhora') Enchufes.leyo = { bien: false, dice: e.message }; decir(e.message, true); }
  Enchufes.ocupado = '';
  if (['leerAhora', 'leerMensaje', 'enviarPeticion'].includes(que)) await Almacen.cargar(true).catch(() => {});
  pintar(); return r;
}
const pidiendo = k => Enchufes.ocupado === k;
const botonServidor = (texto, espera, que, mas, dice, clase = 'chico', at = {}) => boton(pidiendo(que + (mas?.cual || mas?.id || mas?.para || '')) ? espera : texto, () => alServidor(que, mas, dice), clase, { disabled: !!Enchufes.ocupado, ...at });

const comoUsarPuerta = () => h('details', {}, h('summary', {}, 'Cómo se usa la puerta para otras herramientas'),
  h('p', {}, 'La otra herramienta manda una petición POST a esa dirección, con uno de estos textos como contenido:'),
  h('pre', { class: 'direccion' }, '{"texto": "Seguridad liberó el acceso", "de": "Ana"}\n{"filas": [["Tarea", "Estado"], ["Piloto", "Hecho"]]}'),
  h('p', {}, 'Si salió bien, responde "ok": true y el mensaje aparece en Mensajes. Google contesta con un desvío: la herramienta tiene que seguirlo.'),
  h('p', { class: 'tenue' }, 'En Power Automate la acción HTTP es de paga. Sin ella, haz que el flujo mande un correo a la dirección de la torre.'));
const queVeLaIA = () => h('details', {}, h('summary', {}, 'Qué se manda a la IA y qué no'),
  h('ul', {}, ['Se manda el asunto y el texto del mensaje, y la lista de registros del proyecto: indicadores, riesgos, entregas, cambios y peticiones.', 'Antes de mandarlo, la torre tapa los correos, teléfonos, CURP, RFC, tarjetas, cuentas y números de seguro social que reconoce. Alguno se le puede escapar.', 'Los nombres de personas sí van. Los archivos adjuntos no.', 'Un mensaje que parece traer datos de salud se detiene: solo se manda si una persona lo pide.', 'La IA es Gemini, de Google. Con una llave gratuita, Google puede usar lo que recibe para mejorar sus productos y puede leerlo una persona. En clase usa datos inventados.'].map(x => h('li', {}, x))));
const DIRECCION = (titulo, valor, para, secreto) => h('div', { class: 'tarjeta' }, h('b', {}, titulo), h('p', { class: 'tenue' }, para),
  valor ? h('div', { class: 'fila' }, secreto ? null : h('code', { class: 'direccion' }, valor), boton('Copiar', () => copiar(valor), 'chico', { 'aria-label': 'Copiar: ' + titulo })) : h('p', {}, 'Todavía no hay. Publica la torre y ábrela una vez.'));

V.conexiones = () => {
  const e = Enchufes.estado;
  if (!e && !Enchufes.error) verEnchufes();
  const cabeza = h('div', { class: 'pregunta' }, h('h1', { tabindex: '-1' }, 'Conexiones'), h('p', { class: 'respuesta' }, 'Por aquí entra lo que pasa en el proyecto y salen los avisos, sin que nadie abra un chat.'));
  if (Enchufes.error) return [cabeza, h('p', { class: 'error', role: 'alert' }, Enchufes.error), h('div', { class: 'fila' }, boton('Volver a intentar', () => { Enchufes.error = ''; pintar(); }))];
  if (!e) return [cabeza, h('p', { class: 'cargando', role: 'status' }, 'Preguntando a la hoja…')];
  const letrero = x => !x.encendida ? marca('no_aplica', 'Apagada') : x.bien === false ? marca('rojo', 'Falla') : x.bien === true ? marca('verde', 'Funciona') : marca('no_aplica', 'Sin probar');
  return [cabeza,
    seccion('Lectura automática', [botonServidor('Leer ahora', 'Leyendo…', 'leerAhora', {}, r => r.hecho.at(-1) || 'Listo.', 'fuerte'), boton('Actualizar', () => verEnchufes())],
      h('p', {}, e.relojes ? `La torre lee sola cada 5 minutos. Última lectura: ${hace(e.ultimo)}.` : h('b', { class: 'error' }, 'La lectura automática está apagada. En la hoja, elige Torre de control › Preparar la torre.')),
      Enchufes.hecho.length ? h('ul', { class: 'lista' }, Enchufes.hecho.map(x => h('li', {}, x))) : null),
    seccion('Qué está conectado', null, h('ul', { class: 'lista conexiones' }, e.lista.map(x => h('li', {}, letrero(x), h('div', {}, h('b', {}, x.nombre), h('p', { class: 'tenue' }, x.para),
      x.encendida && x.bien === false ? h('p', { class: 'error' }, `${x.error || x.detalle || 'No contestó.'} ${x.exito ? `Funcionó por última vez ${hace(x.exito)}.` : ''}${x.falta && !/Torre de control/.test(x.error || '') ? ` Se arregla en la hoja: ${x.falta}.` : ''}`)
        : x.encendida && x.cuando ? h('p', { class: 'tenue' }, `${x.detalle ? x.detalle + ' ' : ''}Último uso: ${hace(x.cuando)}.`) : !x.encendida ? h('p', { class: 'tenue' }, (x.bien === false && x.error ? `El último intento de conectar falló: ${sinPunto(x.error)}. ` : '') + (x.falta ? `Se enciende en la hoja: ${x.falta}.` : 'Se enciende en la hoja, en Torre de control › Conectar.')) : null),
      x.encendida && x.id !== 'entrada' ? botonServidor('Probar', 'Probando…', 'probar', { cual: x.id }, r => r.hecho, 'chico', { 'aria-label': 'Probar ' + x.nombre }) : h('span', {}))))),
    seccion('Direcciones de esta torre', null, h('div', { class: 'tarjetas' },
      DIRECCION('Correo de la torre', e.correo, 'Reenvía aquí un correo o ponlo en copia. También sirve para lo que mande Power Automate.'),
      DIRECCION('Enlace para quien patrocina', e.patrocinador, 'Solo deja ver el resumen, no cambiar nada.', true),
      DIRECCION('Puerta para otras herramientas', e.entrada, 'Una app manda aquí un mensaje o una tabla. Lleva una clave: trátala como contraseña.', true)),
      comoUsarPuerta(), queVeLaIA()),
    e.sueltas.length ? seccion('Tareas que están en tu herramienta y no en el plan', null, h('p', { class: 'tenue' }, 'La torre no las agrega sola. Si alguna cuenta, agrégala en «¿Vamos bien?».'), h('ul', { class: 'lista' }, e.sueltas.map(x => h('li', {}, h('span', { class: 'cuando' }, x.canal), h('div', {}, x.hito))))) : null,
    seccion('Quién recibe qué', e.contactos && boton('Cambiar', () => cambiarContactos(e.contactos), 'chico', { 'aria-label': 'Cambiar quién recibe los correos' }), quienRecibe(e.contactos || {})),
    seccion('Resumen de la semana', null, h('p', { class: 'tenue' }, 'Sale solo los lunes al equipo. Aquí lo puedes leer antes o mandarlo hoy. Los números los calcula la torre.'),
      h('div', { class: 'fila' }, ['equipo', 'patrocinador'].map(para => boton(pidiendo('resumen' + para) ? 'Escribiendo…' : para === 'equipo' ? 'Ver el del equipo' : 'Ver el de quien patrocina', async () => { const r = await alServidor('resumen', { para }); if (r?.texto) { Enchufes.carta = { para, ...r }; pintar(); } }, 'chico', { disabled: !!Enchufes.ocupado }))),
      Enchufes.carta ? h('div', { class: 'tarjeta' }, h('b', {}, Enchufes.carta.asunto), h('pre', { class: 'carta' }, Enchufes.carta.texto), h('div', { class: 'fila' }, botonServidor('Enviar ahora', 'Enviando…', 'resumen', { para: Enchufes.carta.para, enviar: true, texto: Enchufes.carta.texto }, r => r.hecho, 'fuerte chico'), boton('Copiar', () => copiar(Enchufes.carta.texto), 'chico'), boton('Cerrar', () => { Enchufes.carta = null; pintar(); }, 'chico'))) : null),
    seccion('Qué ha hecho la torre', null, e.bitacora.length ? h('ul', { class: 'lista' }, e.bitacora.map(b => h('li', {}, h('span', { class: 'cuando' }, hace(b.cuando)), h('div', {}, h('b', {}, b.fuente + '. '), h('span', { class: b.nivel === 'error' ? 'error' : '' }, b.que))))) : h('p', { class: 'tenue' }, 'Todavía nada.')),
  ];
};
VISTAS.push(['conexiones', 'Conexiones']);

// ---------- lo que llegó solo, en Mensajes
const ESTADO_MENSAJE = { nuevo: ['no_aplica', 'Por leer'], leido: ['verde', 'Leído'], sin_nada: ['no_aplica', 'Nada que registrar'], detenido: ['ambar', 'Detenido'], error: ['rojo', 'No se pudo leer'], respuesta: ['ambar', 'Contesta una petición'], olvidado: ['no_aplica', 'Olvidado'] };
// Un mensaje detenido puede traer datos de salud: mandarlo a la IA es decisión de una persona, con nombre.
const leerDetenido = m => conNombre(() => confirm('La torre detuvo este mensaje porque parece traer datos personales delicados. Si sigues, su texto se manda a la IA y tu nombre queda en el registro. ¿Lo leo?') && alServidor('leerMensaje', { id: m.id, quien: S.nombre }, r => r.hecho));
const olvidar = m => conNombre(() => confirm('Se borra lo que decía este mensaje: su texto, lo que propuso y sigue sin decidir, y sus citas en el historial. No se puede deshacer. ¿Lo olvido?') && alServidor('olvidar', { id: m.id, quien: S.nombre }, r => r.hecho));
// Lo que venía en el mensaje y no cabe en ninguna parte de la torre: lo registra o lo descarta una persona
const loSuelto = m => m.sueltas?.length ? h('div', { class: 'nota' }, h('p', {}, h('b', {}, 'Esto no supe dónde ponerlo:')), h('ul', {}, m.sueltas.map(x => h('li', {}, x.que, x.cita && M.llano(x.cita) !== M.llano(x.que) ? h('small', {}, ` «${x.cita}»`) : null))),
  h('div', { class: 'fila' }, boton('Registrarlo como señal', () => abrirForma({ forma: 'senales', boton: 'Guardar', valores: { texto: m.sueltas.map(x => x.que).join(' '), fuente: Nucleo.fuenteDe(m), semana: w }, alGuardar: async x => { await Almacen.crear('senales', x, { quien: S.nombre, accion: 'Agregó la señal', origen: 'persona' }); await Servidor.pedir('atender', { id: m.id, quien: S.nombre }); return 'Señal guardada.'; } }), 'chico fuerte'),
    boton('Ya me hice cargo', () => conNombre(() => alServidor('atender', { id: m.id, quien: S.nombre }, r => r.hecho)), 'chico'))) : null;
const mensajeEntero = m => [h('p', { class: 'tenue' }, [m.canal, m.de, m.direccion, m.cuando && hace(m.cuando)].filter(Boolean).join(' · ')), h('pre', { class: 'carta' }, m.texto || 'La torre no guardó el texto de este mensaje. El original sigue en su sitio.')];
Object.assign(ENTORNO, {
  // quien escribió no está en los contactos: se agrega desde la propuesta, sin copiar su correo a mano
  conocer: m => m.direccion ? boton('Guardar en contactos', () => conNombre(() => intentar(async () => { const { contactos: c } = await Servidor.pedir('contactos', {}); cambiarContactos({ ...c, lista: [...c.lista, { nombre: m.de || '', correo: m.direccion }] }); })), 'chico') : null,
  verMensaje: p => { const m = d.mensajes[p.mensaje]; return m ? h('details', { class: 'original' }, h('summary', {}, 'Ver el mensaje completo'), mensajeEntero(m)) : null; },
  llegan: {
    intro: 'La torre lee sola lo que llega por correo y por las herramientas conectadas. Propone qué registrar y cita de dónde lo sacó. Tú decides qué entra.',
    lista() {
      const l = M.lista(d.mensajes).sort((a, b) => String(b.cuando).localeCompare(String(a.cuando))).slice(0, 15);
      return seccion('Lo que llegó', [botonServidor('Leer ahora', 'Leyendo…', 'leerAhora', {}, r => r.hecho.at(-1) || 'Listo.')], Enchufes.leyo && h('p', { class: Enchufes.leyo.bien ? 'tenue' : 'error', role: 'status' }, Enchufes.leyo.dice), l.length ? h('ul', { class: 'lista' }, l.map(m => {
        const e = m.sueltas?.length ? ['ambar', 'Falta registrar algo'] : ESTADO_MENSAJE[m.estado] || ESTADO_MENSAJE.nuevo, pet = m.estado === 'respuesta' && d.peticiones[m.peticion];
        return h('li', {}, marca(...e), h('div', {}, h('b', {}, m.asunto || String(m.texto || 'Mensaje sin asunto').slice(0, 80)), h('p', { class: 'tenue' }, [m.canal, m.de, m.direccion, hace(m.cuando)].filter(Boolean).join(' · ')), m.ojo ? h('p', { class: 'nota' }, m.ojo) : null, m.detalle ? h('p', { class: m.estado === 'error' ? 'error' : 'tenue' }, m.detalle) : null, loSuelto(m),
          m.estado === 'respuesta' && m.texto ? h('blockquote', {}, String(m.texto).slice(0, 300)) : null, m.texto ? h('details', { class: 'original' }, h('summary', {}, 'Ver completo'), h('pre', { class: 'carta' }, m.texto)) : m.estado === 'olvidado' ? null : h('p', { class: 'tenue' }, 'La torre no guardó el texto. El original sigue en su sitio.'), m.estado === 'olvidado' ? null : boton('Olvidar este mensaje', () => olvidar(m), 'enlace', { 'aria-label': `Olvidar: ${m.asunto || 'mensaje'}` })),
          pet?.estado === 'abierta' ? boton('Registrar la respuesta', () => registrarCorreo(pet, m), 'chico fuerte')
            : pet && Nucleo.tardias(d, pet).some(y => y.id === m.id) ? boton('Ver la decisión', () => ir('decidir'), 'chico fuerte')
            : m.estado === 'respuesta' && !pet && M.peticionesEn(d, w).some(p => p.abierta) ? boton('Ver las peticiones abiertas', () => ir('decidir'), 'chico') : m.estado === 'detenido' ? boton('Leer de todos modos', () => leerDetenido(m), 'chico', { 'aria-label': `Leer de todos modos: ${m.asunto || 'mensaje'}` }) : ['error', 'sin_nada', 'nuevo'].includes(m.estado) ? botonServidor('Leer otra vez', 'Leyendo…', 'leerMensaje', { id: m.id }, r => r.hecho, 'chico', { 'aria-label': `Leer otra vez: ${m.asunto || 'mensaje'}` }) : h('span', {}));
      })) : h('p', { class: 'tenue' }, 'Todavía no llega nada. En Conexiones está el correo de esta torre: reenvía uno para probar.'));
    },
  },
});

// ---------- Quién recibe qué: los nombres que ya están en el proyecto y su correo
const nombresDelProyecto = () => [...new Set([d.ficha.decide, d.ficha.sponsor, d.ficha.pm, ...['riesgos', 'indicadores', 'hitos', 'cambios'].flatMap(c => M.lista(d[c]).map(x => x.dueno || x.responsable)), ...M.lista(d.peticiones).map(p => p.a_quien)].map(x => String(x || '').trim()).filter(x => x && x.length < 60 && !/por confirmar/i.test(x)))];
function quienRecibe(c) {
  if (!c) return h('p', { class: 'tenue' }, 'Cargando…');
  const fila = (que, a, falta) => h('li', {}, marca(a ? 'verde' : 'ambar', a ? '' : 'Falta'), h('div', {}, h('b', {}, que), h('p', {}, a || falta))), sin = nombresDelProyecto().filter(n => !M.lista(c.lista).some(x => x.correo && M.llano(x.nombre) === M.llano(n)));
  return [h('ul', { class: 'lista' }, fila('Avisos, propuestas y datos que faltan', c.equipo, 'Nadie se entera de lo que cambia. Escribe los correos del equipo.'), fila('Decisiones y resumen para quien patrocina', c.patrocinador, 'No se le puede mandar nada a quien decide.'), c.lista.length ? fila('Otras personas', c.lista.map(x => `${x.nombre}${x.correo ? ` (${x.correo})` : ', sin correo'}`).join(', ')) : null),
    sin.length ? h('p', { class: 'tenue' }, `En el proyecto y sin correo aquí: ${sin.slice(0, 8).join(', ')}.`) : null];
}
FORMAS.contactos = { nombre: 'Quién recibe qué', campos: [
  { c: 'equipo', t: 'Correos del equipo', tipo: 'largo', ayuda: 'Separados por coma. Reciben avisos, propuestas por revisar y los datos que faltan' },
  { c: 'patrocinador', t: 'Correo de quien decide', ayuda: 'Recibe las decisiones que pides y el resumen de la semana' },
  { c: 'lista', t: 'Otras personas', tipo: 'largo', ayuda: 'Una por renglón: Nombre, correo. Si le pides una decisión a alguien de esta lista, el correo le llega a esa persona' }] };
function cambiarContactos(c) {
  const ya = new Set(c.lista.map(x => M.llano(x.nombre)));
  abrirForma({ forma: 'contactos', existe: true, boton: 'Guardar', valores: { equipo: c.equipo, patrocinador: c.patrocinador, lista: [...c.lista.map(x => `${x.nombre}, ${x.correo}`), ...nombresDelProyecto().filter(n => !ya.has(M.llano(n))).map(n => `${n}, `)].join('\n') },
    alGuardar: async x => {
      const lista = String(x.lista || '').split('\n').map(t => t.trim()).filter(Boolean).map(t => { const m = /\S+@\S+/.exec(t); return { nombre: (m ? t.slice(0, m.index) : t).replace(/[,;:<(\s]+$/, ''), correo: m ? m[0].replace(/[>),;]+$/, '') : '' }; }).filter(y => y.correo);
      const r = await Servidor.pedir('guardarContactos', { equipo: x.equipo || '', patrocinador: x.patrocinador || '', lista, quien: S.nombre });
      Enchufes.estado = r.estado; pintar(); return r.hecho;
    } });
}

// Lo que contestó por correo quien decide, junto a la petición. La letra se adivina solo si el correo la dice; siempre la confirma una persona.
const desdeCuando = p => [p.enviada, p.pasada?.at(-1)?.cuando].filter(Boolean).sort().at(-1) || '';
const contestaciones = p => Nucleo.respuestasDe(d, p).filter(m => String(m.cuando) >= desdeCuando(p));
const fuePedida = m => Nucleo.remiteDe(m) === 'pedida', letraDeCorreo = (p, m) => Nucleo.letraDe(m.texto, p.opciones);
// Lo que hay que saber antes de registrar un correo: quién lo mandó, si alguien dijo otra cosa y si trae condición
function avisosDe(p, m) {
  const todas = Nucleo.respuestasDe(d, p), suya = todas.filter(fuePedida).at(-1), L = letraDeCorreo(p, m), S_ = suya && letraDeCorreo(p, suya), c = Nucleo.condicionDe(m.texto, m.cuando), dicho = suya && (S_ ? `la ${S_}` : `«${Nucleo.citaDe(suya).slice(0, 120)}»`), otras = Nucleo.otrasPeticiones(d, m), de = m.de || 'Quien escribió';
  return [!fuePedida(m) && `${Nucleo.remiteDe(m) === 'desconocida' ? `Nadie registró esta dirección: ${m.direccion || 'sin dirección'}.` : `Se lo preguntaron a ${p.a_quien} y contestó ${de}.`} ${suya ? `${p.a_quien} contestó ${dicho}.` : `${p.a_quien} todavía no contesta.`} Confirma con ${p.a_quien} antes de registrarlo.`,
    fuePedida(m) && suya && suya.id !== m.id && S_ !== L && `Después contestó otra cosa: ${dicho}.`,
    c && `Puso una condición: «${c.frase}».${c.fecha ? ` Fecha límite: ${fechaDia(c.fecha)}.` : ''} Anótala al registrar.`,
    otras.length && `Este correo también habla de: ${otras.map(q => `«${String(q.pido).trim()}»`).join(' y ')} Regístralo aparte.`].filter(Boolean);
}
const registrarCorreo = (p, m, o) => { const c = Nucleo.condicionDe(m.texto, m.cuando); return responder(p, o, { ...(!fuePedida(m) && { decide: '' }), por_que: `${sinPunto(m.de || 'Alguien')} lo contestó por correo.`, cita_correo: Nucleo.citaDe(m), avisos: avisosDe(p, m), ...(c && { condicion: c.frase, condicion_fecha: c.fecha || null }) }); };
const DELEGA = /\b(que l[oa] (vea|decida|revise|autorice)|preguntale a|preguntenle a|pasa(se)?l[oa] a|se l[oa] (paso|dejo) a|lo decide|la decide|delego|consultal[oa] con|velo con|veanlo con)\b/;
const correoLlegado = (p, m, ...botones) => h('div', { class: 'contestaron' }, h('p', {}, h('b', {}, `${m.de || 'Alguien'} contestó por correo`), ` ${hace(m.cuando)}:`), h('blockquote', {}, Nucleo.citaDe(m)), avisosDe(p, m).map(t => h('p', { class: 'nota ojo' }, t)), h('div', { class: 'fila' }, botones));
ENTORNO.sinSuVoz = p => { const xs = contestaciones(p); return xs.length > 0 && !xs.some(fuePedida); };
ENTORNO.tardias = p => Nucleo.tardias(d, p);
ENTORNO.reenviar = async id => (await Servidor.pedir('enviarPeticion', { id, quien: S.nombre })).hecho;
const yaPaso = p => { const f = !d.ficha.ejemplo && d.ficha.inicio && !M.vacio(p.para_cuando) && M.cierreSemana(d.ficha.inicio, +p.para_cuando); return f && f < (Almacen.extra.hoy || hoyMismo()) ? f : ''; };
ENTORNO.juntoA = p => [p.abierta === false ? null : [yaPaso(p) ? h('p', { class: 'nota ojo no-imprime' }, `Pide respuesta para la ${semanaConFecha(p.para_cuando)} y esa fecha ya pasó. `, boton('Cambiar la fecha', () => editar('peticiones', p.id), 'chico')) : null, h('p', { class: 'fila no-imprime' }, marca(p.enviada ? 'verde' : 'no_aplica', p.enviada ? `Enviada ${hace(p.enviada)}` : 'Sin enviar'), boton(pidiendo('enviarPeticion' + p.id) ? 'Enviando…' : p.enviada ? 'Enviar otra vez' : yaPaso(p) ? 'Enviar de todos modos' : 'Enviar por correo', () => conNombre(() => alServidor('enviarPeticion', { id: p.id, quien: S.nombre }, r => r.hecho)), 'chico', { disabled: !!Enchufes.ocupado, 'aria-label': `Enviar ${p.id} por correo` }))]].concat(contestaciones(p).map(m => {
  // un clic solo cuando contestó a quien se le preguntó
  const L = fuePedida(m) && letraDeCorreo(p, m), o = L && M.opcionesDe(p.opciones).find(x => x.letra === L);
  return correoLlegado(p, m, boton(o ? `Registrar: ${o.letra}` : 'Registrar la respuesta', () => registrarCorreo(p, m, o || undefined), fuePedida(m) ? 'chico fuerte' : 'chico'), fuePedida(m) && !o && DELEGA.test(M.llano(m.texto)) && boton('Pasarla a otra persona', () => pasar(p, { de: m.de || p.a_quien }), 'chico'));
}));
// Lo que llegó cuando la decisión ya estaba registrada: no se pierde ni cambia nada solo
ENTORNO.despues = () => {
  const xs = M.lista(d.peticiones).map(p => [p, Nucleo.tardias(d, p)]).filter(x => x[1].length); if (!xs.length) return null;
  const ver = (p, ms) => conNombre(() => intentar(() => Almacen.guardar('peticiones', p.id, { ...d.peticiones[p.id], vistas: [...new Set([...(p.vistas || []), ...ms.map(m => m.id)])] }, { quien: S.nombre, accion: 'Revisó lo que llegó después de la decisión', version: Almacen.version('peticiones', p.id) }), 'Quedó anotado que ya lo viste. La decisión no cambió.'));
  return seccion(['Contestaron después de registrar la decisión', 'rojo'], null, h('p', { class: 'tenue' }, 'La decisión sigue como la registraron hasta que alguien la corrija.'), h('ul', { class: 'tarjetas' }, xs.map(([p, ms]) => { const x = d.decisiones[p.decision], u = ms.at(-1), c = Nucleo.condicionDe(u.texto, u.cuando);
    return h('li', { class: 'tarjeta' }, h('p', { class: 'tenue' }, p.pido), h('p', {}, marca('rojo', 'En disputa'), ' Quedó registrado: ', h('b', {}, x ? x.decision : 'la decisión ya no existe')), ms.map(m => correoLlegado(p, m)),
      h('div', { class: 'fila' }, x ? boton('Corregir la decisión', () => editar('decisiones', p.decision, { vistas: ms.map(m => m.id), cita: ms.filter(fuePedida).map(m => Nucleo.citaDe(m)).pop(), nota: [h('b', {}, p.pido), ...ms.map(m => h('blockquote', {}, `${m.de || 'Alguien'}: ${Nucleo.citaDe(m)}`)), c ? h('p', {}, h('b', {}, `Puso una condición: «${c.frase}».`)) : null, x.condicion ? h('p', {}, h('b', {}, `La decisión registrada tiene esta condición: «${sinPunto(x.condicion)}». Si ya no aplica, bórrala.`)) : null, h('p', {}, `Escribe cómo queda.${p.confirmada ? ' A quien decidió le llega un correo con lo que decía antes y lo que dice ahora.' : ''}${(x.refs || []).some(k => d.cambios[k]) ? ' Si además cambia el acta, corrígelo en «¿Qué cambia?».' : ''}`)].filter(Boolean) }), 'chico fuerte', { 'aria-label': `Corregir la decisión: ${x.decision}` }) : null, boton('Ya la vi', () => ver(p, ms), 'chico', { 'aria-label': `Ya la vi: ${p.pido}` }))); })));
};

// En su página, quien decide contesta con un clic: se abre su correo con la letra ya escrita
ENTORNO.contestar = p => {
  const para = Almacen.extra.correo; if (!para) return null;
  const abre = (t, cuerpo, clase) => h('a', { class: 'boton ' + clase, target: '_blank', rel: 'noopener', href: `mailto:${encodeURIComponent(para).replace('%40', '@')}?subject=${encodeURIComponent('Re: [Torre] Necesitamos tu decisión: ' + String(p.pido).trim().slice(0, 90))}&body=${encodeURIComponent(cuerpo)}` }, t);
  return h('div', { class: 'no-imprime' }, h('p', {}, h('b', {}, 'Contesta por correo: ')), h('div', { class: 'fila' }, M.opcionesDe(p.opciones).map(o => abre(`Elijo ${o.letra}`, `${o.letra}. ${o.texto}\n\n`, 'fuerte')), abre('Otra respuesta', '', '')), h('p', { class: 'tenue' }, `Se abre tu correo con la respuesta escrita; solo falta enviarla. Si no se abre, escribe a ${para}.`));
};

// ---------- tarjetas propias de esta versión
const problemasPropios = () => ENTORNO.rol !== 'equipo' ? [] : [
  ...PROPIAS.fallas.map(f => ({ que: 'Tarjetas.html', por: `No se pudo leer${f.renglon ? `, cerca del renglón ${f.renglon}` : ''}: «${f.dice}». Las tarjetas de ese archivo no salen; el resto de la torre funciona. Pega este mensaje y tu archivo en tu chat de IA, corrige, guarda y publica una versión nueva.` })),
  ...TARJETAS.filter(t => !t || !VISTAS.some(([v]) => v === t.vista) && t.vista !== 'patrocinador' || typeof t.pintar !== 'function').map(t => ({ que: t?.titulo || 'Una tarjeta sin título', por: !t || typeof t.pintar !== 'function' ? 'Le falta la función pintar(d, r, w, h).' : `Dice vista: '${t.vista ?? ''}', y esa parte no existe. Usa una de estas: ${VISTAS.map(([v]) => v).join(', ')} o patrocinador.` })),
];
// Lo que avisan las reglas del equipo (avisosPropios_ en Fuentes.gs)
TARJETAS.push({
  vista: 'inicio', arriba: true, titulo: 'Algo necesita arreglo',
  pintar(d, r, w, h) {
    const x = [...problemasPropios(), ...(Almacen.extra.rotas || [])]; if (!x.length) return null;
    return h('ul', { class: 'lista' }, x.map(y => h('li', {}, marca('ambar', y.que), h('div', {}, y.por), y.donde === 'conexiones' ? boton('Ver conexiones', () => ir('conexiones'), 'chico') : null)));
  },
});
TARJETAS.push({
  vista: 'inicio', titulo: 'Avisos de tus reglas',
  pintar(d, r, w, h) {
    const x = M.lista(d.avisos).filter(a => a.estado === 'activo' && String(a.clave).startsWith('propio-')); if (!x.length) return null;
    return h('ul', { class: 'lista' }, x.map(a => h('li', {}, marca(a.sev === 'critica' ? 'rojo' : 'ambar', a.sev === 'critica' ? 'Urge' : 'Atención'), h('div', {}, a.titulo, M.vacio(a.semana) ? null : h('p', { class: 'tenue' }, `Aviso de la semana ${a.semana}`)))));
  },
});
const Pegado = { texto: '', tabla: null, plan: null, error: '', pisar: false };
const llanoIgual = (a, b) => a.toLowerCase().trim() === b;
const NOMBRE_TABLA = { entregas: 'entregas', riesgos: 'riesgos', mediciones: 'mediciones' };
function mirarPegado() {
  Pegado.tabla = Pegado.plan = null; Pegado.error = '';
  const filas = Nucleo.leerTabla(Pegado.texto), t = Nucleo.reconocerTabla(filas);
  if (!t) Pegado.error = filas.length < 2 ? 'Copia la tabla con sus títulos: hacen falta la primera fila y al menos un renglón.' : 'No se reconocen las columnas. Para entregas hace falta una columna Tarea o Entrega y otra más, como Responsable, Semana o Estado; para riesgos, una columna Riesgo; para mediciones, Indicador, Semana y Valor.';
  else { Pegado.tabla = t; Pegado.plan = Nucleo.importar(d, t, w, { pisar: Pegado.pisar }); }
}
async function guardarPegado() {
  const { ordenes } = Nucleo.importar(d, Pegado.tabla, w, { pisar: Pegado.pisar }), grupo = nuevoGrupo(), n = NOMBRE_TABLA[Pegado.tabla.tipo];
  await Almacen.lote(async () => { for (const o of ordenes) await Almacen.guardar(o.col, o.id, o.obj, { quien: S.nombre, accion: `Pegó una tabla de ${n}`, origen: 'archivo', grupo }); });
  Object.assign(Pegado, { texto: '', tabla: null, plan: null, pisar: false }); pintar();
}
TARJETAS.push({
  vista: 'datos', arriba: true, titulo: 'Pegar una tabla de Excel',
  pintar(d, r, w, h) {
    const p = Pegado.plan, area = h('textarea', { id: 'pegar-tabla', rows: 6, 'aria-label': 'Tabla copiada de Excel', placeholder: 'Selecciona la tabla en Excel con sus títulos, copia y pega aquí.', oninput: e => { Pegado.texto = e.target.value; } }); area.value = Pegado.texto;
    return h('div', {}, h('p', { class: 'tenue' }, 'Sirve para tu backlog, tu lista de riesgos o tus mediciones. Ves lo que va a entrar antes de guardar.'), area,
      h('div', { class: 'fila' }, boton('Revisar la tabla', () => { mirarPegado(); pintar(); }, p ? '' : 'fuerte'), p && p.ordenes.length ? boton(`Guardar ${M.plural(p.ordenes.length, 'registro', 'registros')}`, () => conNombre(() => intentar(guardarPegado, 'Guardado. En el historial lo puedes deshacer.')), 'fuerte') : null),
      Pegado.error ? h('p', { class: 'error', role: 'alert' }, Pegado.error) : null,
      p ? h('div', {}, h('p', {}, h('b', {}, `Son ${NOMBRE_TABLA[Pegado.tabla.tipo]}. `), `Entran ${p.ordenes.filter(o => o.nuevo).length} nuevos y se completan ${p.ordenes.filter(o => !o.nuevo).length} que ya estaban.`),
        h('p', { class: 'tenue' }, `Columnas que se usan: ${Pegado.tabla.columnas.map(([a, b]) => llanoIgual(a, b) ? a : `${a} (${b})`).join(', ')}.${Pegado.tabla.sinUsar.length ? ` No se usan: ${Pegado.tabla.sinUsar.join(', ')}.` : ''}`),
        p.cambios.length ? h('div', { class: 'nota' }, h('p', {}, h('b', {}, `La tabla contradice a la torre en ${M.plural(p.cambios.length, 'dato', 'datos')}. `), Pegado.pisar ? 'Vas a cambiar lo que ya estaba.' : 'Se queda lo de la torre.'),
          tabla([['Registro'], ['Dato'], ['En la torre'], ['En la tabla']], p.cambios.slice(0, 30).map(c => [c.nombre, c.campo, c.antes, h('b', {}, String(c.despues))]), 'Lo que la tabla contradice'),
          h('label', { class: 'opcion' }, h('input', { type: 'checkbox', checked: Pegado.pisar, onchange: e => { Pegado.pisar = e.target.checked; mirarPegado(); pintar(); } }), ' Usar lo que dice la tabla también en estos datos')) : null,
        p.dudas.length ? h('ul', { class: 'lista' }, p.dudas.map(x => h('li', {}, marca('ambar', 'Revisa'), h('div', {}, x)))) : null,
        tabla([['Clave'], ['Qué entra'], ['']], p.ordenes.slice(0, 40).map(o => [o.id, o.obj.hito || o.obj.riesgo || (o.col === 'avance' ? `Avance de ${d.hitos[o.obj.hito]?.hito || o.obj.hito}: ${o.obj.avance}%` : `${o.obj.indicador}, semana ${o.obj.semana}: ${o.obj.valor}`), o.nuevo ? 'Nuevo' : 'Actualiza']), 'Lo que va a entrar')) : null);
  },
});
