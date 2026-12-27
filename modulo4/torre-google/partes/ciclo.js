// Lo que la torre hace sola: leer lo que llega, proponer, avisar, pedir datos y resumir la semana.
const DE_DIA = [7, 21];                       // fuera de este horario no manda nada; lo guarda para la mañana
const POR_VUELTA = 5;                         // mensajes que lee la IA en cada vuelta
const IA_MAXIMO = 150000;                     // Google corta cada vuelta a los 6 minutos: la IA no puede gastarlos todos esperando
const ahora_ = () => new Date().toISOString();
const correosDe_ = t => [...new Set(String(t || '').split(/[,;\s]+/).map(x => x.trim()).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)))];
const cuenta_ = () => prop_('CUENTA') || Session.getEffectiveUser().getEmail();
const alias_ = () => cuenta_().replace('@', '+torre@');
// Los avisos del equipo llevan la dirección sin clave: un correo reenviado no regala la torre.
const puerta_ = v => prop_('URL') ? `${prop_('URL')}${v ? `?v=${v}` : ''}` : '';
const enlace_ = clave => prop_('URL') ? `${prop_('URL')}?k=${prop_(clave || 'CLAVE_EQUIPO')}` : '';

// ---------- salidas a internet
function viaje_(p) {
  const { 'Content-Type': tipo, ...cabeceras } = p.cabeceras || {};
  let r;
  try { r = UrlFetchApp.fetch(p.url, { method: p.metodo || 'get', headers: cabeceras, contentType: tipo || 'application/json', ...(p.cuerpo ? { payload: p.cuerpo } : {}), muteHttpExceptions: true, timeoutSeconds: p.espera || 30 }); }
  catch (e) {
    const m = String((e && e.message) || e), sitio = (String(p.url).match(/^https?:\/\/([^/?]+)/) || [])[1] || 'la dirección';
    if (/invalid (url|argument)|DNS|address unavailable/i.test(m)) throw new Error(`No existe ${sitio}. Revisa la dirección.`);
    if (/time[d]? ?out|deadline|tiempo/i.test(m)) throw new Error(`${sitio} tardó demasiado en contestar. La torre lo vuelve a intentar en la siguiente vuelta.`);
    if (/too many times|quota|limit exceeded/i.test(m)) throw new Error('Google ya no deja salir más a internet por hoy. Mañana sigue sola.');
    throw new Error(`No se pudo hablar con ${sitio}. Detalle: ${m.slice(0, 120)}`);
  }
  return { estado: r.getResponseCode(), cuerpo: r.getContentText() };
}
function buscarModelos_(llave) {
  const r = viaje_(Nucleo.pedirModelos(llave));
  if (r.estado !== 200) Nucleo.leerIA(r.estado, r.cuerpo);
  const m = Nucleo.elegirModelos(JSON.parse(r.cuerpo));
  if (!m.length) throw new Error('La llave funciona, pero no da acceso a ningún modelo que la torre sepa usar.');
  return m;
}
function ia_(texto, { json = true } = {}) {
  const llave = prop_('LLAVE_IA');
  if (!llave) throw Object.assign(new Error('Falta la llave de la IA. Guárdala en la hoja: Torre de control › Llave de la IA.'), { sinLlave: true });
  let modelos = prop_('MODELOS').split(',').filter(Boolean), ultimo = null;
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    if (!modelos.length) { modelos = buscarModelos_(llave); ponerProp_('MODELOS', modelos.join(',')); }
    for (const modelo of modelos) {
      if ((MEM.iaMs || 0) > IA_MAXIMO) throw Object.assign(new Error('La IA tarda demasiado ahora. La torre vuelve a intentar sola en la siguiente vuelta.'), { ia: true, reintentar: true, limite: true });
      const antes = Date.now();
      try {
        let r; try { r = viaje_({ ...Nucleo.pedirIA({ modelo, texto, llave, json }), espera: 40 }); }
        catch (e) { throw Object.assign(new Error('La IA no contestó a tiempo. La torre vuelve a intentar sola.'), { ia: true, reintentar: true, limite: true }); }
        const t = Nucleo.leerIA(r.estado, r.cuerpo); salud_('ia', true, `Contestó ${modelo}`, true);
        // el que contestó queda primero: así un modelo saturado no hace esperar en cada mensaje
        if (modelo !== modelos[0]) ponerProp_('MODELOS', [modelo, ...modelos.filter(x => x !== modelo)].join(','));
        return t;
      }
      catch (e) { ultimo = e; if (!e.ia || !e.reintentar) { salud_('ia', false, e.message); throw e; } }
      finally { MEM.iaMs = (MEM.iaMs || 0) + Date.now() - antes; }
    }
    if (!ultimo.modelo) break;
    modelos = [];                                  // el modelo desapareció: se vuelve a preguntar cuáles hay
  }
  salud_('ia', false, ultimo.message);
  throw ultimo;
}

// ---------- estado de cada conexión
function salud_(fuente, bien, detalle, callado) {
  const s = MEM.salud || (MEM.salud = propJson_('ESTADO', {})), a = s[fuente] || {}, d = String(detalle || '').slice(0, 220);
  s[fuente] = { bien, cuando: ahora_(), exito: bien ? ahora_() : a.exito || '', error: bien ? '' : d, detalle: bien ? d || a.detalle || '' : a.detalle || '' };
  if (!bien && !callado && (a.bien !== false || a.error !== d)) bitacora_(fuente, d, 'error');
  else if (bien && a.bien === false) bitacora_(fuente, 'Volvió a funcionar.');
  else if (bien && d && !callado) bitacora_(fuente, d);
}
const guardarSalud_ = () => { if (MEM.salud) ponerProp_('ESTADO', JSON.stringify(MEM.salud)); };

