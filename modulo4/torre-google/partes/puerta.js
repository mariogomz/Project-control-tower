// La puerta: la página web, lo que la página puede pedir, lo que mandan otras herramientas y el menú de la hoja.
const clave_ = () => Utilities.getUuid().replace(/-/g, '').slice(0, 24);
const rolDe_ = k => k && k === prop_('CLAVE_EQUIPO') ? 'equipo' : k && k === prop_('CLAVE_PATROCINADOR') ? 'patrocinador' : '';
const pagina_ = html => HtmlService.createHtmlOutput(html).setTitle('Torre de control').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
const cartel_ = (titulo, texto) => pagina_(`<!DOCTYPE html><html lang="es"><head><base target="_top"><style>[hidden]{display:none!important}</style></head><body style="font:18px/1.5 system-ui,sans-serif;max-width:34em;margin:12vh auto;padding:0 1.5em;color:#1f1d2b"><h1 style="font-size:1.6em">${titulo}</h1><p>${texto}</p></body></html>`);

const sinEtiquetas_ = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Si a los doce segundos la página sigue en su primer renglón, su código no corrió: se dice qué hacer en vez de dejar esperando.
const SI_NO_ABRE_ = `setTimeout(function () { var c = document.querySelector('#vista .cargando'); if (c && /^Abriendo los datos/.test(c.textContent)) c.textContent = 'La página no terminó de abrir. En Apps Script, abre «Tarjetas», bórralo todo, cópialo otra vez desde la guía, pégalo, guarda y publica una versión nueva. Si sigue igual, haz lo mismo con «Pagina».'; }, 12000);`;
function doGet(e) {
  MEM = {};
  const p = (e && e.parameter) || {}, url = ScriptApp.getService().getUrl() || '';
  if (!prop_('CLAVE_EQUIPO')) return cartel_('Falta preparar la torre', 'Abre la hoja de Google y elige <b>Torre de control › Preparar la torre</b>. Después vuelve a abrir esta página.');
  if (/\/exec$/.test(url) && url !== prop_('URL')) ponerProp_('URL', url);
  const rol = rolDe_(p.k);
  if (!rol) return p.k ? cartel_('Este enlace ya no sirve', 'La clave que trae cambió o está incompleta. Pide el enlace nuevo a quien instaló la torre: está en la hoja de Google, en <b>Torre de control › Ver mis enlaces</b>.')
    : cartel_('<span id="t">Este navegador todavía no tiene tu enlace</span>', `<span id="no">Ábrela una vez con tu enlace del equipo y este navegador lo recordará; desde ahí los botones de los avisos ya entran. ¿No lo tienes? Pídelo a quien instaló la torre: está en la hoja de Google, en <b>Torre de control › 4. Ver mis enlaces</b>. Si ya lo habías abierto en otro teléfono, computadora o navegador, aquí hay que abrirlo otra vez.<br><small>Los avisos llegan sin la clave para que un correo reenviado no abra la torre a cualquiera.</small></span><a id="si" hidden target="_top" style="display:inline-block;padding:.7em 1.4em;border-radius:.5em;background:#4b3fbf;color:#fff;text-decoration:none">Abrir la torre</a><script>try { const k = localStorage.getItem('torre-enlace'), a = document.getElementById('si'); if (k) { a.href = ${JSON.stringify(prop_('URL') || url)} + '?k=' + encodeURIComponent(k) + ${JSON.stringify(/^[a-z]+$/.test(p.v || '') ? `&v=${p.v}` : '')}; a.hidden = false; document.getElementById('no').hidden = true; document.getElementById('t').textContent = 'Esta es la torre del equipo'; } } catch (e) {}</script>`);
  const inicio = JSON.stringify({ rol, k: p.k, vista: String(p.v || '').replace(/[^a-z]/g, ''), url: prop_('URL') }).replace(/</g, '\\u003c');
  const pag = leerArchivo_('Pagina'), malo = malPegado_('Pagina', pag);
  if (malo) return cartel_('Un archivo no quedó en su lugar', `${sinEtiquetas_(malo)} Después publica una versión nueva: <b>Implementar › Administrar implementaciones › lápiz › Versión nueva</b>.`);
  const html = pag.replace('/*INICIO*/null', () => inicio); let extras = leerArchivo_('Tarjetas') || '';
  // La página vigila este tramo: si algo de Tarjetas.html no se puede leer, lo dice con el renglón.
  // Con el texto de otro archivo ahí, la página se rompería: no se inserta y se dice.
  if (extras && !['', 'Tarjetas'].includes(queTrae_(extras))) extras = `<script>PROPIAS.fallas.push(${JSON.stringify({ dice: malPegado_('Tarjetas', extras), pegado: true })});</script>`;
  else if (extras) extras = `<script>PROPIAS.abre(new Error().stack);</script>${extras}<script>PROPIAS.cierra();</script>`;
  extras = `<script>${SI_NO_ABRE_}</script>${extras}`;
  return pagina_(html.replace('<!--EXTRAS-->', () => extras));
}
// Otras herramientas (Power Automate, un formulario, Zapier) entran por aquí con la clave de entrada.
function doPost(e) {
  MEM = {};
  const di = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const p = (e && e.parameter) || {};
    if (!p.k || p.k !== prop_('CLAVE_ENTRADA')) return di({ error: 'Falta la clave de entrada o no es la correcta.' });
    const cuerpo = (e.postData && e.postData.contents) || '';
    if (cuerpo.length > 400000) return di({ error: 'Es demasiado grande.' });
    const { k, ...resto } = p, x = Nucleo.leerEntrada(cuerpo, resto, misColumnas_());
    if (!x) return di({ error: 'No llegó ningún texto. Manda {"texto": "…"} o {"filas": […]}.' });
    let hecho;
    if ('tabla' in x) { if (x.tabla?.tipo !== 'entregas') return di({ error: 'No se reconoce la tabla: necesita una columna de tarea y otra de estado. Por ejemplo {"filas": [["Tarea", "Estado"], ["Piloto", "Hecho"]]}.' }); hecho = compararYProponer_('envio', x.de ? `la tabla de ${x.de}` : 'la tabla que llegó', x.tabla, { parcial: true, de: x.de }) || 'Sin cambios.'; }
    else hecho = llegaron_(guardarMensajes_([x.mensaje])) || 'Ese mensaje ya estaba.';
    salud_('entrada', true, hecho); guardarSalud_();
    return di({ ok: true, hecho });
  } catch (err) { salud_('entrada', false, err.message); guardarSalud_(); return di({ error: err.message }); }
}
function onEdit() { try { nuevaRevision_(); } catch (e) { /* sin permisos todavía */ } }