// ---------- guardar lo que llega
// a quién conoce la torre: la pestaña «contactos», quien patrocina, quien recibe avisos y la propia cuenta
function conocidos_() {
  const sale = [], mete = (nombre, correo) => { const c = String(correo || '').trim().toLowerCase(); if (c && !sale.some(x => x.correo === c && x.nombre)) sale.push({ nombre: String(nombre || '').trim(), correo: c }); };
  const h = libro_().getSheetByName('contactos');
  if (h && h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, 2).getValues().forEach(x => correosDe_(x[1]).forEach(c => mete(x[0], c)));
  correosDe_(prop_('CORREO_PATROCINADOR') || '').forEach(c => mete(datosDe_('ficha').sponsor, c));
  correosDe_(prop_('AVISAR_A') || '').forEach(c => mete('', c));
  if (sale.length) mete('', cuenta_());
  return sale;
}
const patrocina_ = direccion => !!direccion && correosDe_(prop_('CORREO_PATROCINADOR') || '').map(x => x.toLowerCase()).includes(direccion);
// ¿Escribió la persona a quien se le preguntó, otra conocida o una dirección que nadie registró?
const remite_ = (p, m) => { const suyo = correoDe_(p.a_quien); return (suyo ? [suyo.toLowerCase()] : correosDe_(prop_('CORREO_PATROCINADOR') || '').map(x => x.toLowerCase())).includes(m.direccion) ? 'pedida' : m.ojo ? 'desconocida' : 'otra'; };
// Un mensaje con datos de salud de alguien: qué se guarda en lugar de su texto. Se decide cuando llega, antes de escribirlo en la hoja. null si no trae.
function sinSalud_(d, m, nota = '') {
  if (!Motor.salud(`${m.asunto || ''}\n${m.de || ''}\n${m.texto}`, d)) return null;
  const r = Nucleo.esRespuesta(d, { ...m, patrocina: patrocina_(m.direccion) }), remite = r && r.peticion ? remite_(d.peticiones[r.peticion], m) : '';
  const aviso = `Parece traer datos de salud de una persona. La torre no guardó el texto ni lo mandó a la IA.${m.canal === 'correo' ? ' Ábrelo en el correo de la torre.' : ''}`;
  return { texto: '', asunto: 'Asunto oculto', ...(Motor.salud(m.de || '', d) && { de: '' }), ...(r ? { estado: 'respuesta', peticion: r.peticion, ...(remite && { remite }) } : { estado: 'detenido' }), detalle: `${nota}${r ? comoRespuesta_(r) + ' ' : ''}${aviso}` };
}
const comoRespuesta_ = r => r.peticion ? 'Contesta algo que le pediste. Regístralo en «¿Quién decide?».' : 'Es de quien patrocina. Léelo: la torre no supo a qué petición contesta.';
function guardarMensajes_(lista) {
  if (!lista.length) return 0;
  return conCandado_(() => {
    const vistos = new Set(interno_('vistos', [])), hay = tabla_('mensajes', { fresca: true }).filas, d = { ficha: datosDe_('ficha') };
    const nuevos = [], conocidos = conocidos_(); let todo;
    for (const m of lista) {
      const l = Nucleo.limpiarCorreo({ asunto: m.asunto, de: m.de, cuerpo: m.texto, conocidos });
      const texto = Nucleo.tapar(l.texto);
      if (!texto) continue;
      const cuando = isNaN(new Date(m.cuando)) || !m.cuando ? ahora_() : new Date(m.cuando).toISOString();
      const id = `${Motor.llano(m.canal).slice(0, 20)}-${m.externo || Nucleo.huella('mensajes', { texto, asunto: l.asunto, cuando: cuando.slice(0, 10) })}`.replace(/\s+/g, '').slice(0, 120);
      if (vistos.has(id) || hay[id] || nuevos.some(x => x.id === id)) continue;
      nuevos.push({ id, cuando, canal: m.canal, de: l.de, direccion: l.direccion, ojo: l.ojo, asunto: Nucleo.tapar(l.asunto), texto, semana: Nucleo.semanaDeFecha(d, hoy_(new Date(cuando)), hoy_()), estado: 'nuevo', propuestas: 0, intentos: 0, detalle: [m.nota, l.cortado ? 'Era muy largo: la torre leyó la primera parte.' : ''].filter(Boolean).join(' ') });
    }
    for (const m of nuevos) {
      if (!Motor.salud(`${m.asunto}\n${m.de}\n${m.texto}`, d)) continue;
      todo = todo || { ...d, ...Object.fromEntries(['indicadores', 'hitos', 'riesgos', 'peticiones'].map(c => [c, datosDe_(c)])) };      // con los nombres del proyecto se sabe si «hospital» es su tema
      const x = sinSalud_(todo, m, m.detalle ? m.detalle + ' ' : ''); if (!x) continue;
      Object.assign(m, x); if (x.estado === 'detenido') MEM.detuvo = (MEM.detuvo || 0) + 1;
    }
    if (!nuevos.length) return 0;
    guardar_(nuevos.map(obj => ({ tipo: 'crear', col: 'mensajes', id: obj.id, obj })));
    ponerInterno_('vistos', [...vistos, ...nuevos.map(m => m.id)].slice(-600));
    return nuevos.length;
  });
}
const datosDe_ = col => { const t = tabla_(col); return col === 'ficha' ? (t.filas.principal ? t.filas.principal.obj : {}) : Object.fromEntries(t.orden.filter(id => t.filas[id]).map(id => [id, t.filas[id].obj])); };
const detuvo_ = n => n ? `Detuvo ${n === 1 ? '1 mensaje' : `${n} mensajes`} con posibles datos de salud y no mandó ninguno a la IA.` : '';
function llegaron_(n) {
  const k = MEM.detuvo || 0; MEM.detuvo = 0;
  if (k) { MEM.cuenta = { leidos: 0, detenidos: 0, propuestas: 0, ...MEM.cuenta }; MEM.cuenta.detenidos += k; }
  return [n ? `${n === 1 ? 'Llegó 1 mensaje' : `Llegaron ${n} mensajes`}.` : '', detuvo_(k)].filter(Boolean).join(' ');
}

function recogerCorreo_() {
  const yo = cuenta_().toLowerCase(), alias = alias_(), vistos = interno_('hilos', {}), lista = [];
  const hilos = GmailApp.search(`(to:${alias} OR deliveredto:${alias} OR label:torre) newer_than:30d`, 0, 40);
  let cambio = false;
  for (const h of hilos) {
    const id = h.getId(), n = h.getMessageCount(), antes = vistos[id] || 0;
    if (n <= antes) continue;
    for (const m of h.getMessages().slice(antes)) {
      const de = m.getFrom(), asunto = m.getSubject() || '';
      if (m.isDraft()) continue;
      if (de.toLowerCase().includes(yo) && /^\s*\[Torre\]/.test(asunto)) continue;      // lo que mandó la propia torre
      const adj = m.getAttachments({ includeInlineImages: false }).length;
      lista.push({ canal: 'correo', externo: m.getId(), de, asunto, texto: m.getPlainBody(), cuando: m.getDate().toISOString(), nota: adj ? `Trae ${adj === 1 ? 'un archivo adjunto' : `${adj} archivos adjuntos`} que la torre no lee.` : '' });
    }
    vistos[id] = n; cambio = true;
  }
  const n = guardarMensajes_(lista);
  if (cambio) ponerInterno_('hilos', Object.fromEntries(Object.entries(vistos).slice(-300)));
  return llegaron_(n);
}
function recogerSlack_() {
  const r = viaje_(Nucleo.Conector.slack.pedir({ llave: prop_('SLACK_LLAVE'), canal: prop_('SLACK_CANAL'), desde: prop_('SLACK_DESDE') || String(Math.floor(Date.now() / 1000) - 86400) }));
  const m = Nucleo.Conector.slack.leer(r.estado, r.cuerpo), n = guardarMensajes_(m);
  if (m.length) ponerProp_('SLACK_DESDE', m[m.length - 1].externo);
  return llegaron_(n);
}
// Lo que escribe el equipo en Fuentes.gs. Un error ahí se dice en la torre y no detiene lo demás.
const llamarPropia_ = (cual, que, hacer) => {
  try { const x = hacer() || []; if (!Array.isArray(x)) throw new Error('debe devolver una lista entre corchetes: [ … ]'); if (((MEM.salud || propJson_('ESTADO', {}))[cual] || {}).bien === false) salud_(cual, true, 'Funciona otra vez.'); return x; }
  catch (e) { salud_(cual, false, `En Fuentes.gs, ${que} falló: ${e.message}`); return null; }
};
const fuentesDeExtras_ = () => typeof fuentesPropias_ === 'function' ? (llamarPropia_('extras', 'fuentesPropias_', fuentesPropias_) || []).filter(f => f && f.nombre && typeof f.leer === 'function') : [];
const avisosDeExtras_ = (d, w) => typeof avisosPropios_ === 'function' ? llamarPropia_('reglas', 'avisosPropios_', () => avisosPropios_(d, Motor.conHistoria(d, w), w)) : [];
// Lo que el equipo quiere que la IA sepa al leer. Si falla, el mensaje se lee igual, sin esas indicaciones.
function indicaciones_() {
  if (typeof instruccionesPropias_ !== 'function') return '';
  const t = llamarPropia_('indicaciones', 'instruccionesPropias_', () => { const x = instruccionesPropias_(); if (x && typeof x !== 'string') throw new Error('debe devolver un texto entre comillas'); return [x || '']; });
  return t ? t[0] : '';
}
const pedidoDeMensaje_ = (d, m, w) => Nucleo.conIndicaciones(Motor.instruccionIA(d, `${m.asunto ? `Asunto: ${m.asunto}\n` : ''}${m.texto}`, Nucleo.fuenteDe(m), w), indicaciones_());