// ---------- lo que la página puede pedir
const DEL_EQUIPO = ['guardar', 'reemplazar', 'ia', 'conexiones', 'probar', 'leerAhora', 'enviarPeticion', 'leerMensaje', 'verPedido', 'olvidar', 'atender', 'resumen', 'contactos', 'guardarContactos'];
function api(entrada) {
  MEM = {};
  try {
    const p = JSON.parse(entrada), rol = rolDe_(p.k);
    if (!rol) return JSON.stringify({ error: 'Este enlace ya no sirve. Pide el nuevo a quien cuida la hoja.', tipo: 'enlace' });
    if (DEL_EQUIPO.includes(p.que) && rol !== 'equipo') return JSON.stringify({ error: 'Con este enlace solo se puede leer.' });
    if (!OPERACIONES_[p.que]) return JSON.stringify({ error: 'La torre no conoce esa petición.' });
    const r = OPERACIONES_[p.que](p, rol);
    guardarSalud_();
    return JSON.stringify({ ok: true, ...r });
  } catch (e) { console.warn(e && e.stack); try { guardarSalud_(); } catch (x) { /* nada */ } return JSON.stringify({ error: (e && e.message) || 'Algo falló.', ...(e && e.tipo && { tipo: e.tipo }), ...(e && e.limite && { codigo: 'rate_limited' }) }); }
}
// Lo que no está funcionando, en frases que alguien del equipo pueda atender
const NOMBRE_FUENTE = { ia: 'La IA', correo: 'El correo', avisos: 'Los avisos', teams: 'Teams', tabla: 'La hoja de trabajo', jira: 'Jira', slack: 'Slack', entrada: 'La puerta para otras herramientas', extras: 'Tus fuentes, en Fuentes.gs', reglas: 'Tus reglas de aviso, en Fuentes.gs', indicaciones: 'Tus indicaciones para la IA, en Fuentes.gs' };
function rotas_() {
  const s = propJson_('ESTADO', {});
  // si Teams falló al mandar un aviso, la falla ya se dice en «Los avisos»: no sale dos veces
  return [...Object.keys(s).filter(k => s[k].bien === false && encendida_(k) && !(k === 'teams' && s.avisos?.bien === false && /Teams no salió/.test(s.avisos.error))).map(k => ({ que: NOMBRE_FUENTE[k] || k.replace(/^propia: /, ''), por: s[k].error || 'No contesta.', donde: 'conexiones' })),
    ...(propJson_('ILEGIBLES', []) || []).map(x => ({ que: 'La hoja', por: x, donde: 'hoja' }))];
}
// Las celdas que no se entienden se apuntan al leer la hoja, para no abrirla en cada consulta
function apuntarIlegibles_() { const x = JSON.stringify(ilegibles_().slice(0, 12)); if (x !== (prop_('ILEGIBLES') || '[]')) ponerProp_('ILEGIBLES', x); }
function paraPagina_(rol) {
  const rev = prop_('REVISION'), d = datos_(); apuntarIlegibles_();
  const s = propJson_('ESTADO', {}), roto = rol === 'equipo' ? rotas_() : [];
  return { datos: rol === 'patrocinador' ? Nucleo.paraEnlacePatrocinador(d) : d, revision: rev, hayIA: rol === 'equipo' && !!prop_('LLAVE_IA'), hoy: hoy_(), rotas: roto, correo: alias_() };
}
// Borra de verdad lo que decía un mensaje: su texto, las propuestas que salieron de él y sus citas en registros e historial.
// Queda el renglón vacío, para que la torre no lo vuelva a leer del correo.
function olvidar_(id, quien, tambien) {
  return conCandado_(() => {
    const d = datos_({ fresca: true }), m = d.mensajes[id];
    if (!m) throw new Error('Ese mensaje ya no está en la torre.');
    const ps = Object.values(d.propuestas).filter(p => p.mensaje === id), citas = new Set(ps.map(p => p.cita).filter(Boolean)), NADA = 'Texto borrado', ops = [], quedan = [];
    const z = Nucleo.huellas(d, id);
    const suCita = Nucleo.citaDe(m), deEl = o => !!o?.cita_correo && !!suCita && o.cita_correo === suCita, suya = o => deEl(o) || (o?.rastro || []).some(y => deEl(y.antes));
    const sinSuya = o => !suya(o) ? o : { ...o, ...(deEl(o) && { cita_correo: NADA }), ...(o.rastro && { rastro: o.rastro.map(y => deEl(y.antes) ? { ...y, antes: { ...y.antes, cita_correo: NADA } } : y) }) };
    const limpia = o => sinSuya(o && citas.has(o.cita) ? { ...o, cita: NADA } : o);
    ops.push({ tipo: 'guardar', col: 'mensajes', id, obj: { id, cuando: m.cuando, canal: m.canal, semana: m.semana, peticion: m.peticion, estado: 'olvidado', asunto: 'Mensaje olvidado', texto: '', de: '', direccion: '', detalle: `${quien} borró lo que decía.`, propuestas: 0, intentos: m.intentos } });
    for (const p of ps) ops.push(p.estado === 'pendiente' ? { tipo: 'borrar', col: 'propuestas', id: p.id } : { tipo: 'guardar', col: 'propuestas', id: p.id, obj: { ...p, cita: NADA, motivo: '', pregunta: '', duda: '', datos: {}, fuente: 'Mensaje olvidado' } });
    for (const c of Nucleo.COLS) if (!['ficha', 'mensajes', 'propuestas', 'historial'].includes(c)) for (const x of Object.values(d[c] || {})) if (citas.has(x.cita)) { quedan.push(x.id); ops.push({ tipo: 'guardar', col: c, id: x.id, obj: { ...x, cita: NADA }, callado: true }); }
    for (const x of Object.values(d.decisiones)) if (suya(x)) { quedan.push(x.id); ops.push({ tipo: 'guardar', col: 'decisiones', id: x.id, obj: limpia(x), callado: true }); }
    for (const x of Object.values(d.historial)) if (citas.has(x.antes?.cita) || citas.has(x.despues?.cita) || suya(x.antes) || suya(x.despues)) ops.push({ tipo: 'guardar', col: 'historial', id: x.id, obj: { ...x, antes: limpia(x.antes), despues: limpia(x.despues) } });
    if (tambien) {   // también en lo ya aprobado y en su historial: se junta con lo de arriba, un solo guardado por registro
      const pon = (col, x, obj) => { const o = ops.find(q => q.col === col && q.id === x.id); if (o) o.obj = obj(o.obj); else if (JSON.stringify(obj(x)) !== JSON.stringify(x)) ops.push({ tipo: 'guardar', col, id: x.id, obj: obj(x), callado: true }); };
      for (const q of z.quedan) pon(q.col, d[q.col][q.id], o => Nucleo.sinHuellas(o, q.col, q.id, z, NADA));
      for (const x of Object.values(d.historial)) pon('historial', x, o => ({ ...o, antes: Nucleo.sinHuellas(o.antes, o.coleccion, o.objetivo, z, NADA), despues: Nucleo.sinHuellas(o.despues, o.coleccion, o.objetivo, z, NADA) }));
      for (const x of Object.values(d.avisos)) pon('avisos', x, o => Nucleo.sinHuellas(o, 'avisos', x.id, z, NADA));
    } else for (const q of z.quedan) if (!quedan.includes(q.id)) quedan.push(q.id);
    guardar_(ops);
    apuntar_([{ quien, accion: 'Olvidó un mensaje', origen: 'persona', coleccion: 'mensajes', objetivo: id, antes: null, despues: null }]);
    return `Olvidado.${tambien ? z.quedan.length ? ` También se quitaron sus palabras de ${z.quedan.map(q => q.id).join(', ')} y del historial. La semana, los números y los estados siguen igual.` : '' : quedan.length ? ` Lo que ya habían aprobado sigue en la torre: ${quedan.join(', ')}. Revísalo y bórralo aparte si hace falta.` : ''}${m.canal === 'correo' ? ' El correo original sigue en el buzón de la torre.' : ''} El historial de versiones de la hoja de Google todavía puede guardarlo.`;
  });
}
const OPERACIONES_ = {
  abrir: (p, rol) => paraPagina_(rol),
  cambios: (p, rol) => p.revision && p.revision === prop_('REVISION') ? { igual: true, rotas: rol === 'equipo' ? rotas_() : [] } : paraPagina_(rol),
  guardar(p) {
    const ops = Array.isArray(p.ops) ? p.ops : [];
    if (!ops.length || ops.length > 400) throw new Error('No hay nada que guardar, o son demasiados cambios juntos.');
    for (const o of ops) if (!Nucleo.COLS.includes(o.col) || ['historial', 'avisos', 'mensajes'].includes(o.col) || !['guardar', 'crear', 'borrar'].includes(o.tipo)) throw new Error(`No se puede guardar en «${o.col}».`);
    const r = guardar_(ops.map(o => ({ tipo: o.tipo, col: o.col, id: o.id, obj: o.obj, version: o.version, quien: String(o.quien || 'Alguien').slice(0, 60), accion: String(o.accion || '').slice(0, 300), origen: o.origen === 'ia' ? 'ia' : 'persona', grupo: o.grupo, callado: false })));
    return { ...r, revision: prop_('REVISION') };
  },
  reemplazar(p) { reemplazar_(p.datos || {}, { quien: String(p.quien || 'Alguien').slice(0, 60), accion: String(p.accion || 'Cambió el proyecto').slice(0, 200) }); MEM = {}; return paraPagina_('equipo'); },
  ia(p) { const t = String(p.prompt || ''); if (!t || t.length > 60000) throw new Error('Es demasiado texto para leerlo de una vez. Pega una parte.'); return { texto: ia_(Nucleo.conIndicaciones(t, indicaciones_()), { json: /JSON/.test(t) }) }; },
  conexiones: () => ({ estado: conexiones_() }),
  probar(p) { return { hecho: probar_(p.cual), estado: conexiones_() }; },
  leerAhora() {
    const hace = Date.now() - Number(prop_('ULTIMO_CICLO') || 0);
    if (hace < 15000) return { hecho: [`Acaba de leer. Vuelve a intentarlo en ${Math.ceil((15000 - hace) / 1000)} segundos.`], espera: Math.ceil((15000 - hace) / 1000), estado: conexiones_() };
    const r = correrCiclo_(); return { hecho: r.ocupado ? ['Ya está leyendo. Espera un momento.'] : r.hecho.length ? r.hecho : ['Leyó todo y no hay nada nuevo.'], cuenta: r.cuenta || '', ...(r.ocupado && { espera: 15 }), estado: conexiones_(), revision: '' };
  },
  leerMensaje(p) { const r = leerMensaje_(p.id, { forzar: true, quien: p.quien }); return { hecho: [r.propuestas && `Propuso ${r.propuestas === 1 ? 'un cambio' : `${r.propuestas} cambios`}.`, r.sueltas && 'Hay algo que no supo dónde poner: está en el mensaje.', r.omitidas && 'En el mensaje quedan renglones con los que no propuso nada: revísalos.'].filter(Boolean).join(' ') || 'No encontró nada que cambie la torre.' }; },
  // el pedido tal como sale hacia la IA, con el último mensaje que se puede enseñar o con uno de muestra
  verPedido() {
    const d = datos_(), m = Object.values(d.mensajes).filter(x => x.texto && ['nuevo', 'leido', 'sin_nada', 'error'].includes(x.estado) && !Nucleo.respuestaDirecta(d, x)).sort((a, b) => a.cuando < b.cuando ? 1 : -1)[0];
    const x = m || { texto: '(Aquí va el texto del mensaje. Todavía no ha llegado ninguno.)', canal: 'pegado' }, propias = indicaciones_();
    return { texto: pedidoDeMensaje_(d, x, m && m.semana !== undefined ? m.semana : Nucleo.semanaActual(d, hoy_())), de: m ? Nucleo.fuenteDe(m) : '', propias: Math.min(propias.trim().length, Nucleo.TOPE_INDICACIONES), sobran: Math.max(0, propias.trim().length - Nucleo.TOPE_INDICACIONES), modelos: String(prop_('MODELOS') || '').split(',').filter(Boolean) };
  },
  // «solo ver» dice qué registros aprobados guardan sus palabras, sin tocar nada
  olvidar: p => p.ver ? { quedan: Nucleo.huellas(datos_({ fresca: true }), String(p.id || '')).quedan } : { hecho: olvidar_(String(p.id || ''), String(p.quien || 'Alguien').slice(0, 60), p.tambien === true) },
  // alguien ya registró, o descartó, lo que la torre no supo dónde poner
  atender(p) { const m = datos_().mensajes[p.id]; if (!m) throw new Error('Ese mensaje ya no está en la torre.'); guardar_([{ tipo: 'guardar', col: 'mensajes', id: p.id, version: m._v || 0, obj: { ...m, sueltas: null, detalle: `${m.detalle || ''} ${String(p.quien || 'Alguien').slice(0, 60)} se hizo cargo de lo que la torre no supo dónde poner.`.trim().slice(0, 900) } }]); return { hecho: 'Listo.' }; },
  contactos: () => ({ contactos: contactos_() }),
  // Quién recibe qué, desde la página: antes solo se podía desde el menú de la hoja
  guardarContactos(p) {
    const equipo = correosBien_(p.equipo), quien = correosBien_(p.patrocinador), filas = [].concat(p.lista || []).map(x => [String(x.nombre || '').trim().slice(0, 80), String(x.correo || '').trim()]).filter(x => x[0] || x[1]);
    if (quien.length > 1) throw new Error('No se guardó nada: quien decide es una sola persona. Las demás van en la lista de abajo.');
    for (const [n, c] of filas) { if (!n) throw new Error(`No se guardó nada: falta el nombre de ${c}.`); if (c && correosBien_(c).length !== 1) throw new Error(`No se guardó nada: ${n} lleva un solo correo.`); }
    ponerProp_('AVISAR_A', equipo.join(', ')); ponerProp_('CORREO_PATROCINADOR', quien[0] || '');
    const l = libro_(), h = l.getSheetByName('contactos') || l.insertSheet('contactos');
    h.getRange(1, 1, 1, 2).setValues([['nombre', 'correo']]);
    const antes = Math.max(0, h.getLastRow() - 1), n = Math.max(antes, filas.length);
    if (n) h.getRange(2, 1, n, 2).setValues(Array.from({ length: n }, (_, i) => (filas[i] || ['', '']).map(t => /^[=+\-@']/.test(t) ? '\u200b' + t : t)));
    bitacora_('avisos', `${String(p.quien || 'Alguien').slice(0, 60)} cambió quién recibe los correos.`, 'bien');
    return { contactos: contactos_(), estado: conexiones_(), hecho: 'Guardado.' };
  },
  enviarPeticion(p) {
    const d = datos_(), x = d.peticiones[p.id]; if (!x) throw new Error('Esa petición ya no está.');
    const para = correoDe_(x.a_quien) || prop_('CORREO_PATROCINADOR');
    if (!para) throw new Error(`La torre no tiene el correo de ${x.a_quien || 'quien patrocina'}. Escríbelo en Conexiones › Quién recibe qué.`);
    if (x.estado !== 'abierta') throw new Error('Esa petición ya está contestada.');
    const { _v, ...limpia } = x;
    mandarCorreo_(para, Nucleo.correoPeticion(d, x, enlace_('CLAVE_PATROCINADOR')));
    guardar_([{ tipo: 'guardar', col: 'peticiones', id: p.id, version: _v || 0, quien: String(p.quien || 'Alguien').slice(0, 60), accion: 'Envió la petición por correo', obj: { ...limpia, enviada: ahora_() } }]);
    return { hecho: `Se envió a ${x.a_quien || 'quien patrocina'}. Su respuesta llegará a «Mensajes».` };
  },
  resumen(p) {
    const para = p.para === 'patrocinador' ? 'patrocinador' : 'equipo';
    if (p.enviar) return { hecho: enviarResumen_(para, p.texto) };
    const c = armarResumen_(para); ponerInterno_('resumen_' + para, c); return { asunto: c.asunto, texto: c.texto, conIA: c.conIA };
  },
};

// ---------- conexiones: qué está encendido, si funciona y cómo se prueba
function encendida_(k) {
  return k === 'correo' ? prop_('SIN_CORREO') !== 'si' : k === 'ia' ? !!prop_('LLAVE_IA') : k === 'jira' ? !!prop_('JIRA') : k === 'tabla' ? !!prop_('TABLA_URL') : k === 'slack' ? !!(prop_('SLACK_LLAVE') && prop_('SLACK_CANAL'))
    : k === 'teams' ? !!prop_('TEAMS_WEBHOOK') : k === 'avisos' ? !!(prop_('AVISAR_A') || prop_('TEAMS_WEBHOOK') || prop_('SLACK_WEBHOOK')) : true;
}
function conexiones_() {
  const s = MEM.salud || propJson_('ESTADO', {}), de = (id, nombre, para, falta) => ({ id, nombre, para, encendida: encendida_(id), falta, ...(s[id] || {}) });
  // La página corre la versión publicada y el reloj corre lo último guardado: una fuente nueva se ve aquí aunque falte publicar.
  const propias = [...new Set([...fuentesDeExtras_().map(f => f.nombre), ...Object.keys(s).filter(k => k.startsWith('propia: ')).map(k => k.slice(8))])].map(n => de(`propia: ${n}`, n, 'Fuente propia, en Fuentes.gs', ''));
  let relojes = []; try { relojes = ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction()); } catch (e) { /* sin permiso */ }
  const sueltas = Object.entries(interno_('memoria_tabla', {}) || {}).flatMap(([canal, m]) => (m.sueltas || []).map(x => ({ canal, ...(typeof x === 'string' ? { hito: x } : x) })));
  return {
    lista: [
      de('correo', 'Correo que llega', `Reenvía o manda copia a ${alias_()}`, 'Torre de control › Conectar › Apagar o encender la lectura del correo'),
      de('ia', 'IA que lee', 'Lee los mensajes y propone. Nunca guarda sola.', 'Torre de control › Llave de la IA'),
      de('avisos', 'Avisos que salen', [prop_('AVISAR_A') && 'correo', prop_('TEAMS_WEBHOOK') && 'Teams', prop_('SLACK_WEBHOOK') && 'Slack'].filter(Boolean).join(', ') || 'A nadie todavía', 'Torre de control › A quién avisar'),
      de('teams', 'Teams', 'Avisa en un canal de Teams', 'Torre de control › Conectar › Avisar en un canal de Teams'),
      { ...de('tabla', 'Hoja de trabajo', 'Compara las tareas de otra hoja de Google con tu plan', 'Torre de control › Conectar › Hoja de trabajo'), enlace: prop_('TABLA_URL') || '' },
      de('jira', 'Jira', 'Compara las tareas de Jira con tu plan', 'Torre de control › Conectar › Jira'),
      de('slack', 'Slack, lo que llega', 'Lee un canal de Slack', 'Torre de control › Conectar › Leer un canal de Slack'),
      de('entrada', 'Puerta para otras herramientas', 'Power Automate, formularios o cualquier app que sepa mandar datos', ''), ...propias],
    contactos: contactos_(), relojes: relojes.includes('ciclo'), ultimo: prop_('ULTIMO_CICLO') ? new Date(Number(prop_('ULTIMO_CICLO'))).toISOString() : '',
    correo: alias_(), entrada: prop_('URL') ? `${prop_('URL')}?k=${prop_('CLAVE_ENTRADA')}` : '', patrocinador: enlace_('CLAVE_PATROCINADOR'), bitacora: ultimasBitacora_(20), sueltas: sueltas.slice(0, 60),
  };
}
function probar_(cual) {
  const intenta = hacer => { try { const r = hacer(); salud_(cual, true, r); return r; } catch (e) { salud_(cual, false, e.message); throw e; } };
  if (cual === 'ia') return intenta(() => { const t = ia_('Responde solo con este JSON: {"ok":true}'); if (!/ok/.test(t)) throw new Error('La IA contestó algo inesperado.'); const [uno, ...otros] = prop_('MODELOS').split(','); return `La IA contestó. Modelo: ${uno}.${otros.length ? ` Si ese falla, usa ${otros.join(' o ')}.` : ''}`; });
  if (cual === 'correo') return intenta(() => { GmailApp.search('newer_than:1d', 0, 1); return `La torre puede leer el correo de ${cuenta_()}.`; });
  if (cual === 'avisos') return intenta(() => {
    const c = { asunto: '[Torre] Prueba de avisos', texto: 'Si lees esto, los avisos de la torre funcionan.', html: '<p>Si lees esto, los avisos de la torre funcionan.</p>' }, por = [], fallas = [];
    for (const [x, sale] of [['correo', () => prop_('AVISAR_A') && (mandarCorreo_(prop_('AVISAR_A'), c), true)], ...['teams', 'slack'].map(x => [x, () => publicar_(x, 'Prueba de avisos', [c.texto, SIN_CLAVE], puerta_('inicio'))])]) {
      try { if (sale()) { por.push(CANALES[x][0]); if (x === 'teams') salud_('teams', true, 'Prueba enviada a tu canal de Teams.', true); } } catch (e) { fallas.push(fallaCanal_(x, e)); if (x === 'teams') salud_('teams', false, e.message, true); }
    }
    if (fallas.length) throw new Error(`${por.length ? `Sí salió por ${por.join(' y ')}. ` : ''}${fallas.join(' ')}`);
    if (!por.length) throw new Error('Falta decir a quién avisar: en la hoja, Torre de control › A quién avisar.');
    return `Prueba enviada por ${por.join(', ')}.`;
  });
  if (cual === 'teams') return intenta(() => { if (!publicar_('teams', 'Prueba de avisos', ['Si lees esto, los avisos de la torre funcionan.', SIN_CLAVE], puerta_('inicio'))) throw new Error('Falta conectar Teams: en la hoja, Torre de control › Conectar › Avisar en un canal de Teams.'); return 'Prueba enviada a tu canal de Teams.'; });
  if (cual === 'jira') return intenta(() => { const t = leerJira_(); return `Jira contestó con ${Motor.plural(t.filas.length, 'tarea', 'tareas')}.`; });
  if (cual === 'tabla') return intenta(() => { const t = leerHojaTrabajo_(); if (!t || t.tipo !== 'entregas') throw new Error(Nucleo.SIN_ENCABEZADOS); return `La hoja de trabajo tiene ${Motor.plural(t.filas.length, 'tarea', 'tareas')}.`; });
  if (cual === 'slack') return intenta(() => { const r = viaje_(Nucleo.Conector.slack.pedir({ llave: prop_('SLACK_LLAVE'), canal: prop_('SLACK_CANAL') })); return `Slack contestó con ${Motor.plural(Nucleo.Conector.slack.leer(r.estado, r.cuerpo).length, 'mensaje', 'mensajes')}.`; });
  if (cual === 'entrada') return 'Se prueba desde la otra herramienta: manda un mensaje a la dirección de la puerta.';
  const f = fuentesDeExtras_().find(x => `propia: ${x.nombre}` === cual);
  if (f) return intenta(() => `${f.nombre} contestó con ${(f.leer() || []).length} mensajes.`);
  if (String(cual).startsWith('propia: ')) throw new Error('Esa fuente ya corre sola cada 5 minutos. Para probarla desde aquí, publica una versión nueva del código.');
  throw new Error('No hay una prueba para eso.');
}

// ---------- menú de la hoja
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Torre de control')
    .addItem('1. Preparar la torre', 'menuPreparar').addItem('2. Llave de la IA', 'menuLlave').addItem('3. A quién avisar', 'menuAvisar').addItem('4. Ver mis enlaces', 'menuEnlaces').addSeparator()
    .addSubMenu(ui.createMenu('Conectar').addItem('Hoja de trabajo (otra hoja de Google)', 'menuTabla').addItem('Jira', 'menuJira').addItem('Avisar en un canal de Teams', 'menuTeams').addItem('Avisar en un canal de Slack', 'menuSlackAvisa').addItem('Leer un canal de Slack', 'menuSlackLee').addItem('Apagar o encender la lectura de correo', 'menuCorreo'))
    .addItem('Leer ahora', 'menuLeer').addItem('Mandar el resumen de la semana', 'menuResumen').addItem('Pedir los datos que faltan', 'menuDatos').addSeparator()
    .addItem('Revisar todo', 'menuRevisar').addItem('Cambiar los enlaces', 'menuCambiarEnlaces').addToUi();
}
// getUi falla fuera de la hoja: por eso nadie puede usar estas funciones desde la página
function menu_(hacer) {
  const ui = SpreadsheetApp.getUi(); MEM = {};
  try { const r = hacer(ui); guardarSalud_(); if (r) ui.alert('Torre de control', r, ui.ButtonSet.OK); }
  catch (e) { try { guardarSalud_(); } catch (x) { /* nada */ } ui.alert('No se pudo', e.message, ui.ButtonSet.OK); }
}
function preguntar_(ui, titulo, texto) {
  const r = ui.prompt(titulo, texto, ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? r.getResponseText().trim() : null;
}
function preparar_() {
  const l = libro_();
  ponerProp_('HOJA_ID', l.getId()); ponerProp_('CUENTA', Session.getEffectiveUser().getEmail());
  for (const k of ['CLAVE_EQUIPO', 'CLAVE_PATROCINADOR', 'CLAVE_ENTRADA']) if (!prop_(k)) ponerProp_(k, clave_());
  if (!prop_('AVISAR_A')) ponerProp_('AVISAR_A', prop_('CUENTA'));
  if (!prop_('PROPUESTAS_AVISADAS')) ponerProp_('PROPUESTAS_AVISADAS', ahora_());
  let ini = l.getSheetByName('Inicio');
  if (!ini) {
    const vacia = l.getSheets().find(h => h.getLastRow() === 0);
    ini = vacia ? vacia.setName('Inicio') : l.insertSheet('Inicio', 0);
    ini.getRange(1, 1, 8, 1).setValues([['Torre de control'], ['Esta hoja guarda los datos de la torre. La página se abre con: Torre de control › Ver mis enlaces.'], ['Puedes corregir una celda aquí: la torre lo nota, lo apunta en el historial como «Alguien en la hoja» y marca que ese dato ya no sale de su fuente.'], ['No cambies los nombres de las pestañas ni la primera fila de cada una.'], ['No borres filas aquí: bórralas en la página, para que quede en el historial.'], ['«Olvidar este mensaje» borra su texto de la torre. El original sigue en el correo o en Slack, y el historial de versiones de esta hoja todavía puede guardarlo.'], ['En esta hoja hay datos del proyecto y correos de personas: compártela solo con quien la cuida.'], ['Si algo se estropea: Archivo › Historial de versiones.']]);
    ini.getRange(1, 1).setFontSize(18).setFontWeight('bold'); ini.setColumnWidth(1, 760);
  }
  for (const c of [...Nucleo.COLS, 'mensajes', 'avisos']) pestana_(c);
  if (!l.getSheetByName('contactos')) { const h = l.insertSheet('contactos', 1); h.getRange(1, 1, 1, 2).setValues([['nombre', 'correo']]).setFontWeight('bold'); }
  interna_();
  const mios = ['ciclo', 'resumenSemanal', 'pedirDatos'];
  ScriptApp.getProjectTriggers().filter(t => mios.includes(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('ciclo').timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger('resumenSemanal').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  ScriptApp.newTrigger('pedirDatos').timeBased().onWeekDay(ScriptApp.WeekDay.THURSDAY).atHour(9).create();
  nuevaRevision_();
}
function menuPreparar() { menu_(() => { revisarArchivos_(); preparar_(); return 'Lista. La torre ya revisa sola cada cinco minutos y los cuatro archivos están en su lugar.\n\nSigue: 2. Llave de la IA.'; }); }
function menuLlave() { menu_(ui => {
  const k = preguntar_(ui, 'Llave de la IA', 'Crea una llave en aistudio.google.com/apikey y pégala aquí. Queda guardada fuera de las celdas. Si dejas esto vacío, se borra la que hay.');
  if (k === null) return '';
  if (!k && (!prop_('LLAVE_IA') || ui.alert('Borrar la llave', 'Sin llave la torre deja de leer mensajes. ¿La borro?', ui.ButtonSet.YES_NO) !== ui.Button.YES)) return 'No cambió nada.';
  if (!k) { ponerProp_('LLAVE_IA', null); ponerProp_('MODELOS', null); return 'Se borró la llave. La torre sigue avisando, pero ya no lee mensajes.'; }
  const m = buscarModelos_(k); ponerProp_('LLAVE_IA', k); ponerProp_('MODELOS', m.join(','));
  const r = probar_('ia'); nuevaRevision_(); return r;
}); }
// Un correo incompleto se dice; no se descarta en silencio.
function contactos_() {
  const h = libro_().getSheetByName('contactos'), n = h ? h.getLastRow() - 1 : 0;
  return { equipo: prop_('AVISAR_A') || '', patrocinador: prop_('CORREO_PATROCINADOR') || '', lista: n > 0 ? h.getRange(2, 1, n, 2).getValues().map(x => ({ nombre: String(x[0]).replace(/^\u200b/, '').trim(), correo: String(x[1]).trim() })).filter(x => x.nombre || x.correo) : [] };
}
function correosBien_(texto) {
  const partes = String(texto || '').split(/[,;\s]+/).filter(Boolean), bien = correosDe_(texto), mal = partes.filter(x => !correosDe_(x).length);
  if (mal.length) throw new Error(`No se guardó nada: ${mal.map(x => `«${x}»`).join(', ')} no es un correo completo.`);
  return bien;
}
function menuAvisar() { menu_(ui => {
  const a = preguntar_(ui, 'A quién avisar', `Correos del equipo, separados por comas. Reciben avisos y el resumen del lunes.\nAhora: ${prop_('AVISAR_A') || 'nadie'}. Déjalo vacío para no cambiarlo.`); if (a === null) return '';
  if (a) ponerProp_('AVISAR_A', correosBien_(a).join(', '));
  const b = preguntar_(ui, 'Quién patrocina', `Correo de quien patrocina. Recibe las peticiones que tú decidas enviar.\nAhora: ${prop_('CORREO_PATROCINADOR') || 'nadie'}. Déjalo vacío para no cambiarlo.`);
  if (b) ponerProp_('CORREO_PATROCINADOR', correosBien_(b)[0]);
  return `Avisos: ${prop_('AVISAR_A')}\nPatrocinio: ${prop_('CORREO_PATROCINADOR') || 'nadie todavía'}\n\n${probar_('avisos')}`;
}); }
function menuEnlaces() { menu_(ui => {
  if (!prop_('CLAVE_EQUIPO')) throw new Error('Primero elige «1. Preparar la torre».');
  if (!prop_('URL')) {
    const u = preguntar_(ui, 'Falta la dirección de la página', 'Publica la página (Extensiones › Apps Script › Implementar) y pega aquí la dirección que termina en /exec.'); if (!u) return '';
    const m = u.match(/^https:\/\/script\.google\.com\/[^\s?#]*\/exec/); if (!m) throw new Error('Esa dirección no termina en /exec. Cópiala de Implementar › Administrar implementaciones.');
    ponerProp_('URL', m[0]);
  }
  const f = (t, d, u, sinAbrir) => `<p style="margin:0 0 4px"><b>${t}</b><br>${d}</p><div style="display:flex;gap:8px;margin:0 0 16px"><input readonly onclick="this.select()" aria-label="${t}" value="${u}" style="flex:1;min-width:0;padding:8px"><button type="button" onclick="copiar(this)" style="padding:8px 12px">Copiar</button>${sinAbrir ? '' : `<a href="${u}" target="_blank" style="padding:8px 0">Abrir</a>`}</div>`;
  const copia = `<script>function copiar(b) { var c = b.parentNode.querySelector('input'), listo = function (bien) { b.textContent = bien ? 'Copiado' : 'Cópialo a mano'; setTimeout(function () { b.textContent = 'Copiar'; }, 2500); }; c.focus(); c.select(); var bien = false; try { bien = document.execCommand('copy'); } catch (e) {} if (bien) return listo(true); if (navigator.clipboard) navigator.clipboard.writeText(c.value).then(function () { listo(true); }, function () { listo(false); }); else listo(false); }</script>`;
  ui.showModalDialog(HtmlService.createHtmlOutput(`<div style="font:14px/1.5 system-ui,sans-serif">${f('Equipo', 'Mándalo hoy a cada persona del equipo: lo abre una vez y los avisos ya le entran. Puede decidir y cambiar todo; no lo compartas fuera.', enlace_('CLAVE_EQUIPO'))}${f('Correo de la torre', 'Reenvía aquí un correo o ponlo en copia, y la torre lo lee.', alias_(), true)}${f('Quien patrocina', 'Solo lee.', enlace_('CLAVE_PATROCINADOR'))}${f('Otras herramientas', 'No se abre en el navegador: se pega en Power Automate u otra app para que mande datos aquí.', `${prop_('URL')}?k=${prop_('CLAVE_ENTRADA')}`, true)}</div>${copia}`).setWidth(620).setHeight(500), 'Tus enlaces');
  return '';
}); }
function menuCambiarEnlaces() { menu_(ui => {
  if (ui.alert('Cambiar los enlaces', 'Los enlaces de ahora dejan de servir y hay que repartir los nuevos. ¿Seguimos?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return '';
  for (const k of ['CLAVE_EQUIPO', 'CLAVE_PATROCINADOR', 'CLAVE_ENTRADA']) ponerProp_(k, clave_());
  bitacora_('enlaces', 'Cambiaron los enlaces de la torre. Los anteriores ya no abren.');
  return 'Listo. Los nuevos están en «4. Ver mis enlaces».';
}); }
function pideYprueba_(ui, propiedad, titulo, texto, cual, validar) {
  const v = preguntar_(ui, titulo, `${texto}\n${prop_(propiedad) ? `Ahora: ${prop_(propiedad).slice(0, 60)}…` : 'Ahora: sin conectar.'} Déjalo vacío para desconectarlo.`); if (v === null) return '';
  if (!v) { ponerProp_(propiedad, null); return 'Desconectado.'; }
  const queja = validar && validar(v); if (queja) throw new Error(queja);
  const antes = prop_(propiedad); ponerProp_(propiedad, v);
  try { return `${probar_(cual)}${/WEBHOOK/.test(propiedad) ? `\n\nLo que la torre avise ahí lo lee todo el canal. El botón no lleva la clave: solo entra quien ya abrió la torre con su enlace del equipo.` : ''}`; } catch (e) { ponerProp_(propiedad, antes); throw e; }
}
function menuTabla() { menu_(ui => pideYprueba_(ui, 'TABLA_URL', 'Hoja de trabajo', 'Pega la dirección de la hoja de Google donde el equipo lleva sus tareas. La primera fila debe tener una columna de tarea y otra de estado.', 'tabla', v => /^https:\/\/docs\.google\.com\/spreadsheets\//.test(v) ? '' : /sharepoint\.com|onedrive|1drv\.ms|office\.com/i.test(v) ? 'Esa hoja está en Microsoft y la torre no puede abrirla. Pega la tabla en Datos › «Pegar una tabla de Excel», o pide a Power Automate que la mande.' : 'Eso no es la dirección de una hoja de Google. Empieza con https://docs.google.com/spreadsheets/')); }
function menuTeams() { menu_(ui => pideYprueba_(ui, 'TEAMS_WEBHOOK', 'Avisar en Teams', 'En el canal: ··· › Flujos de trabajo › «Publicar en un canal cuando se reciba una solicitud de webhook». Pega aquí la dirección que te da.', 'avisos', v => /teams\.(microsoft|cloud\.microsoft|live)[^/]*\/(l|v2|_)/i.test(v) ? 'Ese es el enlace del canal, no el del aviso. Crea primero el flujo «Publicar en un canal cuando se reciba una solicitud de webhook» y copia la dirección que te da al final.' : /^https:\/\/[^\s]+$/.test(v) ? '' : 'Eso no es una dirección completa. Empieza con https://')); }
function menuSlackAvisa() { menu_(ui => pideYprueba_(ui, 'SLACK_WEBHOOK', 'Avisar en Slack', 'Pega la dirección del webhook entrante de tu app de Slack.', 'avisos', v => /^https:\/\/hooks\.slack\.com\/\S+$/.test(v) ? '' : 'Eso no es un webhook de Slack. Empieza con https://hooks.slack.com/')); }
function menuSlackLee() { menu_(ui => {
  const canal = preguntar_(ui, 'Leer un canal de Slack', 'Identificador del canal (empieza con C). Está al final de los detalles del canal. Déjalo vacío para desconectarlo.'); if (canal === null) return '';
  if (!canal) { ponerProp_('SLACK_CANAL', null); ponerProp_('SLACK_LLAVE', null); return 'Desconectado.'; }
  if (!/^[CG][A-Z0-9]{6,}$/.test(canal)) throw new Error('Eso no es el identificador del canal. No es su nombre (#proyecto): son letras y números que empiezan con C, por ejemplo C05ABCD1234.');
  const guardada = prop_('SLACK_LLAVE'), k = preguntar_(ui, 'Llave de Slack', `Llave de la app de Slack (empieza con xoxb-).${guardada ? ' Déjalo vacío para conservar la que hay.' : ''}`); if (k === null || !(k || guardada)) return '';
  if (k && !/^xox[bp]-/.test(k)) throw new Error('Eso no parece una llave de Slack: empieza con xoxb-.');
  const antes = prop_('SLACK_CANAL'); ponerProp_('SLACK_CANAL', canal); if (k) ponerProp_('SLACK_LLAVE', k);
  try { return probar_('slack'); } catch (e) { ponerProp_('SLACK_CANAL', antes); ponerProp_('SLACK_LLAVE', guardada || null); throw e; }
}); }
function menuJira() { menu_(ui => {
  const hay = propJson_('JIRA', null), ahora = x => hay && hay[x] ? ` Ahora: ${hay[x]}. Déjalo vacío para conservarlo.` : '';
  const paso = (n, x, texto, revisar) => { const v = preguntar_(ui, `Jira · ${n} de 4`, texto + (x === 'llave' ? (hay ? ' Déjalo vacío para conservar la que hay.' : '') : ahora(x))); if (v === null) return null; const y = revisar(v || (hay && hay[x]) || ''); if (!y) throw new Error(`Falta un dato en el paso ${n}. No se guardó nada.`); return y; };
  const exige = (bien, queja) => { if (!bien) throw new Error(`${queja} No se guardó nada.`); };
  const sitio = paso(1, 'sitio', `Sitio, por ejemplo: miequipo.atlassian.net.${hay ? ' Escribe «desconectar» para quitar la conexión.' : ''}`, v => { if (hay && /^desconectar$/i.test(v)) return 'desconectar'; const s = v.replace(/^https?:\/\//i, '').replace(/[/?#].*$/, '').toLowerCase(); exige(!v || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s), `«${v}» no es un sitio de Jira. Se ve así: miequipo.atlassian.net.`); return s; }); if (!sitio) return '';
  if (sitio === 'desconectar') { ponerProp_('JIRA', null); return 'Desconectado.'; }
  const correo = paso(2, 'correo', 'Correo con el que entras a Jira.', v => { exige(!v || correosDe_(v).length, `«${v}» no es un correo completo.`); return v; }); if (!correo) return '';
  const proyecto = paso(3, 'proyecto', 'Clave del proyecto: las letras antes del guion en cada tarea, por ejemplo ESL.', v => { const c = v.replace(/-\d+$/, '').toUpperCase(); exige(!v || /^[A-Z][A-Z0-9_]+$/.test(c), `«${v}» no es una clave de proyecto. Son las letras antes del guion: en ESL-12, es ESL.`); return c; }); if (!proyecto) return '';
  const llave = paso(4, 'llave', 'Llave de Jira. Se crea en id.atlassian.com › Seguridad › Tokens de API.', v => v); if (!llave) return '';
  const antes = prop_('JIRA'); ponerProp_('JIRA', JSON.stringify({ sitio, correo, llave, proyecto }));
  try { return probar_('jira'); } catch (e) { ponerProp_('JIRA', antes); throw e; }
}); }
function menuCorreo() { menu_(() => { const apagar = prop_('SIN_CORREO') !== 'si'; ponerProp_('SIN_CORREO', apagar ? 'si' : null); return apagar ? 'La torre ya no lee correo.' : `La torre vuelve a leer lo que llegue a ${alias_()}.`; }); }
function menuLeer() { menu_(() => { const r = correrCiclo_({ aunqueSeaNoche: true }); return r.ocupado ? 'Ya está leyendo. Espera un momento.' : [r.cuenta, ...r.hecho].join('\n'); }); }
function menuResumen() { menu_(() => enviarResumen_('equipo')); }
function menuDatos() { menu_(() => pedirDatos_() || 'Todavía no hay un proyecto en la torre.'); }
// Los cuatro archivos completos y cada uno en su lugar. Cada texto trae una seña al principio de un renglón que solo tiene él.
// Lo que hay dentro de los archivos de código no se puede leer desde aquí: de esos se comprueba que estén sus funciones.
const SENAS_ = { Codigo: /^[ \t]*\/\/ TORRE DE CONTROL en Google\./gm, Fuentes: /^[ \t]*\/\/ LO TUYO QUE CORRE SOLO\./gm, Pagina: /^[ \t]*const EJEMPLO = \{/gm, Tarjetas: /^[ \t]*\/\/ TUS TARJETAS\./gm };
const veces_ = (t, n) => (t.match(SENAS_[n]) || []).length;
const queTrae_ = t => Object.keys(SENAS_).find(n => veces_(t, n)) || '';
const leerArchivo_ = n => { try { return HtmlService.createHtmlOutputFromFile(n).getContent(); } catch (e) { return null; } };
const PARECIDOS_ = { Pagina: ['pagina', 'Página', 'página', 'PAGINA', 'Pagina.html'], Tarjetas: ['tarjetas', 'Tarjeta', 'tarjeta', 'TARJETAS', 'Tarjetas.html'] };
function malPegado_(n, t = leerArchivo_(n)) {
  const otraVez = `Abre «${n}», bórralo todo, pulsa «Copiar ${n}» en la guía, pégalo y guarda.`;
  if (t === null) {
    const otro = PARECIDOS_[n].find(x => leerArchivo_(x) !== null);
    return otro ? `El archivo «${otro}» se tiene que llamar «${n}», igual que aquí. Cámbialo en sus tres puntitos › Cambiar nombre.` : `Falta el archivo «${n}». Créalo con + › HTML, escribe el nombre sin .html y pega ahí su texto con «Copiar ${n}».`;
  }
  const trae = queTrae_(t);
  if (trae && trae !== n && !(n === 'Pagina' && veces_(t, n))) return `En «${n}» está pegado el texto de «${trae}». ${otraVez}`;
  if (veces_(t, n) > 1) return `En «${n}» el texto está pegado ${veces_(t, n)} veces. ${otraVez}`;
  if (n === 'Pagina' && t.trim().length < 1000) return `«Pagina» está vacío o casi vacío. ${otraVez}`;
  if (n === 'Pagina' && (!trae || !/<\/html>\s*$/i.test(t) || !/^\s*<!DOCTYPE html>/i.test(t))) return `«Pagina» está incompleto o tiene algo de más. ${otraVez}`;
  if (n === 'Tarjetas' && !t.includes('TARJETAS')) return `«Tarjetas» no tiene su texto. ${otraVez}`;
  if (n === 'Tarjetas' && !/<\/script>\s*$/i.test(t)) return `A «Tarjetas» le falta el final, el renglón </script>. ${otraVez} Si escribiste tarjetas tuyas, guárdalas antes en otro lado.`;
  return '';
}
function revisarArchivos_() {
  const mal = ['Pagina', 'Tarjetas'].map(n => malPegado_(n)).filter(Boolean);
  if (typeof fuentesPropias_ !== 'function') mal.push('«Fuentes» no está o no tiene su texto. Créalo con + › Secuencia de comandos, pulsa «Copiar Fuentes» en la guía, pégalo y guarda.');
  if (mal.length) throw new Error(mal.join('\n'));
  return 'Codigo, Pagina, Tarjetas y Fuentes, cada uno con su texto';
}
function revisarTodo_() {
  const r = [], pon = (que, hacer) => { try { r.push(`✓ ${que}${(x => x ? `: ${x}` : '')(hacer())}`); } catch (e) { r.push(`✗ ${que}: ${e.message}`); } };
  pon('Archivos', () => revisarArchivos_());
  pon('Reglas de la torre', () => { const malo = malPegado_('Pagina'); if (malo) throw new Error('no se pueden comprobar hasta arreglar «Pagina»'); const p = Motor.autoprueba(JSON.parse(HtmlService.createHtmlOutputFromFile('Pagina').getContent().match(/const EJEMPLO = (\{.*\});/)[1]).datos), mal = p.filter(x => !x.bien); if (mal.length) throw new Error(`${mal.length} de ${p.length} pruebas fallan: ${mal[0].que}`); return `${p.length} pruebas bien`; });
  pon('Hoja de datos', () => { datos_({ fresca: true }); apuntarIlegibles_(); const x = ilegibles_(); if (x.length) throw new Error(x.slice(0, 5).join('\n   ')); return ''; });
  pon('Reloj', () => { const t = ScriptApp.getProjectTriggers().map(x => x.getHandlerFunction()); if (!t.includes('ciclo')) throw new Error('apagado. Elige «1. Preparar la torre»'); return 'cada cinco minutos'; });
  pon('Página publicada', () => { if (!prop_('URL')) throw new Error('todavía no. Publícala y ábrela una vez'); return ''; });
  for (const [k, n] of [['ia', 'IA'], ['correo', 'Correo'], ['teams', 'Teams'], ['tabla', 'Hoja de trabajo'], ['jira', 'Jira'], ['slack', 'Leer Slack']]) if (encendida_(k)) pon(n, () => probar_(k)); else r.push(`· ${n}: sin conectar`);
  r.push(`· Avisos: ${prop_('AVISAR_A') || 'a nadie'}. Quedan ${MailApp.getRemainingDailyQuota()} correos por hoy`);
  r.push('· Acceso: la torre no puede comprobarlo sola. Abre el enlace del equipo en una ventana de incógnito o en otro teléfono: tiene que abrir sin pedir permiso. Si dice «Necesitas acceso», en Implementar › Administrar implementaciones pon «Quién tiene acceso: Cualquier usuario» y publica una versión nueva.');
  return r.join('\n');
}
function menuRevisar() { menu_(() => revisarTodo_()); }