// ---------- tablas de trabajo: Jira, otra hoja de Google o una tabla que manda Power Automate
function leerJira_() {
  const c = propJson_('JIRA', null), r = viaje_(Nucleo.Conector.jira.pedir(c));
  return Nucleo.Conector.jira.leer(r.estado, r.cuerpo);
}
// Lo que el equipo dijo de sus columnas en Datos. Si la ficha no se puede leer, se sigue con los nombres conocidos
function misColumnas_() { try { return tabla_('ficha').filas.principal?.obj.columnas; } catch (e) { return undefined; } }
function leerHojaTrabajo_() {
  let h; const url = prop_('TABLA_URL');
  try { const l = SpreadsheetApp.openByUrl(url), g = (url.match(/[#&?]gid=(\d+)/) || [])[1]; h = (g && l.getSheets().find(x => String(x.getSheetId()) === g)) || l.getSheets()[0]; }
  catch (e) { throw new Error('La torre no pudo abrir la hoja de trabajo. Revisa el enlace y que la cuenta de la torre tenga acceso.'); }
  return Nucleo.reconocerTabla(h.getDataRange().getDisplayValues(), misColumnas_());
}
function compararYProponer_(canal, nombre, tabla, { parcial = false, de = '' } = {}) {
  return conCandado_(() => {
    const d = datos_({ fresca: true }), w = Nucleo.semanaActual(d, hoy_()), todas = interno_('memoria_tabla', {}) || {};
    const r = Nucleo.compararTabla(d, tabla, todas[canal] ? { filas: todas[canal].filas } : null, w, { parcial });
    if (r.problema) throw new Error(r.problema);
    let hechas = 0;
    // lo que la tabla ya no sostiene se retira: la tarea volvió a lo que tiene la torre, regresó o se fue
    const clave = Nucleo.claveDePropuesta, sinDecidir = claves => Object.values(d.propuestas).filter(p => p.id && p.estado === 'pendiente' && String(p.mensaje || '').startsWith(`${canal}-`) && claves.has(clave(p)));
    const quitar = viejas => { viejas.forEach(p => { delete d.propuestas[p.id]; }); return viejas.map(p => ({ tipo: 'borrar', col: 'propuestas', id: p.id })); }, nuevasClaves = new Set(r.propuestas.map(x => clave(x.p))), retiradas = quitar(sinDecidir(new Set(r.retirar.filter(k => !nuevasClaves.has(k)))));
    if (retiradas.length) guardar_(retiradas);
    for (let i = 0; i < r.propuestas.length; i += 25) {
      const tanda = r.propuestas.slice(i, i + 25), cuando = ahora_(), base = `${canal}-${cuando.replace(/\D/g, '')}-`;
      let n = i; while (d.mensajes[base + n]) n++; // dos tablas pueden llegar en el mismo minuto
      const m = { id: base + n, cuando, canal, de, asunto: `Cambios en ${nombre}`, texto: Nucleo.tapar(tanda.map(x => x.texto).join('\n')).slice(0, Nucleo.TOPE_TEXTO), semana: w, estado: 'sin_nada', intentos: 1 };
      const { buenas, malas } = Nucleo.proponer(d, m, tanda.map(x => ({ ...x.p, cita: Nucleo.tapar(x.p.cita || '') })), w, cuando);
      if (!buenas.length && !malas.length) continue;
      // lo nuevo sobre la misma tarea reemplaza a lo que seguía sin decidir de la lectura anterior
      const viejas = quitar(sinDecidir(new Set(buenas.map(clave))));
      guardar_([...viejas, { tipo: 'crear', col: 'mensajes', id: m.id, obj: { ...m, propuestas: buenas.length, estado: buenas.length ? 'leido' : 'sin_nada', detalle: malas.map(x => `${x.tipo}: ${x.por}`).join(' ').slice(0, 600) } }, ...buenas.map(p => ({ tipo: 'crear', col: 'propuestas', obj: { ...p, quien: 'Torre' } }))]);
      d.mensajes[m.id] = m; buenas.forEach((p, k) => { d.propuestas[`_${i}_${k}`] = p; });
      hechas += buenas.length;
    }
    // una tabla parcial solo habla de lo que trae: las sueltas de antes siguen, menos las que ya entraron al plan
    const sueltas = [...new Set([...(parcial ? (todas[canal]?.sueltas || []).filter(x => !Object.values(d.hitos).some(h => Motor.llano(h.hito) === Motor.llano(x))) : []), ...(r.sueltas || [])])].slice(0, 60);
    if (JSON.stringify([r.memoria.filas, sueltas]) !== JSON.stringify([todas[canal]?.filas, todas[canal]?.sueltas])) { todas[canal] = { filas: r.memoria.filas, sueltas }; ponerInterno_('memoria_tabla', todas); }
    MEM.cuenta = { leidos: 0, detenidos: 0, propuestas: 0, ...MEM.cuenta }; MEM.cuenta.propuestas += hechas;
    const fuera = [...new Set(r.fuera || [])], cuales = fuera.length ? ` (${fuera.slice(0, 5).map(x => `«${x}»`).join(', ')}${fuera.length > 5 ? '…' : ''})` : '';
    return `Leyó ${Motor.plural(r.leidas, 'tarea', 'tareas')}: ${r.enPlan} ${r.enPlan === 1 ? 'está' : 'están'} en el plan${r.leidas > r.enPlan ? ` y ${r.leidas - r.enPlan} no${cuales}` : ''}.${hechas ? ` ${hechas === 1 ? 'Un cambio' : `${hechas} cambios`} por revisar.` : ''}${retiradas.length ? ` ${retiradas.length === 1 ? 'Se retiró una propuesta' : `Se retiraron ${retiradas.length} propuestas`} que la tabla ya no sostiene.` : ''}${tabla.faltan ? ' Solo se leyeron las 100 más recientes.' : ''}${r.avisos?.length ? ` ${r.avisos.slice(0, 4).join(' ')}` : ''}${tabla.sinUsar?.length ? ` No usa ${tabla.sinUsar.length === 1 ? 'la columna' : 'las columnas'} ${tabla.sinUsar.slice(0, 8).join(', ')}${tabla.sinUsar.length > 8 ? '…' : ''}.` : ''}`;
  });
}

// ---------- leer un mensaje y proponer
function leerMensaje_(id, { forzar = false, quien = '' } = {}) {
  const d = datos_(), m = d.mensajes[id]; let sinGuardar = false;
  if (!m) throw new Error('Ese mensaje ya no está en la torre.');
  const w = m.semana === undefined ? Nucleo.semanaActual(d, hoy_()) : m.semana, cierra = (mas, props = []) =>
    guardar_([{ tipo: 'guardar', col: 'mensajes', id, version: m._v || 0, obj: { ...m, ...(sinGuardar ? { texto: '' } : {}), ...mas } }, ...props.map(p => ({ tipo: 'crear', col: 'propuestas', obj: { ...p, quien: 'Torre' } }))]);
  const nota = (m.detalle && /^(Trae|Era muy)/.test(m.detalle) ? `${m.detalle.match(/^(Trae[^.]*\.|)\s*(Era muy[^.]*\.|)/)[0].trim()} ` : '') + (forzar && m.estado === 'detenido' ? `${quien || 'Alguien'} pidió leerlo aunque trae datos de salud. ` : '');
  if (!forzar) {
    // se revisa al llegar; aquí otra vez, por los que ya estaban guardados
    const oculto = sinSalud_(d, m, nota), r = Nucleo.esRespuesta(d, { ...m, patrocina: patrocina_(m.direccion) });
    if (oculto) { cierra(oculto); return { estado: oculto.estado, propuestas: 0 }; }
    const remite = r && r.peticion ? remite_(d.peticiones[r.peticion], m) : '';
    if (r) { cierra({ estado: 'respuesta', peticion: r.peticion, ...(remite && { remite }), detalle: `${nota}${comoRespuesta_(r)}`.trim() }); return { estado: 'respuesta', propuestas: 0 }; }
  } else if (!m.texto) {
    // se pidió leer uno detenido: se trae otra vez del correo, solo para esta lectura
    const c = m.canal === 'correo' && GmailApp.getMessageById(id.replace(/^correo-/, ''));
    if (!c) throw new Error('La torre no guardó el texto de ese mensaje. Quita los datos de la persona y pégalo arriba, en «Pega un mensaje».');
    conCandado_(() => apuntar_([{ quien: quien || 'Alguien', accion: 'Pidió leer un mensaje detenido por datos de salud', origen: 'persona', coleccion: 'mensajes', objetivo: id, antes: null, despues: null }]));
    m.texto = Nucleo.tapar(Nucleo.limpiarCorreo({ asunto: c.getSubject(), de: c.getFrom(), cuerpo: c.getPlainBody() }).texto); sinGuardar = true;
  }
  const directa = Nucleo.respuestaDirecta(d, m);
  let propuestas, texto = m.texto;
  if (directa) { propuestas = directa.propuestas; texto = directa.texto; }
  else {
    let t;
    try { t = ia_(pedidoDeMensaje_(d, m, w)); propuestas = Motor.leerRespuestaIA(t); }
    catch (e) {
      if (e.sinLlave || e.limite || e.llave) { if (m.detalle !== nota + e.message) cierra({ detalle: nota + e.message }); throw e; }     // no cuenta como intento: el mensaje no tiene la culpa
      const n = (m.intentos || 0) + 1;
      cierra({ intentos: n, estado: n >= 3 || (e.ia && !e.reintentar) ? 'error' : 'nuevo', detalle: nota + e.message }); throw Object.assign(e, { suave: true });
    }
    texto = `${m.asunto ? `Asunto: ${m.asunto}\n` : ''}${m.texto}`;
  }
  const { buenas, malas, nada, sueltas, omitidas, ordenes, vetos } = Nucleo.proponer(d, { ...m, texto }, propuestas, w, ahora_());
  // la queja de un cliente no se pierde aunque la IA no sepa qué hacer con ella o un permiso la frene
  if (!directa && !buenas.length && !sueltas.length && m.canal === 'correo' && (m.ojo || /^\s*(rv|fwd?|fw|reenv\w*|tr)\s*:/i.test(m.asunto || '') || !conocidos_().length)) {
    const queja = Nucleo.quejaDeFuera(texto); if (queja) sueltas.push({ que: sinGuardar ? 'Llegó una queja' : queja, cita: '', pide: 'Parece una queja de alguien fuera del equipo y la torre no supo registrarla. Léela tú.' });
  }
  const quedan = [...sueltas, ...(directa || sinGuardar ? [] : omitidas.filter(z => !sueltas.some(s => [s.que, s.cita].some(q => q && (Motor.llano(q).includes(Motor.llano(z)) || Motor.llano(z).includes(Motor.llano(q)))))).map(que => ({ que, cita: '', omitida: true })))];
  cierra({ estado: buenas.length ? 'leido' : 'sin_nada', propuestas: (m.propuestas || 0) + buenas.length, intentos: (m.intentos || 0) + 1, sueltas: quedan.length ? quedan : null,
    detalle: (nota + (ordenes ? 'Trae instrucciones para la torre; no se siguieron. ' : '') + vetos.map(v => `Descartado por tu permiso: «${v}». `).join('') + (vetos.length && !buenas.length ? '' : buenas.length || sueltas.length ? '' : `No encontró nada que cambie la torre. ${nada && !malas.length ? `Por qué: ${nada} ` : ''}`) + (malas.length ? `La torre descartó: ${malas.map(x => `${x.tipo} (${x.por})`).join(' ')}` : '')).trim().slice(0, 900) }, buenas);
  return { estado: buenas.length ? 'leido' : 'sin_nada', propuestas: buenas.length, sueltas: sueltas.length, omitidas: quedan.length - sueltas.length };
}
function leerPendientes_(ini) {
  const pend = Object.values(datosDe_('mensajes')).filter(m => m.estado === 'nuevo').sort((a, b) => a.cuando < b.cuando ? -1 : 1);
  let hechos = 0, props = 0, detenidos = 0;
  for (const m of pend.slice(0, POR_VUELTA)) {
    if (Date.now() - ini > 240000) break;
    try { const r = leerMensaje_(m.id); if (r.estado === 'detenido') detenidos++; else { props += r.propuestas; hechos++; } }
    catch (e) { if (e.sinLlave || e.limite || e.llave) throw e; if (!e.suave && e.tipo !== 'conflicto') throw e; }
  }
  const c = MEM.cuenta = { leidos: 0, detenidos: 0, propuestas: 0, ...MEM.cuenta }; c.leidos += hechos; c.detenidos += detenidos; c.propuestas += props;
  return [hechos && `Leyó ${hechos === 1 ? '1 mensaje' : `${hechos} mensajes`} y propuso ${props === 1 ? '1 cambio' : `${props} cambios`}.`, detuvo_(detenidos)].filter(Boolean).join(' ');
}

// ---------- avisar
function mandarCorreo_(para, c) {
  const a = correosDe_(para);
  if (!a.length) throw new Error('Falta decir a quién avisar: en la hoja, Torre de control › A quién avisar.');
  if (MailApp.getRemainingDailyQuota() < a.length) throw new Error('Google ya no deja mandar más correos hoy desde esta cuenta. Mañana sigue.');
  MailApp.sendEmail({ to: a.join(','), subject: c.asunto, body: c.texto, htmlBody: c.html, name: 'Torre de control', replyTo: alias_() });
  return a;
}
function publicar_(cual, titulo, renglones, enlace) {
  const url = prop_(cual === 'teams' ? 'TEAMS_WEBHOOK' : 'SLACK_WEBHOOK'); if (!url) return false;
  const r = viaje_({ url, metodo: 'post', cabeceras: { 'Content-Type': 'application/json' }, cuerpo: (cual === 'teams' ? Nucleo.paraTeams : Nucleo.paraSlack)(titulo, renglones, enlace) });
  if (r.estado >= 300) throw new Error(`${cual === 'teams' ? 'Teams' : 'Slack'} no aceptó el aviso (respuesta ${r.estado}). Revisa que el enlace del canal siga vivo.`);
  return true;
}
// Nombra el canal que falló y dónde se arregla: «no se pudo» sin decir cuál no ayuda a nadie.
const CANALES = { correo: ['correo', 'A quién avisar'], teams: ['Teams', 'Conectar › Avisar en un canal de Teams'], slack: ['Slack', 'Conectar › Avisar en un canal de Slack'] };
const fallaCanal_ = (canal, e) => `${CANALES[canal][0] === 'correo' ? 'El correo' : CANALES[canal][0]} no salió: ${String(e.message).replace(/\.?$/, '.')} Se arregla en la hoja: Torre de control › ${CANALES[canal][1]}.`;
const SIN_CLAVE = 'Para decidir, ábrela con tu enlace del equipo.';
function avisar_({ aunqueSeaNoche = false } = {}) {
  const canales = [prop_('AVISAR_A') && 'correo', prop_('TEAMS_WEBHOOK') && 'teams', prop_('SLACK_WEBHOOK') && 'slack'].filter(Boolean);
  const d = datos_();
  if (!d.ficha.proyecto) return '';
  if (!canales.length) throw new Error('Falta decir a quién avisar: en la hoja, Torre de control › A quién avisar.');
  // Lo que un canal quedó a deber: solo las claves, sin textos. Así, lo que ya se decidió, se cerró o se olvidó no sale tarde.
  const antes = propJson_('AVISOS_DEBIDOS', {}) || {}, deben = Object.fromEntries(Object.entries(antes).filter(([c]) => canales.includes(c)));
  const apunta = () => { if (JSON.stringify(deben) !== JSON.stringify(antes)) ponerProp_('AVISOS_DEBIDOS', Object.keys(deben).length ? JSON.stringify(deben) : null); };
  const h = hora_(); if (!aunqueSeaNoche && (h < DE_DIA[0] || h >= DE_DIA[1])) { const e = ((MEM.salud || propJson_('ESTADO', {})).avisos || {}).error; if (Object.keys(deben).length && e) throw new Error(e); return ''; }
  const w = Nucleo.semanaActual(d, hoy_()), { nuevos, cierran } = Nucleo.avisosPorEnviar(d, w, avisosDeExtras_(d, w)), desde = prop_('PROPUESTAS_AVISADAS'), corte = ahora_();
  const propuestas = Object.values(d.propuestas).filter(p => p.estado === 'pendiente' && p.quien === 'Torre' && String(p.cuando) > desde);
  const dichas = propJson_('RESPUESTAS_AVISADAS', []), comoRespuesta = m => ({ id: m.id, sev: 'critica', titulo: `${m.de || 'Alguien'} contestó${d.peticiones[m.peticion]?.pido ? `: «${Motor.limpio(d.peticiones[m.peticion].pido).slice(0, 90)}»` : ' una petición'}`, detalle: `${m.peticion && Nucleo.remiteDe(m) !== 'pedida' ? `Ojo: no escribió ${d.peticiones[m.peticion]?.a_quien || 'la persona a quien se le preguntó'}. ` : ''}${d.peticiones[m.peticion] && d.peticiones[m.peticion].estado !== 'abierta' ? 'La decisión ya estaba registrada. ' : ''}${Nucleo.otrasPeticiones(d, m).map(p => `Habla también de: «${Motor.limpio(p.pido).slice(0, 90)}»${p.estado === 'abierta' ? '' : ', que ya estaba registrada'}. `).join('')}${String(m.texto).slice(0, 200)}` });
  const contestaron = Object.values(d.mensajes).filter(m => m.estado === 'respuesta' && !dichas.includes(m.id)), conSueltas = Object.values(d.mensajes).filter(m => Nucleo.faltaAlgo(m) && !dichas.includes(`s-${m.id}`)), comoSueltas = l => l.flatMap(Nucleo.renglonesSueltos);
  const marcar = por => {
    const ops = [...nuevos.map(a => ({ tipo: 'guardar', col: 'avisos', id: a.clave, obj: { ...(d.avisos[a.clave] || {}), clave: a.clave, sev: a.sev, titulo: a.titulo, detalle: Motor.limpio(a.detalle || '').slice(0, 300), semana: w, cuando: corte, estado: 'activo', por: por.join(', ') } })),
      ...cierran.map(a => ({ tipo: 'guardar', col: 'avisos', id: a.id || a.clave, obj: { ...a, estado: 'resuelto', cuando: corte } }))];
    if (ops.length) guardar_(ops);
    if (propuestas.length) ponerProp_('PROPUESTAS_AVISADAS', propuestas.map(p => p.cuando).sort().at(-1));
    if (contestaron.length || conSueltas.length) ponerProp_('RESPUESTAS_AVISADAS', JSON.stringify([...dichas, ...contestaron.map(m => m.id), ...conSueltas.map(m => `s-${m.id}`)].slice(-150)));
  };
  // Cada canal recibe lo nuevo y lo que se le debía de vueltas anteriores
  const loteDe = canal => {
    const x = deben[canal] || {}, ids = (k, l) => (x[k] || []).filter(id => !l.some(o => (o.clave || o.id) === id)), cerrado = id => cierran.some(a => (a.id || a.clave) === id);
    const n = [...ids('avisos', nuevos).map(id => d.avisos[id]).filter(a => a?.estado === 'activo' && !cerrado(a.id || a.clave)), ...nuevos], p = [...ids('propuestas', propuestas).map(id => d.propuestas[id]).filter(p => p?.estado === 'pendiente'), ...propuestas];
    const r = [...ids('respuestas', contestaron).map(id => d.mensajes[id]).filter(m => m?.estado === 'respuesta'), ...contestaron], s = [...ids('sueltas', conSueltas).map(id => d.mensajes[id]).filter(Nucleo.faltaAlgo), ...conSueltas];
    return { n, p, r, s, hay: n.length + p.length + r.length + s.length };
  };
  const lotes = canales.map(canal => ({ canal, ...loteDe(canal) })), fallas = [], por = [], dicho = [];
  for (const { canal, hay, n, p, r, s } of lotes) {
    if (!hay) { delete deben[canal]; continue; }
    const respuestas = r.map(comoRespuesta), sueltas = comoSueltas(s), enlace = puerta_(p.length || s.length ? 'mensajes' : 'inicio'), c = Nucleo.correoCiclo(d, w, { nuevos: [...respuestas, ...n], propuestas: p, sueltas, enlace }), asunto = c.asunto.replace(/^\[Torre\]\s*/, '');
    try {
      // A un canal compartido nunca va la clave: el botón abre la torre a quien ya entró con su enlace del equipo
      if (canal === 'correo') mandarCorreo_(prop_('AVISAR_A'), c);
      else publicar_(canal, `${d.ficha.proyecto}: ${asunto}`, [...[...respuestas, ...n].map(Nucleo.renglonAviso).slice(0, 5), ...p.slice(0, 3).map(x => `Por revisar: ${Nucleo.renglonPropuesta(x, d)}`), ...(p.length > 3 ? [`Y ${p.length - 3} más por revisar en la torre.`] : []), ...sueltas.slice(0, 2).map(x => `No supo dónde ponerlo: ${x}`), ...(enlace ? [SIN_CLAVE] : [])], enlace);
      por.push(canal); dicho.push(asunto); delete deben[canal]; if (canal === 'teams') salud_('teams', true, 'Su último aviso salió.', true);
    } catch (e) { fallas.push({ canal, texto: fallaCanal_(canal, e), n, p, r, s }); if (canal === 'teams') salud_('teams', false, e.message, true); }
  }
  // Si nada salió y no es una deuda vieja, todo sigue como nuevo y se intenta otra vez; si salió por alguno, el que falló lo queda a deber.
  const haySolo = nuevos.length + propuestas.length + contestaron.length + conSueltas.length;
  if (por.length || !haySolo) {
    if (haySolo || cierran.length) marcar(por);
    for (const f of fallas) deben[f.canal] = { avisos: f.n.map(a => a.clave || a.id).slice(-30), propuestas: f.p.map(x => x.id).slice(-30), respuestas: f.r.map(m => m.id).slice(-15), sueltas: f.s.map(m => m.id).slice(-15) };
  }
  apunta();
  if (fallas.length) throw new Error(`${fallas.map(f => f.texto).join(' ')}${por.length ? ` Sí salió por ${por.map(c => CANALES[c][0]).join(' y ')}.` : ''}`);
  return dicho.length ? `Avisó: ${dicho[0]}` : '';
}

// A quien decidió por correo le llega lo que quedó registrado. Sale en la vuelta siguiente, así que hay unos minutos para deshacer un error.
function confirmar_({ aunqueSeaNoche = false } = {}) {
  const h = hora_(); if (!aunqueSeaNoche && (h < DE_DIA[0] || h >= DE_DIA[1])) return '';
  const d = datos_(), faltan = Object.values(d.peticiones).filter(p => p.enviada && p.estado === 'decidida' && (!p.confirmada || Nucleo.seCorrigio(d, p))), a = [], b = [];
  for (const p of faltan) {
    const para = correoDe_(p.a_quien) || prop_('CORREO_PATROCINADOR'); if (!para) continue;
    const { _v, ...limpia } = p, corrige = !!p.confirmada;
    mandarCorreo_(para, Nucleo[corrige ? 'correoCorreccion' : 'correoConfirmacion'](d, p, enlace_('CLAVE_PATROCINADOR')));
    guardar_([{ tipo: 'guardar', col: 'peticiones', id: p.id, version: _v || 0, quien: 'La torre', accion: corrige ? 'Avisó por correo que la decisión se corrigió' : 'Confirmó por correo la decisión', obj: { ...limpia, confirmada: ahora_(), confirmado: { ...Nucleo.loConfirmado(d, p), ...(corrige && { previas: [...(p.confirmado?.previas || []), p.confirmada] }) } } }]); (corrige ? b : a).push(p.a_quien || 'quien patrocina');
  }
  return [a.length && `Confirmó por correo lo que quedó registrado a ${a.join(', ')}.`, b.length && `Avisó por correo una corrección a ${b.join(', ')}.`].filter(Boolean).join(' ');
}

// ---------- la vuelta completa, cada cinco minutos
function correrCiclo_(opciones) {
  const ini = Date.now();
  const mia = conCandado_(() => { MEM.props = null; if (ini - Number(prop_('OCUPADO') || 0) < 330000) return false; ponerProp_('OCUPADO', ini); ponerProp_('ULTIMO_CICLO', ini); return true; });
  if (!mia) return { ocupado: true };
  const hecho = []; MEM.cuenta = null;
  const paso = (fuente, hacer) => {
    if (Date.now() - ini > 240000) return;
    try { const r = hacer(); salud_(fuente, true, r); if (r) hecho.push(r); }
    catch (e) { if (!(fuente === 'lectura' && (e.ia || e.sinLlave))) salud_(fuente, false, e.message); else if (e.sinLlave) salud_('ia', false, e.message); hecho.push(e.message); }
  };
  try {
    if (prop_('SIN_CORREO') !== 'si') paso('correo', recogerCorreo_);
    if (prop_('SLACK_LLAVE') && prop_('SLACK_CANAL')) paso('slack', recogerSlack_);
    const mias = fuentesDeExtras_(), s = MEM.salud || (MEM.salud = propJson_('ESTADO', {}));
    // Una fuente que ya no existe no se queda dando la alarma
    if ((s.extras || {}).bien !== false) for (const k of Object.keys(s)) if (k.startsWith('propia: ') && !mias.some(f => `propia: ${f.nombre}` === k)) delete s[k];
    for (const f of mias) paso(`propia: ${f.nombre}`, () => { const { bien, nota } = Nucleo.mensajesPropios(f.nombre, f.leer()); return [llegaron_(guardarMensajes_(bien)), nota].filter(Boolean).join(' '); });
    if (propJson_('JIRA', null)) paso('jira', () => compararYProponer_('jira', 'Jira', leerJira_()));
    if (prop_('TABLA_URL')) paso('tabla', () => compararYProponer_('tabla', 'la hoja de trabajo', leerHojaTrabajo_()));
    paso('lectura', () => leerPendientes_(ini));
    // Un solo resultado para las dos salidas: si no, la que sí salió tapaba la falla de la otra en cada vuelta
    paso('avisos', () => {
      const si = [], no = []; for (const f of [confirmar_, avisar_]) try { si.push(f(opciones || {})); } catch (e) { no.push(e.message); }
      const r = si.filter(Boolean).join(' '); if (no.length) { if (r) hecho.push(r); throw new Error(no.join(' ')); } return r;
    });
  } finally { guardarSalud_(); ponerProp_('OCUPADO', null); }
  const c = { leidos: 0, detenidos: 0, propuestas: 0, ...MEM.cuenta };
  return { hecho, cuenta: `Leí ${c.leidos === 1 ? '1 mensaje nuevo' : `${c.leidos} mensajes nuevos`}${c.propuestas ? ` y hay ${c.propuestas === 1 ? '1 propuesta' : `${c.propuestas} propuestas`} por revisar` : ''}.${c.detenidos ? ` Detuve ${c.detenidos} con posibles datos de salud.` : ''}` };
}
// Los relojes. La página no puede abusar de ellos: cada uno se niega si ya corrió hace poco.
function ciclo() { if (Date.now() - Number(prop_('ULTIMO_CICLO') || 0) < 60000) return; correrCiclo_(); }
function unaVezAlDia_(cual, dia, hacer) {
  const toca = conCandado_(() => { MEM.props = null; if (prop_(cual) === hoy_() || Utilities.formatDate(new Date(), zona_(), 'u') !== String(dia)) return false; ponerProp_(cual, hoy_()); return true; });
  if (!toca) return;
  try { salud_('avisos', true, hacer()); } catch (e) { salud_('avisos', false, e.message); }
  guardarSalud_();
}
function resumenSemanal() { unaVezAlDia_('DIA_RESUMEN', 1, () => enviarResumen_('equipo')); }
function pedirDatos() { unaVezAlDia_('DIA_DATOS', 4, pedirDatos_); }

function armarResumen_(para) {
  const d = datos_(); if (!d.ficha.proyecto) throw new Error('Todavía no hay un proyecto en la torre.');
  const ayer = new Date(Date.now() - 86400000), w = Nucleo.semanaDeFecha(d, hoy_(ayer), hoy_()), previo = interno_('correo_previo_' + para), h = para === 'patrocinador' ? Nucleo.hechosParaPatrocinio(d, w, previo) : Nucleo.hechosDeLaSemana(d, w, previo);
  let entrada = Nucleo.entradaFija(h), conIA = false;
  if (!h.sinNovedad) try { const t = Nucleo.revisarResumen(ia_(Nucleo.instruccionResumen(h), { json: false }), h); if (t) { entrada = t; conIA = true; } } catch (e) { /* sin IA sale igual, con los hechos */ }
  return { ...Nucleo.correoResumen(h, entrada, para === 'patrocinador' ? enlace_('CLAVE_PATROCINADOR') : puerta_()), semana: w, entrada, conIA, renglones: h.renglones };
}
// Si alguien lo leyó antes de mandarlo, sale justo lo que leyó.
function enviarResumen_(para, leido) {
  const v = leido && interno_('resumen_' + para), c = v && v.texto === leido ? v : armarResumen_(para), a = mandarCorreo_(para === 'patrocinador' ? prop_('CORREO_PATROCINADOR') : prop_('AVISAR_A'), c);
  // para que el siguiente diga qué hay de nuevo y no repita lo mismo
  if (c.renglones) ponerInterno_('correo_previo_' + para, { semana: c.semana, renglones: c.renglones });
  return `Mandó el resumen de la semana ${c.semana} a ${a.join(', ')}.`;
}
// contactos: pestaña opcional con nombre y correo. Sin ella todo va a quien recibe los avisos.
function correoDe_(nombre) {
  const h = libro_().getSheetByName('contactos'); if (!h || !nombre || h.getLastRow() < 2) return '';
  const n = Motor.llano(nombre), f = h.getRange(2, 1, h.getLastRow() - 1, 2).getValues().find(x => { const y = Motor.llano(String(x[0]).replace(/^\u200b/, '')); return y && (y === n || n.includes(y) || y.includes(n)); });
  return f ? correosDe_(f[1])[0] || '' : '';
}
function pedirDatos_() {
  const d = datos_(); if (!d.ficha.proyecto) return '';
  const w = Nucleo.semanaActual(d, hoy_()), faltan = Nucleo.datosQueFaltan(d, w), por = {};
  if (!faltan.length) return 'No falta ningún dato esta semana.';
  for (const i of faltan) { const c = correoDe_(i.dueno) || prop_('AVISAR_A'); (por[c] = por[c] || []).push(i); }
  let n = 0; const fallas = [];
  for (const [c, x] of Object.entries(por)) try { n += mandarCorreo_(c, Nucleo.correoDatos(x, w, puerta_('indicadores'))).length; } catch (e) { fallas.push(e.message); }
  if (fallas.length) throw new Error(fallas[0]);
  return `Pidió ${faltan.length === 1 ? 'un dato' : `${faltan.length} datos`} a ${n === 1 ? 'una persona' : `${n} personas`}.`;
}
