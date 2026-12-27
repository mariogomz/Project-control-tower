// ---------- Pantallas. Todo texto entra como texto, nunca como HTML.
const M = Motor, $ = s => document.querySelector(s);
// Lo que cambia según dónde vive la página. Quien la aloja puede llenar window.TORRE antes de este código.
const ENTORNO = { ia: 'Claude', chat: 'Claude', cuenta: 'Usa tu propia cuenta de Claude. La primera vez te pide permiso.', base: 'Base compartida', donde: 'Se guarda en la base compartida de esta página. Todo el equipo ve lo mismo.', rol: 'equipo', libres: ['datos', 'mensajes'], archivos: !window.claude, ruta: { leer: () => location.hash.slice(1), poner: v => { location.hash = v; } }, ...window.TORRE };
const IA = ENTORNO.ia, IA_ = IA[0].toUpperCase() + IA.slice(1);
// Tarjetas propias: TARJETAS.push({ vista: 'riesgos', titulo: 'Mi tarjeta', pintar: (d, r, w, h) => h('p', {}, 'Hola') })
const TARJETAS = [];
function h(tag, at, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'valor') e.value = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const x of hijos.flat(Infinity)) if (x !== null && x !== undefined && x !== false) e.append(x instanceof Node ? x : String(x));
  return e;
}
const svg = (tag, at, ...hijos) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); hijos.forEach(x => e.append(x)); return e; };
const boton = (texto, onclick, clase = '', at = {}) => h('button', { type: 'button', class: 'boton ' + clase, onclick, ...at }, texto);
const memoria = { leer: k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, poner: (k, v) => { try { localStorage.setItem(k, v); } catch { } },
  // el nombre se queda en su pestaña: dos personas en la misma computadora no se firman una a la otra
  nombre: v => { try { if (v) sessionStorage.setItem('torre-nombre', v); else v = sessionStorage.getItem('torre-nombre'); } catch { } if (v) memoria.poner('torre-nombre', v); return v || memoria.leer('torre-nombre'); } };

const VISTAS = [['inicio', 'Inicio'], ['indicadores', '¿Vamos bien?'], ['riesgos', '¿Qué viene?'], ['cambios', '¿Qué cambia?'], ['decidir', '¿Quién decide?'], ['mensajes', 'Mensajes'], ['datos', 'Datos']];
const PALABRA = { verde: 'En tolerancia', ambar: 'Atención', rojo: 'Fuera de tolerancia', sin_datos: 'Todavía no se puede saber', sin_dato: 'Todavía no se puede saber', sin_meta: 'Todavía no se puede saber', sin_limites: 'Todavía no se puede saber', no_aplica: 'Todavía no se puede saber' };
const S = { vista: 'inicio', semana: null, nombre: memoria.nombre(), texto: '', fuente: '', respuesta: '', aviso: null, pensando: false, bloque: '', prueba: null, sample: null };
let d, r, w;
// La semana que se está viendo se recuerda por el día de hoy: al recargar sigue ahí; otro día la torre abre en la semana que toca.
const claveSemana = 'torre-semana' + (location.protocol === 'file:' ? location.pathname : ''), hoyMismo = () => { const f = new Date(); return [f.getFullYear(), f.getMonth() + 1, f.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
// El proyecto también cuenta: si alguien lo reemplaza desde otra computadora, la semana elegida era del anterior.
const queProyecto = () => JSON.stringify([d?.ficha?.proyecto || '', d?.ficha?.inicio || '']);
// Corregirle el nombre o la fecha no lo vuelve otro proyecto: sigue siendo el mismo si arranca el mismo día y el nombre conserva una palabra suya, o si se llama igual.
const otroProyecto = antes => { try { const [[a, ia], [b, ib]] = [JSON.parse(antes), JSON.parse(queProyecto())], de = t => t.toLowerCase().match(/[\p{L}\d]{4,}/gu)?.filter(p => !/^(proyectos?|piloto|equipo|para|2\d{3})$/.test(p)) || []; return !(a && a === b || ia === ib && de(a).some(p => de(b).includes(p))); } catch { return true; } };
const recordarSemana = n => { S.semana = n; S.semanaDe = n === null ? null : queProyecto(); memoria.poner(claveSemana, n === null ? '' : JSON.stringify({ semana: n, dia: hoyMismo(), proyecto: S.semanaDe })); };
const ponSemana = n => { recordarSemana(Math.min(tope(), Math.max(0, n))); pintar(); };
try { const x = JSON.parse(memoria.leer(claveSemana) || 'null'); if (x?.dia === hoyMismo() && Number.isInteger(x.semana) && x.semana >= 0) { S.semana = x.semana; S.semanaDe = x.proyecto ?? null; } } catch { }

const marca = (color, texto) => h('span', { class: 'marca ' + color }, h('span', { class: 'forma', 'aria-hidden': 'true' }), texto ?? PALABRA[color]);
const moneda = v => M.vacio(v) ? 'sin dato' : `${M.formato(v, '$')}${d.ficha.moneda ? ' ' + d.ficha.moneda : ''}`;
const nombreDe = id => {
  if (id === 'dinero') return 'El dinero';
  if (id === 'techo') return 'El techo de gasto';
  if (/^sin-plan-/.test(id)) { const c = d.cambios?.[id.slice(9)]; return 'El plan por actualizar' + (c?.solicitud ? `: ${c.solicitud}` : ''); }
  const n = { R: ['riesgos', 'riesgo'], I: ['indicadores', 'nombre'], S: ['supuestos', 'supuesto'], H: ['hitos', 'hito'], C: ['cambios', 'solicitud'], D: ['decisiones', 'decision'], Q: ['peticiones', 'pido'], N: ['senales', 'texto'] }[String(id)[0]];
  return (n && d[n[0]]?.[id]?.[n[1]]) || id;
};
const renglones = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
const primera = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const sinPunto = t => String(t || '').trim().replace(/[.\s]+$/, '');
const refsTexto = refs => (refs || []).map(nombreDe).join(' · ');
const ir = v => ENTORNO.ruta.poner(v === 'plan' ? 'indicadores' : v);

function semanaInicial() {
  const f = d.ficha, con = Math.max(0, ...M.lista(d.mediciones).map(m => m.semana), ...M.lista(d.avance).map(m => m.semana), ...M.gastoReal(d).map(m => m.semana));
  if (f.ejemplo) return f.semana_vista ?? con;
  const hoy = semanaHoy();
  return Math.max(con, Math.min(Math.max(f.inicio ? 1 : 0, hoy || 0), f.semanas ? M.semanasEn(f) : hoy || 1));
}
const semanaHoy = () => d.ficha.inicio && !d.ficha.ejemplo ? M.semanaDe(d.ficha.inicio, M.diaDe()) : 0;
// Dos avisos distintos: el calendario ya va en esta semana y faltan datos, o se está viendo una semana que nadie ha capturado.
function avisoSemana() {
  const hoy = semanaHoy(), con = M.ultimaSemana(d); if (!con && !r.indicadores.length && !r.hitos.length || d.ficha.ejemplo || w < con) return null;
  const v = hoy && hoy <= tope() ? Math.max(hoy, w) : w, faltan = M.faltaCapturar(d, v); if (!faltan.length || v < con) return null;
  const cuales = faltan.length > 3 ? `${faltan.slice(0, 3).join(', ')} y ${faltan.length - 3} más` : faltan.join(', ').replace(/, ([^,]+)$/, ' y $1');
  return { texto: `${v === hoy ? `Hoy es la semana ${v}` : v === con ? `La semana ${v} está a medias` : `La semana ${v} aún no se captura`}: ${faltan.length === 1 ? 'falta 1 dato' : `faltan ${faltan.length} datos`}.`, detalle: `${primera(cuales)}.${con && con < v ? ` Lo que ves abajo es de la semana ${con}.` : ''}` };
}
const tope = () => Math.max(M.semanasEn(d.ficha, w), ...M.lista(d.mediciones).map(m => m.semana), 1);

// ---------- Respuestas cortas a las cuatro preguntas
const limite = (i, c) => i.hoy?.parcial ? [M.formato(i.hoy[c], i.unidad), h('small', {}, `Al final ${M.formato(i[c], i.unidad)}`)] : M.formato(i[c], i.unidad);
function respuestas(fuera) {
  const total = r.indicadores, de = c => total.filter(i => i.color === c), rojos = de('rojo'), ambar = de('ambar'), ciegos = total.filter(i => M.GRISES.includes(i.color)), porQue = i => `${i.nombre}: ${M.razonGris(i.color, i)}.`;
  const peor = rojos[0] || ambar[0], n = M.plural;
  const bien = { color: r.estado, titulo: '', detalle: '' };
  const criticos = r.alertas.filter(x => x.sev === 'critica').length, noHay = `No. Hay ${criticos > 1 ? `${criticos} asuntos críticos` : 'un asunto crítico'}.`;
  const primero = r.alertas.find(a => a.sev === 'critica') || r.alertas[0];
  if (!total.length && primero && ['rojo', 'ambar'].includes(r.estado)) { bien.titulo = r.estado === 'rojo' ? noHay : 'Con cuidado. Algo pide atención.'; bien.detalle = `${sinPunto(primero.titulo)}. El resultado todavía no se mide: falta un indicador.`; }
  else if (!total.length) { bien.titulo = 'Todavía no se puede saber.'; bien.detalle = fuera ? 'El equipo aún define cómo se va a medir.' : 'Agrega un indicador con su meta y sus límites.'; }
  else {
    bien.titulo = rojos.length ? `No. ${rojos.length} de ${n(total.length, 'indicador', 'indicadores')} en rojo.` : r.estado === 'rojo' ? noHay : ambar.length ? `Con cuidado. ${ambar.length} de ${n(total.length, "indicador", "indicadores")} en atención.` : ciegos.length === total.length ? 'Todavía no se puede saber.' : r.estado === 'ambar' ? 'Los indicadores sí, el resto pide atención.' : ciegos.length ? 'Sí, en lo que se puede saber.' : 'Sí. Todo está dentro de su tolerancia.';
    bien.detalle = peor ? `${peor.nombre}: ${M.formato(peor.valor, peor.unidad)}, meta ${M.formato((peor.hoy || peor).meta, peor.unidad)}${peor.hoy?.parcial ? ` a ${peor.semana_dato < w ? `la semana ${peor.semana_dato}` : 'esta semana'}, ${M.formato(peor.meta, peor.unidad)} al final` : ''}.` : ciegos.length ? ciegos.slice(0, 2).map(porQue).join(' ') + (ciegos.length > 2 ? ` Y ${ciegos.length - 2} más.` : '') : '';
  }
  const ya = r.riesgos.filter(x => x.estado === 'materializado'), avisan = r.alertas.filter(a => a.refs.some(k => /^[RS]/.test(k))), sen = r.riesgos.filter(x => x.estado === 'con_senales' || x.estado === 'abierto' && avisan.some(a => a.refs.includes(x.id))), altos = r.riesgos.filter(x => x.nivel === 'alto' && x.estado !== 'mitigado'), dudas = r.supuestos.filter(x => ['en_duda', 'roto'].includes(x.estado) || x.vencida);
  const rotos = r.supuestos.filter(x => x.estado === 'roto' && !atendido(x.id)), cual = ya[0] || sen[0] || (rotos.length ? null : altos[0]), viene = { color: ya.length || avisan.some(a => a.sev === 'critica') ? 'rojo' : sen.length || altos.length || dudas.length ? 'ambar' : r.riesgos.length ? 'verde' : 'sin_datos' };
  const falsos = rotos.length && n(rotos.length, 'supuesto resultó falso', 'supuestos resultaron falsos'), partes = [ya.length && `${n(ya.length, 'riesgo ya ocurrió', 'riesgos ya ocurrieron')}`, sen.length && `${n(sen.length, 'riesgo da señales', 'riesgos dan señales')}`].filter(Boolean);
  const deHoy = r.senales.filter(x => x.semana === w), nuevas = deHoy.length, buenas = nuevas > 0 && deHoy.every(x => x.sentido === 'a_favor'), llego = `Esta semana ${nuevas === 1 ? 'llegó 1 señal' : `llegaron ${nuevas} señales`} ${buenas ? 'a favor' : 'por revisar'}.`;
  viene.titulo = partes.length ? partes.join(' y ') + '.' : falsos ? falsos + '.' : altos.length ? `${n(altos.length, 'riesgo alto', 'riesgos altos')}` + (nuevas ? `. ${llego}` : ', sin señales nuevas.') : nuevas ? llego : dudas.length ? `${n(dudas.length, 'supuesto pide', 'supuestos piden')} revisión.` : r.riesgos.length ? r.riesgos.every(x => M.vacio(x.senal_temprana)) ? 'Los riesgos aún no tienen señal que vigilar.' : 'Nada da señales por ahora.' : 'Todavía no hay riesgos escritos.';
  viene.detalle = cual ? cual.riesgo + '.' + (falsos ? ` Además, ${falsos}.` : '') : rotos.length ? `Resultó falso: ${sinPunto(rotos[0].supuesto)}.` : dudas.length ? sinPunto(dudas[0].supuesto) + '.' : r.riesgos.length ? `${n(r.riesgos.length, 'riesgo', 'riesgos')} en vigilancia.` : fuera ? 'El equipo aún los está escribiendo.' : 'Escribe tres, cada uno con la señal que lo delata.';
  viene.detalle = viene.detalle.replace('..', '.');
  const ab = r.cambios.filter(c => c.abierto), sinActa = r.decisiones.filter(x => M.mueveTecho(d, x, w)), ya7 = r.cambios.filter(c => !c.abierto && c.semana_decision === w), ver = M.versionEn(d.ficha, w), cambia = { color: ab.length || sinActa.length ? 'ambar' : 'verde', titulo: ab.length ? `${n(ab.length, 'cambio espera', 'cambios esperan')} respuesta.` : sinActa.length ? 'Falta registrar el techo nuevo.' : 'Nada espera respuesta.', detalle: ab[0] ? sinPunto(ab[0].solicitud) + '.' + (ab[0].ojo ? ' Falta verificar quién lo pide.' : '') + (sinActa.length ? ' Falta registrar el techo nuevo que ya se decidió.' : '') : sinActa.length ? `Se decidió «${sinPunto(sinActa.at(-1).decision)}» y el acta sigue en la versión ${ver}.` : `${ya7.length ? `Esta semana se resolvió: ${sinPunto(ya7[0].solicitud)} (${ESTADOS[ya7[0].estado].toLowerCase()}). ` : ''}El acta va en la versión ${ver}.` };
  const { abiertas: pet, sueltos } = M.porDecidir(d, r), graves = r.alertas.filter(a => a.sev === 'critica'), decide = { color: 'verde', titulo: 'Nadie, por ahora.', detalle: total.length && !ciegos.length ? 'Todo sigue en tolerancia: no hay nada que escalar.' : 'Nada de lo que ya se mide se salió de su margen.' };
  if (r.estado === 'sin_datos') { decide.color = 'sin_datos'; decide.titulo = 'Todavía no se puede saber.'; decide.detalle = fuera ? 'Faltan los primeros datos.' : 'Primero hace falta un indicador con sus límites y un dato.'; }
  const faltan = sueltos.length ? `${n(sueltos.length, 'asunto crítico sigue', 'asuntos críticos siguen')} sin petición.` : '';
  if (pet.length) { decide.color = sueltos.length || pet.some(p => p.para_cuando < w) ? 'rojo' : 'ambar'; decide.titulo = [`${n(pet.length, 'petición espera', 'peticiones esperan')} respuesta.`, faltan].filter(Boolean).join(' '); decide.detalle = `${pet[0].a_quien}, semana ${pet[0].para_cuando}: ${pet[0].pido}`; }
  else if (sueltos.length) { decide.color = 'rojo'; decide.titulo = fuera ? `${n(sueltos.length, 'asunto crítico', 'asuntos críticos')} sin decisión todavía.` : faltan; decide.detalle = `${sinPunto(sueltos[0].titulo)}. ${fuera ? 'El equipo prepara qué pedirte.' : 'Prepara la petición o registra lo que ya se decidió.'}`; }
  else if (graves.length) { decide.color = 'ambar'; decide.titulo = 'Ya se decidió. Falta ver si sirve.'; decide.detalle = `${n(graves.length, 'asunto crítico tiene', 'asuntos críticos tienen')} decisión tomada.`; }
  else if (r.alertas.length) { decide.color = 'ambar'; decide.titulo = 'El equipo, dentro de su margen.'; decide.detalle = `${n(r.alertas.length, 'asunto', 'asuntos')} en atención que el equipo puede resolver.`; }
  const pelea = fuera ? [] : M.lista(d.peticiones).filter(p => (d.decisiones[p.decision]?.semana ?? 0) <= w && ENTORNO.tardias?.(p).length);
  if (pelea.length) { decide.color = 'rojo'; if (!pet.length && !sueltos.length) decide.titulo = `${n(pelea.length, 'decisión en disputa', 'decisiones en disputa')}.`; decide.detalle = `En disputa: «${sinPunto(d.decisiones[pelea[0].decision]?.decision || pelea[0].pido)}». Llegó otra respuesta después de registrarla.`; }
  return { indicadores: bien, riesgos: viene, cambios: cambia, decidir: decide };
}
const atendido = id => { const a = r.alertas.find(a => a.refs.includes(id)); return !a || !!a.decision || M.lista(d.peticiones).some(p => p.estado === 'abierta' && (p.refs || []).includes(id)); };
const llanoPunto = t => t.replace(/\.?$/, '.');
const cerradas = () => M.peticionesEn(d, w).filter(p => !p.abierta && +p.semana_cierre === w).map(p => ({ ...p, decision: d.decisiones[p.decision]?.decision || p.decision || p.pido, suya: d.decisiones[p.decision] }));
function resumen() {
  const q = respuestas(), pet = M.peticionesEn(d, w).filter(p => p.abierta), rev = M.revisionesEn(d, w).filter(x => x.toca), l = [];
  l.push(`${d.ficha.proyecto || 'Proyecto'} · Semana ${w} · ${PALABRA[r.estado]}`, '');
  for (const [v, t] of VISTAS.slice(1, 5)) l.push(`${t} ${q[v].titulo} ${q[v].detalle}`.trim());
  if (r.alertas.length) { l.push('', 'Por qué:'); r.alertas.slice(0, 3).forEach(a => l.push(`- ${a.titulo}. ${a.detalle}`)); }
  for (const x of rev) l.push('', `¿Sirvió «${x.decision}»? ${sirvio(x)}`);
  for (const p of pet) l.push('', `Decisión que pido a ${p.a_quien} para la semana ${p.para_cuando}: ${p.pido}`, 'Opciones:', ...M.opcionesDe(p.opciones).map(o => `${o.letra}. ${o.texto}`), `Recomiendo: ${p.recomendacion}`, ...(conDato(p) ? [conDato(p)] : []), ...(M.opcionesDe(p.opciones).length > 1 ? [`Contesta con una letra: ${letrasDe(p)}.`] : []));
  for (const p of cerradas()) l.push('', `Decisión tomada esta semana (${p.a_quien}): ${p.decision}`);
  const { frase } = M.paraPatrocinador(d, r); if (frase) l.push('', frase);
  return l.join('\n');
}
const letrasDe = p => M.opcionesDe(p.opciones).map(o => o.letra).join(', ').replace(/, (\S+)$/, ' o $1');
const conDato = p => { const x = M.datoDePeticion(d, p, w); return x ? `${p.dato ? 'Escrita con este dato' : 'Dato cuando se pidió'}: ${x.ind.nombre}, ${M.formato(x.valor, x.ind.unidad)} en la semana ${x.semana}.${x.cambio ? ` El número cambió: hoy ${M.formato(x.hoy, x.ind.unidad)}, semana ${x.semana_hoy}.` : ''}` : ''; };
const SIRVIO = { si: 'Sí sirvió', no: 'No sirvió', todavia_no: 'Todavía no se nota' };
const sirvio = x => (x.contestada ? `${SIRVIO[x.sirvio] || x.sirvio}${x.sirvio_nota ? `: ${sinPunto(x.sirvio_nota)}` : ''}. ` : '') + (!x.ind ? (x.contestada ? '' : 'No dice qué indicador debía moverse.') : x.movio === 'sin_dato' ? `Todavía no hay un dato nuevo de «${x.ind.nombre}».` : `«${x.ind.nombre}» pasó de ${M.formato(x.antes, x.ind.unidad)} a ${M.formato(x.ahora, x.ind.unidad)}: ${x.lejos ? `avanzó, pero quedó más lejos de lo que tocaba esa semana (${M.formato(x.tocaba.meta, x.ind.unidad)})` : { mejoro: 'mejoró', empeoro: 'empeoró', igual: 'sigue igual' }[x.movio]}.`);

// ---------- Cajón de formularios
let cajon = null;
function decir(texto, mal) { const a = $('#aviso'); a.textContent = texto; a.className = 'aviso ver' + (mal ? ' mal' : ''); clearTimeout(decir.t); decir.t = setTimeout(() => { a.className = 'aviso'; }, mal ? 9000 : 4000); }
function cerrar() { if (!cajon) return; const v = cajon.vuelve; cajon = null; $('#cajon').replaceChildren(); document.body.classList.remove('con-cajon'); $('#app').inert = false; if (v?.isConnected) v.focus(); }
function pedirCierre() { if (!cajon) return; if (!cajon.tocado || cajon.guardando) return cajon.guardando ? null : cerrar(); cajon.pie(h('p', {}, 'Tienes cambios sin guardar.'), boton('Descartar', cerrar, 'malo'), boton('Seguir editando', () => cajon.pieNormal(), 'fuerte')); }
function campo(c, v, alTocar) {
  const id = 'c-' + c.c, ayuda = c.ayuda && h('span', { class: 'ayuda', id: id + '-a' }, c.ayuda), base = { id, name: c.c, 'aria-describedby': id + '-e' + (c.ayuda ? ` ${id}-a` : ''), oninput: alTocar, onchange: alTocar };
  let e;
  if (c.tipo === 'largo') e = h('textarea', { ...base, rows: 3, valor: v ?? '' });
  else if (c.tipo === 'opcion' || c.tipo === 'uno') {
    const op = c.tipo === 'uno' ? M.lista(d[c.de]).map(x => [x.id, nombreDe(x.id)]) : Object.entries(c.op);
    e = h('select', base, h('option', { value: '' }, 'Elige…'), op.map(([k, t]) => h('option', { value: k, selected: String(v ?? '') === k }, t)));
  } else if (c.tipo === 'varios') {
    const g = c.de.map(col => [col, M.lista(d[col])]).concat((v || []).filter(k => /^(dinero|techo|sin-plan-.+)$/.test(k)).map(k => [/^sin/.test(k) ? 'plan' : 'dinero', [{ id: k }]])).filter(x => x[1].length), nom = { riesgos: 'Riesgos', supuestos: 'Supuestos', indicadores: 'Indicadores', hitos: 'Entregas', cambios: 'Cambios', dinero: 'Dinero', plan: 'Plan' }, largo = g.reduce((n, x) => n + x[1].length, 0) > 12;
    return h('fieldset', { class: 'campo', id }, h('legend', {}, c.t), ayuda, g.map(([col, xs]) => h(largo ? 'details' : 'div', { class: 'grupo', open: largo && xs.some(x => (v || []).includes(x.id)) || null }, largo ? h('summary', {}, `${nom[col]} (${xs.length})`) : h('b', {}, nom[col]), xs.map(x => h('label', { class: 'caja' }, h('input', { type: 'checkbox', name: c.c, value: x.id, checked: (v || []).includes(x.id), onchange: alTocar }), nombreDe(x.id))))), h('span', { class: 'error', id: id + '-e' }));
  } else e = h('input', { ...base, type: c.tipo === 'fecha' ? 'date' : 'text', inputmode: c.tipo === 'numero' ? 'decimal' : null, valor: v ?? '' });
  return h('div', { class: 'campo' }, h('label', { for: id }, c.t, !c.req && c.tipo !== 'opcion' ? h('span', { class: 'opcional' }, c.para ? ` · para ${c.para}` : ' · opcional') : null), ayuda, e, h('span', { class: 'entiende', id: id + '-n' }), h('span', { class: 'error', id: id + '-e' }));
}
// forma: clave de FORMAS · valores: lo que se muestra · alGuardar(datos, cambiados, version) devuelve promesa
function abrirForma(op) {
  $('#aviso').className = 'aviso';
  const F = FORMAS[op.forma], campos = F.campos.filter(c => !(op.sin || []).includes(c.c)).map(c => op.piden?.includes(c.c) ? { ...c, req: 1 } : c), inicial = {}, nuevo = !op.existe;
  for (const c of campos) inicial[c.c] = op.valores?.[c.c] ?? (nuevo ? c.pre : null) ?? null;
  const notaForma = op.nota && h('div', { class: 'nota' }), cuerpo = h('div', { class: 'cuerpo' }), pie = h('div', { class: 'pie' }), general = h('p', { class: 'error general', role: 'alert' });
  const actual = {}, leer = () => {
    const x = {}, err = {};
    for (const c of campos) {
      const es = [...cuerpo.querySelectorAll(`[name="${c.c}"]`)]; if (!es.length) continue;
      if (c.tipo === 'varios') x[c.c] = es.filter(e => e.checked).map(e => e.value);
      else if (c.tipo === 'numero' || c.num) {
        const t = es[0].value.trim(), pt = c.parte && M.parte(t), n = t === '' ? { valor: null } : pt ? { valor: null } : M.numero(t, c.dinero); x[c.c] = n.valor ?? null;
        if (pt) { const u = d.indicadores[x.indicador ?? op.valores?.indicador]?.unidad, es100 = !u || u === '%'; err[c.c] = es100 ? 'Confirma el porcentaje o escribe otro número.' : `Este indicador se mide en ${u}. Escribe un solo número.`; proponerParte(c, es[0], t, es100 ? pt : null); continue; }
        if (n.error) err[c.c] = n.error; else if (n.valor !== null && c.min !== undefined && n.valor < c.min) err[c.c] = `Debe ser ${c.min} o más.`; else if (n.valor !== null && c.max !== undefined && n.valor > c.max) err[c.c] = `Debe ser ${c.max} o menos.`;
        const nota = $(`#c-${c.c}-n`); if (nota) delete nota.dataset.de; if (nota && cajon?.escrito && x[c.c] === cajon.escrito.valor) nota.textContent = `Se guarda ${cajon.escrito.valor}%, escrito como «${cajon.escrito.escrito}»`; else if (nota) nota.textContent = n.valor !== null && !n.error && t !== '' && t !== String(n.valor) ? `Se entiende como ${n.valor.toLocaleString('es-MX', { maximumFractionDigits: 6 })}` : '';
      } else x[c.c] = es[0].value.trim() || null;
      const falta = c.tipo === 'varios' ? !x[c.c].length : M.vacio(x[c.c]);
      if (c.req && falta && !err[c.c]) err[c.c] = 'Falta este dato.';
    }
    return { x, err };
  };
  // «2 de 5» no se convierte en silencio: se propone 40% y la persona lo confirma.
  function proponerParte(c, e, t, pt) {
    const nota = $(`#c-${c.c}-n`); if (!nota || nota.dataset.de === t) return; nota.dataset.de = t;
    nota.replaceChildren(...(pt ? [`«${pt.escrito}» es ${pt.valor}%. ¿Lo guardamos así? `, boton(`Usar ${pt.valor}%`, () => { cajon.escrito = pt; e.value = pt.valor; tocar(); e.focus(); }, 'chico')] : []));
  }
  const mostrar = err => campos.forEach(c => { const e = $(`#c-${c.c}-e`); if (e) e.textContent = err[c.c] || ''; const i = $(`#c-${c.c}`); if (i) err[c.c] ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); });
  const condicional = () => { const { x } = leer(); campos.forEach(c => { if (c.si) $(`#c-${c.c}`).closest('.campo').hidden = !c.si(x); }); };
  const tocar = () => { cajon.tocado = true; const { err } = leer(); condicional(); alDia(); campos.forEach(c => { const e = $(`#c-${c.c}-e`); if (e?.textContent && !err[c.c]) e.textContent = ''; }); if (cajon.reemplazo) { cajon.reemplazo = null; general.textContent = ''; pieNormal(); } };
  let version = op.version;
  // Lo que falta para poder guardar se dice antes de apretar el botón.
  function alDia() {
    const { x } = leer(); if (notaForma) notaForma.replaceChildren(...[typeof op.nota === 'function' ? op.nota(x) : op.nota].flat(Infinity).filter(Boolean));
    if (!op.falta) return; const fs = op.falta(x), l = $('#falta'), b = pie.querySelector('.fuerte'); if (!l || !b) return;
    b.disabled = fs.length > 0; l.textContent = fs.length ? `Para ${(op.boton || 'guardar').toLowerCase()} falta: ${fs.join(', ')}.` : 'Está completo.';
  }
  const guardar = async modo => {
    if (!modo && op.falta?.(leer().x).length) return;
    const sinNombre = $('#p-nombre'); if (sinNombre) { const n = sinNombre.value.trim(); if (!n) { $('#p-nombre-e').textContent = 'Escribe tu nombre para saber quién hizo el cambio.'; sinNombre.focus(); return; } S.nombre = n; memoria.nombre(n); }
    let { x, err } = leer(); campos.forEach(c => { if (c.si && !c.si(x)) { delete err[c.c]; x[c.c] = null; } });
    if (!Object.keys(err).length && op.revisar) err = op.revisar(x, modo) || {};
    if (!Object.keys(err).length && F.ajustar) x = F.ajustar(x);
    if (!Object.keys(err).length && F.revisar) err = F.revisar(x) || {};
    mostrar(err);
    if (Object.keys(err).length) { const p = campos.find(c => err[c.c]); ($(`#c-${p.c}`).matches('fieldset') ? $(`#c-${p.c} input`) : $(`#c-${p.c}`))?.focus(); general.textContent = ''; return; }
    const cambiados = Object.fromEntries(Object.entries(x).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(inicial[k])));
    const choca = !cajon.reemplazo && op.choca?.(x);
    if (choca) { cajon.reemplazo = true; general.textContent = choca; pieNormal('Reemplazar'); return; }
    general.textContent = ''; cajon.guardando = true; pie.querySelectorAll('button').forEach(b => { b.disabled = true; }); const bt = modo ? null : pie.querySelector('.fuerte'); if (bt) bt.textContent = 'Guardando…';
    const mio = cajon;
    try { const dice = await op.alGuardar(x, cambiados, version, modo); if (cajon === mio) { cajon.guardando = false; cerrar(); } decir(dice || 'Guardado.'); }
    catch (e) {
      if (cajon !== mio) return decir(e.message, true);
      cajon.guardando = false; general.textContent = e.message;
      if (e instanceof Almacen.Conflicto && op.fresco) {
        const f = op.fresco(); version = f?._v || 0;
        campos.forEach(c => { if (JSON.stringify(f?.[c.c] ?? null) !== JSON.stringify(inicial[c.c])) $(`#c-${c.c}-e`).textContent = `Otra persona puso: ${Array.isArray(f?.[c.c]) ? refsTexto(f[c.c]) : f?.[c.c] ?? 'vacío'}`; });
        general.textContent = `${e.message} ${f ? 'Abajo de cada campo ves lo que puso. Si guardas ahora, queda lo tuyo.' : 'Cierra y vuelve a crearlo si hace falta.'}`;
      }
      pieNormal(); general.scrollIntoView({ block: 'nearest' });
    }
  };
  function pieNormal(t) {
    pie.replaceChildren(...[op.falta && h('p', { id: 'falta', class: 'falta-lista', role: 'status' }), boton(t || op.boton || 'Guardar', () => guardar(), 'fuerte'), ...(op.otros || []).map(([texto, modo]) => boton(texto, () => guardar(modo))), boton('Cancelar', pedirCierre, op.otros ? 'texto' : '')].filter(Boolean));
    if (op.borrar) pie.append(boton('Borrar', () => pie.replaceChildren(h('p', {}, op.borrarNota || '¿Borrar este registro? Puedes recuperarlo desde el historial.'), boton('Sí, borrar', async () => { try { await op.borrar(version); cerrar(); decir('Borrado. Lo puedes recuperar en Datos, en el historial.'); } catch (e) { general.textContent = e.message; pieNormal(); } }, 'malo'), boton('No', () => pieNormal())), 'malo suave'));
    alDia();
  }
  cajon = { vuelve: document.activeElement, tocado: false, pie: (...x) => pie.replaceChildren(...x), pieNormal };
  const f = h('form', { class: 'panel-cajon', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'cajon-t', novalidate: true, onsubmit: e => { e.preventDefault(); guardar(); } },
    h('header', {}, h('h2', { id: 'cajon-t', tabindex: '-1' }, op.titulo || F.nombre), boton('Cerrar', pedirCierre, 'texto')), cuerpo, pie);
  cuerpo.append(...[notaForma, general, ...campos.map(c => campo(c, inicial[c.c], tocar)), !S.nombre && op.forma !== 'nombre' && h('div', { class: 'campo' }, h('label', { for: 'p-nombre' }, 'Tu nombre'), h('span', { class: 'ayuda' }, 'Se anota en el historial tal como lo escribas: nadie lo comprueba. Solo lo pedimos una vez.'), h('input', { id: 'p-nombre', autocomplete: 'name' }), h('span', { class: 'error', id: 'p-nombre-e' }))].filter(Boolean));
  $('#cajon').replaceChildren(h('div', { class: 'velo', onclick: pedirCierre }), f); document.body.classList.add('con-cajon'); $('#app').inert = true; pieNormal(); condicional(); alDia();
  (cuerpo.querySelector('input:not([type=checkbox]),textarea,select') || $('#cajon-t')).focus();
}
FORMAS.nombre = { nombre: '¿Quién eres?', campos: [{ c: 'quien', t: 'Tu nombre', req: 1, ayuda: 'Se anota junto a cada cambio que hagas, tal como lo escribas: nadie lo comprueba' }] };
const conNombre = hacer => S.nombre ? hacer() : abrirForma({ forma: 'nombre', boton: 'Continuar', alGuardar: async x => { S.nombre = x.quien; memoria.nombre(x.quien); await hacer(); return 'Listo.'; } });
const intentar = async (hacer, dice) => { try { await hacer(); if (dice) decir(dice); } catch (e) { decir(e.message, true); } };

// ---------- Crear y editar cualquier registro
const SINGULAR = { indicadores: 'el indicador', riesgos: 'el riesgo', supuestos: 'el supuesto', hitos: 'la entrega', cambios: 'el cambio', decisiones: 'la decisión', senales: 'la señal', permisos: 'el permiso', peticiones: 'la petición', mediciones: 'el dato', avance: 'el avance', gasto: 'el gasto', ficha: 'la ficha' };
const AGREGAR = { cambios: 'Registrar solicitud', senales: 'Anotar señal', decisiones: 'Registrar decisión' }; // la ventana se llama como el botón que la abre
const EXTRA = { riesgos: () => ({ estado: 'abierto', historia: [] }), supuestos: () => ({ estado: 'sin_probar', historia: [] }), cambios: () => ({ estado: 'solicitado' }), peticiones: x => ({ semana: w, estado: 'abierta', ...(datoHoy(x.refs) && { dato: datoHoy(x.refs) }) }) };
// un cambio no trae indicador: se anota como contexto el peor de hoy, sin ligarlo, para que contestar no apague su alerta
const datoHoy = refs => { const id = (refs || []).find(k => d.indicadores[k]) || (refs || []).some(k => d.cambios[k]) && (r.indicadores.find(i => i.color === 'rojo') || r.indicadores.find(i => i.color === 'ambar'))?.id, m = id && M.ultimoDato(d, id, w); return m ? { indicador: id, valor: m.valor, semana: m.semana } : null; };
// Toda decisión nueva dice con qué número y en qué semana se sabrá si sirvió.
const pideRevision = () => M.lista(d.indicadores).length ? ['indicador', 'revisar'] : [], revisarFecha = x => !M.vacio(x.revisar) && x.revisar <= (x.semana ?? w) ? { revisar: `Pon una semana después de la ${x.semana ?? w}, cuando ya se note el resultado.` } : null;
function editar(col, id, op = {}) {
  const x = id && (col === 'ficha' ? d.ficha : d[col][id]), v = Almacen.version(col, id);
  abrirForma({ forma: col, existe: !!x, valores: x || op.valores, version: v, titulo: x ? 'Editar ' + SINGULAR[col].replace(/^(el|la) /, '') : op.titulo || AGREGAR[col] || 'Agregar ' + SINGULAR[col].replace(/^(el|la) /, ''), nota: op.nota,
    ...(col === 'decisiones' && !x && { piden: pideRevision(), revisar: revisarFecha }),
    fresco: () => col === 'ficha' ? d.ficha : d[col][id],
    borrar: x && col !== 'ficha' ? ver => Almacen.borrar(col, id, { quien: S.nombre || 'Sin nombre', accion: `Borró ${SINGULAR[col]}`, version: ver }) : null,
    alGuardar: async (datos, cambiados, ver) => {
      const antes = col === 'ficha' ? d.ficha : d[col][id], despues = { ...antes, ...cambiados, ...(op.cita && Object.keys(cambiados).length && { cita_correo: op.cita }) }, suyas = x && col === 'decisiones' ? M.lista(d.peticiones).filter(p => p.decision === id) : [];
      // corregir una decisión corrige también la letra que quedó en la petición, y lo que ya se atendió
      if (suyas.length) return Almacen.lote(async () => {
        const grupo = nuevoGrupo(); await Almacen.guardar(col, id, M.conRastro(antes, despues, S.nombre), { quien: S.nombre, accion: 'Corrigió la decisión', version: ver, grupo });
        for (const p of suyas) { const respuesta = letraDeOpcion(p, despues.decision, antes.decision === despues.decision ? p.respuesta : null), vistas = op.vistas ? [...new Set([...(p.vistas || []), ...op.vistas])] : p.vistas; if ((respuesta || null) !== (p.respuesta || null) || vistas !== p.vistas) await Almacen.guardar('peticiones', p.id, { ...d.peticiones[p.id], respuesta, ...(vistas && { vistas }) }, { quien: S.nombre, accion: 'Corrigió la petición', grupo }); }
      });
      if (x || col === 'ficha') await Almacen.guardar(col, id, col === 'indicadores' ? M.anotarLimites(antes, despues, { semana: w, quien: S.nombre }) : col === 'decisiones' ? M.conRastro(antes, despues, S.nombre) : despues, { quien: S.nombre, accion: `Editó ${SINGULAR[col]}`, version: ver });
      else await Almacen.lote(async () => { const nuevo = { ...EXTRA[col]?.(datos), ...op.extra, ...datos }, n = await Almacen.crear(col, col === 'decisiones' ? M.conRastro(null, nuevo, S.nombre) : nuevo, { quien: S.nombre, accion: `Agregó ${SINGULAR[col]}`, grupo: op.grupo }); await op.despues?.(n, datos); });
    } });
}
// Un pago se suma a lo último que se llevaba gastado; la cuenta se enseña antes de guardar.
function cuentaPago(x, signo = 1) {
  const antes = M.gastadoHasta(d, x.semana)?.gastado ?? null, pago = M.vacio(x.pago) ? null : x.pago, total = pago === null ? x.gastado ?? null : M.sumar(antes, signo * pago), z = v => M.formato(v, '$');
  const luego = M.lista(d.gasto).filter(g => g.semana > x.semana && !M.vacio(g.gastado)).map(g => g.semana).sort((a, b) => a - b);
  return { antes, total, baja: total !== null && antes !== null && total < antes ? `Con esto lo gastado hasta la semana ${x.semana} baja de ${z(antes)} a ${z(total)}. ¿Es correcto?` : '',
    dice: M.vacio(x.semana) ? '' : (pago === null ? `Hasta la semana ${x.semana} llevas ${antes === null ? 'cero gastado' : z(antes) + ' gastados'}.` : `Lo gastado queda en: ${z(antes || 0)} ${signo < 0 ? '−' : '+'} ${z(pago)} = ${z(total)}.`) + (luego.length ? (luego.length > 1 ? ` Las semanas ${luego.join(', ')} ya tienen su propio total y no cambian.` : ` La semana ${luego[0]} ya tiene su propio total y no cambia.`) : '') };
}
// Registros de una semana: el identificador es semana + cosa, así que hay uno por semana.
function registrar(col, valores = {}) {
  const idDe = x => col === 'gasto' ? String(x.semana) : `${x.semana}-${x[col === 'avance' ? 'hito' : 'indicador']}`;
  const previo = col === 'avance' ? r.hitos.find(x => x.id === valores.hito) : col === 'gasto' ? d.gasto[w] : d.mediciones[`${w}-${valores.indicador}`];
  const ini = col === 'avance' && previo ? { estado: previo.estado, avance: previo.avance, semana_pronostico: previo.pronostico } : col === 'gasto' ? { planeado: previo?.planeado, gastado: previo?.gastado } : { fuente: d.indicadores[valores.indicador]?.fuente };
  // con un pago en otra semana, los totales que ya venían escritos son de la semana de antes y no se copian
  const deEste = x => M.vacio(x.pago) || x.semana === w ? { ...x } : { ...x, planeado: x.planeado === (ini.planeado ?? null) ? d.gasto[x.semana]?.planeado ?? null : x.planeado };
  abrirForma({ forma: col, valores: { semana: w, ...ini, ...valores }, titulo: `Registrar ${SINGULAR[col].replace(/^(el|la) /, '')} · semana ${w}`,
    nota: x => { const t = $('#cajon-t'), y = !M.vacio(x.semana) && d[col][idDe(x)]; if (t) t.textContent = `Registrar ${SINGULAR[col].replace(/^(el|la) /, '')} · semana ${x.semana ?? '…'}`; return M.vacio(x.semana) ? 'Escribe la semana a la que pertenece.' : `Se guarda en la semana ${x.semana}${x.semana !== w ? `, aunque estás viendo la ${w}` : ''}. Los registros de otras semanas no se tocan.${col === 'gasto' ? ' ' + cuentaPago(deEste(x)).dice : ''}${y && col === 'mediciones' ? ` Esa semana ya tiene un dato: ${M.formato(y.valor, d.indicadores[x.indicador]?.unidad)}.` : ''}`; },
    revisar: x => col === 'gasto' && !M.vacio(x.pago) && !M.vacio(x.gastado) && x.gastado !== (ini.gastado ?? null) ? { gastado: 'Llena solo uno: este pago o el total.' } : null,
    choca: x => { const y = d[col][idDe(x)], baja = col === 'gasto' && cuentaPago(deEste(x)).baja; if (baja) return baja; if (!y || col === 'gasto' && !M.vacio(x.pago)) return null; return `La semana ${x.semana} ya tiene un registro${col === 'mediciones' ? `: ${M.formato(y.valor, d.indicadores[x.indicador]?.unidad)}` : ''}. ¿Lo reemplazas?`; },
    alGuardar: async y => { const x = col === 'gasto' ? deEste(y) : y, id = idDe(x); if (col === 'gasto') { x.gastado = cuentaPago(x).total; delete x.pago; } await Almacen.guardar(col, id, { ...d[col][id], ...x, ...escritoDe(x, col) }, { quien: S.nombre, accion: `Registró ${SINGULAR[col]} de la semana ${x.semana}`, version: Almacen.version(col, id) }); if (x.semana !== w) return `Guardado en la semana ${x.semana}. Estás viendo la semana ${w}.`; } });
}
const escritoDe = (x, col) => col !== 'mediciones' ? {} : { escrito: cajon?.escrito && cajon.escrito.valor === x.valor ? cajon.escrito.escrito : null };
function editarDato(id) {
  const m = d.mediciones[id], i = d.indicadores[m.indicador];
  abrirForma({ forma: 'mediciones', sin: ['indicador', 'semana'], existe: true, valores: m, version: Almacen.version('mediciones', id), titulo: `Editar dato · semana ${m.semana}`, nota: `${i?.nombre || m.indicador}. Solo cambia el dato de la semana ${m.semana}.`, fresco: () => d.mediciones[id],
    borrarNota: `¿Borrar el dato de la semana ${m.semana}? Puedes recuperarlo desde el historial.`, borrar: ver => Almacen.borrar('mediciones', id, { quien: S.nombre || 'Sin nombre', accion: `Borró el dato de la semana ${m.semana}`, version: ver }),
    alGuardar: async (x, _, ver) => { await Almacen.guardar('mediciones', id, { ...d.mediciones[id], ...x, ...(x.valor !== m.valor && escritoDe(x, 'mediciones')) }, { quien: S.nombre, accion: `Editó el dato de la semana ${m.semana}`, version: ver }); } });
}
function cambiarEstado(col, id) {
  const forma = col === 'riesgos' ? 'riesgo_estado' : 'supuesto_estado', x = d[col][id], hoy = M.estadoEn(x, w);
  abrirForma({ forma, valores: { estado: hoy.estado }, version: Almacen.version(col, id), titulo: `Semana ${w}: ${nombreDe(id)}`, fresco: () => d[col][id],
    alGuardar: (v, _, ver) => Almacen.guardar(col, id, { ...d[col][id], historia: [...(d[col][id].historia || []).filter(q => q.semana !== w), { semana: w, ...v }] }, { quien: S.nombre, accion: `Cambió el estado de ${SINGULAR[col]}`.replace(' de el ', ' del '), version: ver }).then(() => { }) });
}
// La letra que corresponde a lo que quedó escrito; si ya no coincide con ninguna opción, no se deja la vieja
const letraDeOpcion = (p, texto, si = null) => { const t = M.llano(sinPunto(texto || '')); return M.opcionesDe(p.opciones).find(o => M.llano(sinPunto(o.texto)) === t)?.letra || si; };
const suyasHoy = id => (d.peticiones[id] && ENTORNO.respuestas?.(d.peticiones[id]) || []).map(m => m.id);
async function cerrarPeticiones(ref, decision, respuesta, grupo, visto = {}) { for (const p of M.lista(d.peticiones)) if (p.estado === 'abierta' && (p.id === ref || (p.refs || []).includes(ref))) await Almacen.guardar('peticiones', p.id, { ...p, estado: 'decidida', semana_cierre: w, decision, ...(respuesta && { respuesta }), ...(d.mensajes && { vistas: visto[p.id] || [] }) }, { quien: S.nombre, accion: 'Cerró la petición', grupo }); }
const IMPACTOS = [['alcance', 'Alcance'], ['tiempo', 'Tiempo'], ['costo', 'Costo'], ['riesgo', 'Riesgo'], ['valor', 'Valor']];
const nuevoGrupo = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const faltaImpacto = c => IMPACTOS.filter(([k]) => M.sinDecir(c['impacto_' + k])).map(([k]) => 'impacto en ' + k);
// Resolver un cambio toca varias cosas a la vez (cambio, decisión, petición y, si no cabe en el margen, el acta): van con el mismo grupo para poder deshacerlas juntas.
function resolver(id, op = {}) {
  const c = d.cambios[id], hayInd = M.lista(d.indicadores).length > 0;
  abrirForma({ forma: 'resolver', valores: { ...Object.fromEntries(IMPACTOS.map(([k]) => ['impacto_' + k, c['impacto_' + k]])), ...op.valores }, version: Almacen.version('cambios', id), titulo: 'Resolver el cambio', boton: 'Aprobar', otros: [['Rechazar', 'rechazado'], ['Posponer', 'pospuesto']], fresco: () => d.cambios[id],
    nota: [h('b', {}, c.solicitud), op.nota && h('div', {}, op.nota), h('p', {}, 'Para rechazar o posponer basta con quién lo decidió y por qué.')],
    falta: x => [...faltaImpacto(x), !x.cabe && 'si cabe en el margen del equipo', !x.decide && 'quién lo decidió', !x.por_que && 'por qué', x.cabe === 'no' && !x.acta && 'cómo queda el acta', hayInd && !x.indicador && 'qué indicador debe moverse', M.vacio(x.revisar) && 'en qué semana revisamos'].filter(Boolean),
    // Un acta nueva con fecha anterior a la vigente reescribiría semanas ya cerradas.
    revisar: (x, modo) => { const u = Math.max(0, ...(d.ficha.versiones || []).map(v => v.semana)); return modo ? null : x.cabe === 'no' && u > w ? { cabe: `El acta ya cambió en la semana ${u}. Pasa a esa semana, o a una posterior, para aprobar otro cambio que mueva el acta.` } : revisarFecha(x); },
    alGuardar: async (x, _, ver, modo) => {
      const estado = modo || 'aprobado', si = estado === 'aprobado', nueva = si && x.cabe === 'no', verbo = { aprobado: 'Aprobar', rechazado: 'Rechazar', pospuesto: 'Posponer' }[estado], grupo = nuevoGrupo(), q = { quien: S.nombre, grupo };
      await Almacen.lote(async () => {
      await Almacen.guardar('cambios', id, { ...d.cambios[id], ...Object.fromEntries(IMPACTOS.map(([k]) => ['impacto_' + k, x['impacto_' + k]])), estado, decide: x.decide, por_que: x.por_que, semana_decision: w, ...(si && { cabe: x.cabe }), ...(nueva && { acta: x.acta }) }, { ...q, accion: `Cambio ${estado}`, version: ver });
      const D = await Almacen.crear('decisiones', { ...M.conRastro(null, {}, S.nombre), semana: w, decision: `${verbo}: ${c.solicitud}`, decide: x.decide, por_que: x.por_que, refs: [id], indicador: si ? x.indicador || null : null, revisar: si ? x.revisar ?? null : null, ...op.extra, ...(x.condicion && { condicion: x.condicion, condicion_quien: x.condicion_quien, condicion_fecha: x.condicion_fecha }) }, { ...q, accion: 'Agregó la decisión' });
      if (nueva) { const vs = d.ficha.versiones || [], n = Math.max(1, ...vs.map(v => v.version)) + 1; await Almacen.guardar('ficha', 'principal', { ...d.ficha, versiones: [...vs, { version: n, semana: w, cambio: id, techo: x.techo, hito: x.hito || null, nueva_semana: x.nueva_semana ?? null, que: x.acta, por: x.decide, plan: M.huellaPlan(d) }] }, { ...q, accion: `Acta versión ${n}` }); }
      if (estado !== 'pospuesto') await cerrarPeticiones(id, D.id, op.letra, grupo, op.visto);
      });
      return si ? `Aprobado. ${nueva ? 'El acta va' : 'Cabe en el margen del equipo: el acta sigue'} en la versión ${M.versionEn(d.ficha, w)}. Lo puedes deshacer en «Última decisión».` : 'Guardado. Lo puedes deshacer en «Última decisión».';
    } });
}
// Una petición se contesta con una letra. Si pide un cambio, la misma respuesta cierra las dos cosas.
function responder(p, o, mas = {}) {
  const c = (p.refs || []).find(x => r.cambios.some(q => q.id === x && q.abierto)), grupo = nuevoGrupo(), visto = { [p.id]: suyasHoy(p.id) }, { cita_correo, avisos, ...val } = mas, quien = ENTORNO.sinSuVoz?.(p) ? '' : p.a_quien, extra = cita_correo ? { cita_correo } : {};
  const nota = [`${p.pido}${o ? ` Respuesta: ${o.letra}. ${o.texto}` : ''}`, cita_correo && h('blockquote', {}, cita_correo), ...(avisos || []).map(t => h('p', {}, h('b', {}, t)))].filter(Boolean);
  if (c) return resolver(c, { nota, letra: o?.letra, visto, extra, valores: { decide: cita_correo ? quien : '', ...val } });
  editar('decisiones', null, { titulo: 'Registrar la respuesta', nota, grupo, extra, valores: { decision: o?.texto || '', decide: quien, ...val, refs: p.refs, semana: w, indicador: (p.refs || []).find(k => d.indicadores[k]) }, despues: (n, x) => cerrarPeticiones(p.id, n.id, letraDeOpcion(p, x.decision, o?.letra), grupo, visto) });
}
const avisoDecide = () => d.ficha.decide ? `El acta dice que decide: ${d.ficha.decide}. Si se lo pides a alguien más, su respuesta puede no bastar para mover dinero, fecha o alcance.` : 'El acta todavía no dice quién decide. Complétalo en Datos, en la ficha.';
const pedir = (refs = [], ext = {}) => { editar('peticiones', null, { titulo: 'Pedir una decisión', nota: avisoDecide(), valores: { a_quien: d.ficha.decide, para_cuando: w + 1, refs, ...ext } }); };
const pedirCambio = c => pedir([c.id], { pido: `¿Aprobamos este cambio: ${sinPunto(c.solicitud)}?`, opciones: [`Aprobarlo${c.impacto_costo ? `. Costo: ${sinPunto(c.impacto_costo)}` : ''}${c.impacto_tiempo ? `. Tiempo: ${sinPunto(c.impacto_tiempo)}` : ''}`, 'No aprobarlo y seguir como dice el acta'].join('\n') });

// «¿Sirvió?»: se pregunta cuando llega la semana que se prometió revisar.
FORMAS.sirvio = { nombre: '¿Sirvió?', campos: [{ c: 'sirvio', t: '¿Sirvió?', tipo: 'opcion', op: { si: 'Sí', no: 'No', todavia_no: 'Todavía no se nota' }, req: 1 }, { c: 'sirvio_nota', t: 'Cómo lo sabes', tipo: 'largo' }, { c: 'revisar', t: 'En qué semana lo volvemos a revisar', tipo: 'numero', min: 0, req: 1, si: x => x.sirvio === 'todavia_no' }] };
function contestarSirvio(x, v) {
  abrirForma({ forma: 'sirvio', valores: { sirvio: v, revisar: w + 1 }, version: Almacen.version('decisiones', x.id), nota: [h('b', {}, x.decision), h('p', {}, x.ind ? sirvio({ ...x, contestada: false }) : 'Esta decisión no dice qué indicador debía moverse. Contesta con lo que sí puedas comprobar.')], fresco: () => d.decisiones[x.id],
    revisar: y => y.sirvio === 'todavia_no' && y.revisar <= w ? { revisar: `Pon una semana después de la ${w}.` } : null,
    alGuardar: async (y, _, ver) => { await Almacen.guardar('decisiones', x.id, { ...d.decisiones[x.id], sirvio: y.sirvio, sirvio_nota: y.sirvio_nota, sirvio_semana: w, ...(y.sirvio === 'todavia_no' && { revisar: y.revisar }) }, { quien: S.nombre, accion: 'Contestó «¿Sirvió?»', version: ver }); } });
}
const preguntaSirvio = () => { const xs = M.revisionesEn(d, w).filter(x => x.pendiente); return xs.length ? h('section', { class: 'sirvio-pide' }, h('h2', {}, '¿Sirvió?'), xs.map(x => h('div', { class: 'tarjeta', 'data-id': x.id }, h('b', {}, x.decision), h('p', {}, `Lo decidió ${x.decide || 'alguien sin nombre'} en la semana ${x.semana}. ${sirvio(x)}`), h('div', { class: 'fila' }, Object.entries({ si: 'Sí', no: 'No', todavia_no: 'Todavía no se nota' }).map(([k, t]) => boton(t, () => contestarSirvio(x, k), 'chico', { 'aria-label': `${t}: ${x.decision}` })))))) : null; };

// ---------- Piezas
const vacia = (t, ...acc) => h('div', { class: 'vacia' }, h('p', {}, t), acc.length ? h('div', { class: 'fila' }, acc) : null);
const PEOR = ['rojo', 'ambar', 'verde'], LETRERO = { rojo: 'En rojo', ambar: 'En ámbar', verde: 'En verde', sin_datos: PALABRA.sin_datos }, deSev = a => a.sev === 'critica' ? 'rojo' : 'ambar';
const peorDe = colores => PEOR.find(c => colores.includes(c)) || (colores.length ? 'sin_datos' : null);
// El letrero de una sección lleva el peor color de lo que contiene.
const seccion = (titulo, acc, ...x) => { const [t, color] = Array.isArray(titulo) ? titulo : [titulo]; return h('section', {}, h('div', { class: 'cabeza' }, h('div', { class: 'titulo' }, h('h2', {}, t), color && marca(color, LETRERO[color])), h('div', { class: 'fila' }, acc)), x); };
const dato = (t, v, n, color) => h('div', { class: 'dato' }, h('span', {}, t), h('strong', {}, v), color && marca(color), n && h('small', {}, n));
const pares = xs => h('dl', { class: 'pares' }, xs.filter(x => !M.vacio(x[1]) && x[1] !== false).map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
const cabezaPregunta = (v, extra) => { const q = respuestas()[v]; return h('div', { class: 'pregunta' }, h('h1', { tabindex: '-1' }, VISTAS.find(x => x[0] === v)[1]), h('p', { class: 'respuesta' }, marca(q.color, ''), h('strong', {}, q.titulo), ' ', q.detalle), extra); };
function tabla(cols, filas, desc) {
  return h('div', { class: 'tabla' }, h('table', {}, h('caption', { class: 'solo-lector' }, desc), h('thead', {}, h('tr', {}, cols.map(c => h('th', { scope: 'col', class: c[1] || null }, c[0])))), h('tbody', {}, filas.map(f => h('tr', {}, f.map((x, i) => h(i ? 'td' : 'th', { scope: i ? null : 'row', class: cols[i][1] || null, 'data-t': cols[i][0] }, x)))))));
}
function chispa(i) {
  const p = i.serie.filter(x => !M.vacio(x.valor)); if (p.length < 2) return h('span', { class: 'tenue' }, p.length ? 'Un solo dato' : 'Sin datos');
  const W = 132, H = 40, vs = [...p.map(x => x.valor), i.ambar, i.rojo, i.meta].filter(v => !M.vacio(v)), a = Math.min(...vs), b = Math.max(...vs), y = v => 5 + (H - 10) * (1 - (v - a) / ((b - a) || 1)), x0 = p[0].semana, x1 = p.at(-1).semana, x = s => 4 + (W - 10) * (s - x0) / ((x1 - x0) || 1);
  const g = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'chispa', role: 'img', 'aria-label': `${i.nombre}: ${p.map(q => `semana ${q.semana}, ${M.formato(q.valor, i.unidad)}`).join('; ')}` });
  for (const [k, v] of [['meta', i.meta], ['ambar', i.ambar], ['rojo', i.rojo]]) if (!M.vacio(v)) g.append(svg('line', { x1: 0, x2: W, y1: y(v), y2: y(v), class: 'l-' + k }));
  g.append(svg('polyline', { points: p.map(q => `${x(q.semana).toFixed(1)},${y(q.valor).toFixed(1)}`).join(' '), class: 'trazo' }), svg('circle', { cx: x(x1), cy: y(p.at(-1).valor), r: 3.5, class: 'punta' })); return g;
}
const botonesDecidir = (a, ped) => [!ped && !a.decision && boton('Pedir una decisión', () => pedir(a.refs), 'chico'), !a.decision && boton('Ya se decidió', () => editar('decisiones', null, { titulo: 'Registrar la decisión', nota: a.titulo, valores: { refs: a.refs, semana: w, indicador: (a.refs || []).find(k => d.indicadores[k]) } }), 'chico')];
function alertaFila(a, ver) {
  const ped = M.peticionesEn(d, w).find(p => p.abierta && (p.refs || []).some(x => (a.refs || []).includes(x)));
  return h('li', { class: 'alerta' }, marca(a.sev === 'critica' ? 'rojo' : 'ambar', a.sev === 'critica' ? 'Crítico' : 'Atención'), h('div', {}, h('b', {}, a.titulo), h('p', {}, detalleDe(a)), h('small', {}, a.desde === w ? 'Nuevo esta semana' : `Desde la semana ${a.desde}`, ped ? ` · Ya se le pidió decidir a ${ped.a_quien}` : a.decision ? ` · Decidido en la semana ${a.decision.semana}: ${a.decision.decision}` : '')),
    ver && h('div', { class: 'fila' }, ver === 'ir' ? boton('Ver', () => ir(a.vista), 'chico', { 'aria-label': 'Ver ' + a.titulo }) : botonesDecidir(a, ped)));
}
function ruta() {
  const n = tope(), f = d.ficha, sig = r.hitos.filter(x => x.estado !== 'hecho').sort((a, b) => (a.semana_plan ?? 999) - (b.semana_plan ?? 999))[0], pos = s => `${Math.min(100, Math.max(0, s / n * 100))}%`;
  return h('section', { class: 'ruta' }, h('div', { class: 'extremos' }, h('div', {}, h('b', {}, 'Hoy estamos aquí'), h('p', {}, f.a || 'Falta escribir de dónde partimos.')), h('div', {}, h('b', {}, 'Queremos llegar aquí'), h('p', {}, f.b || 'Falta escribir a dónde queremos llegar.'))),
    h('div', { class: 'via', role: 'img', 'aria-label': `Semana ${w} de ${n}. ` + r.hitos.map(x => `${x.hito}: ${ESTADOS[x.estado]}, ${M.vacio(x.semana_plan) ? 'sin semana' : `semana ${x.semana_plan}`}`).join('. ') }, h('span', { class: 'andado', style: `width:${pos(w)}` }), r.hitos.filter(x => !M.vacio(x.semana_plan)).map(x => h('span', { class: `hito ${x.estado} ${x.estado !== 'hecho' && x.semana_plan < w ? 'tarde' : ''}`, style: `left:${pos(x.semana_plan)}`, title: `${x.hito} · ${M.vacio(x.semana_plan) ? 'sin semana' : `semana ${x.semana_plan}`} · ${ESTADOS[x.estado]}` })), h('span', { class: 'hoy' + (w / n > .85 ? ' fin' : w / n < .1 ? ' ini' : ''), style: `left:${pos(w)}` }, `Semana ${w} de ${n}`)),
    r.hitos.length ? h('p', { class: 'tenue leyenda' }, h('span', {}, h('i', { class: 'hito hecho' }), 'Hecha'), h('span', {}, h('i', { class: 'hito en_curso' }), 'En curso'), h('span', {}, h('i', { class: 'hito pendiente' }), 'Sin empezar'), h('span', {}, h('i', { class: 'hito tarde' }), 'Atrasada'), sig && h('span', {}, `Sigue: ${sig.hito}, ${M.vacio(sig.semana_plan) ? 'sin semana' : `semana ${sig.semana_plan}`}.`)) : null);
}

// La condición de corte abre Inicio: qué dice el acta, quién decide y los botones. El detalle completo sigue en ¿Vamos bien? y ¿Quién decide?
function obligaDecidir(a) {
  const ped = M.peticionesEn(d, w).find(p => p.abierta && (p.refs || []).some(x => a.refs.includes(x)));
  return h('section', { class: 'obliga', 'aria-label': 'El acta obliga a decidir' }, h('div', { class: 'fila' }, h('h2', {}, marca('rojo', 'El acta obliga a decidir')), botonesDecidir(a, ped)),
    h('p', {}, `${a.titulo.replace('Se cumplió una condición de corte', '')}${a.detalle.split(' Además: ')[0].replace('El acta obliga a decidir si el proyecto sigue. ', '')}${ped ? ` Ya se le pidió decidir a ${ped.a_quien}.` : ''}`));
}

// ---------- Vistas
const V = {
  inicio() {
    const obliga = r.alertas.filter(a => a.corte && !a.decision), falta = avisoSemana(), q = respuestas(), hu = M.huecos(d), mov = novedades(), idos = [...new Set(r.resueltas.map(a => a.titulo))];
    const frente = h('div', { class: 'pregunta' }, h('h1', { tabindex: '-1' }, d.ficha.proyecto || 'Tu proyecto'), h('p', { class: 'respuesta' }, marca(r.estado), r.estadoAnterior && r.estadoAnterior !== r.estado ? h('span', { class: 'tenue' }, `La semana pasada: ${PALABRA[r.estadoAnterior].toLowerCase()}.`) : null));
    return [obliga.length ? h('div', { class: 'frente' }, frente, obliga.map(obligaDecidir)) : frente,
    falta ? h('div', { class: 'nota falta-semana' }, h('b', {}, falta.texto), h('p', {}, falta.detalle), boton('Capturar', () => ir('indicadores'), 'chico', { 'aria-label': 'Capturar los datos de la semana' })) : null,
    h('div', { class: 'cuatro' }, VISTAS.slice(1, 5).map(([v, t]) => h('a', { class: 'tarjeta', href: '#' + v }, h('h2', {}, t), marca(q[v].color, ''), h('strong', {}, q[v].titulo), h('p', {}, q[v].detalle)))),
    preguntaSirvio(),
    ruta(),
    h('div', { class: 'dos' }, seccion('Qué cambió esta semana', null, [mov.length ? h('ul', { class: 'lista' }, mov.map(([c, t, x]) => h('li', {}, marca(c, t), h('span', {}, x)))) : h('p', { class: 'tenue' }, 'Nada nuevo: ni avisos, ni señales, ni cambios, ni decisiones.'), idos.length ? h('details', {}, h('summary', {}, `${M.plural(idos.length, 'aviso dejó', 'avisos dejaron')} de sonar`), h('ul', { class: 'lista' }, idos.map(x => h('li', {}, marca('verde', ''), h('span', {}, x))))) : null]),
      seccion('Lo que la torre todavía no puede ver', null, hu.length ? [h('ul', { class: 'lista' }, hu.slice(0, 6).map(x => h('li', {}, h('span', {}, x.texto), boton('Completar', () => x.id || x.col === 'ficha' ? editar(x.col, x.id) : (ir(x.vista), editar(x.col)), 'chico', { 'aria-label': 'Completar: ' + x.texto })))), hu.length > 6 ? h('p', { class: 'tenue' }, `Y ${hu.length - 6} más.`) : null] : h('p', { class: 'tenue' }, falta ? 'Todo tiene dueño, límites y señal. Solo faltan los datos de la semana.' : 'No falta nada: todo tiene dueño, límites y señal.')))];
  },
  indicadores() {
    const p = r.plan, pc = v => M.vacio(v) ? 'sin dato' : M.formato(v * 100, '%'), techo = M.techoEn(d.ficha, w), hayPlan = r.hitos.length > 0;
    return [cabezaPregunta('indicadores'),
    seccion(['Indicadores', peorDe(r.indicadores.map(i => i.color))], boton('Agregar indicador', () => editar('indicadores')), r.indicadores.length ? tabla([['Qué medimos'], ['Esta semana'], ['Meta', 'num'], ['Ámbar desde', 'num'], ['Rojo desde', 'num'], ['Cómo ha ido'], ['De dónde sale'], ['', 'acc']], r.indicadores.map(i => [[h('b', {}, i.nombre), h('small', {}, i.dueno || 'Sin responsable'), i.color === 'rojo' && i.si_rojo ? h('small', { class: 'si-rojo' }, `Si se pone rojo pedimos que ${sinPunto(i.si_rojo)}.`) : null], [h('b', { class: 'grande' }, M.formato(i.valor, i.unidad)), marca(i.color), M.GRISES.includes(i.color) ? h('small', {}, primera(M.razonGris(i.color, i)) + '.') : null, i.color === 'verde' && i.valor === (i.hoy || i).ambar || i.color === 'ambar' && i.valor === (i.hoy || i).rojo ? h('small', {}, `Justo en el límite ${i.color === 'verde' ? 'ámbar' : 'rojo'}: cambia cuando lo pase.`) : null, i.semana_dato !== null && i.semana_dato < w ? h('small', {}, `Dato de la semana ${i.semana_dato}`) : null, /^Cambiado a mano/.test(d.mediciones[`${i.semana_dato}-${i.id}`]?.fuente || '') ? h('small', {}, 'Cambiado a mano en la hoja') : null], limite(i, 'meta'), limite(i, 'ambar'), limite(i, 'rojo'), [chispa(i), h('small', {}, { mejora: 'Mejora', empeora: 'Empeora', estable: 'Estable', 'se aleja': 'Avanza, pero menos de lo que tocaba' }[i.tendencia] || ''), datosDe(i)], i.fuente || 'Sin fuente', h('div', { class: 'fila' }, boton('Registrar dato', () => registrar('mediciones', { indicador: i.id }), 'chico', { 'aria-label': 'Registrar dato de ' + i.nombre }), boton('Editar', () => editar('indicadores', i.id), 'chico', { 'aria-label': 'Editar ' + i.nombre }))]), 'Indicadores del proyecto') : vacia('Un indicador dice qué mides, de dónde partes, a dónde quieres llegar y cuándo hay que avisar.', boton('Agregar el primero', () => editar('indicadores'), 'fuerte')),
      r.indicadores.length ? h('p', { class: 'tenue' }, 'Si está dentro y se prevé que siga dentro, lo resuelve el equipo. Si salió o se prevé que salga, se pide una decisión.') : null),
    seccion(['Entregas y dinero', (c => c === 'verde' && r.hitos.some(x => colorHito(x) === 'sin_datos') ? 'sin_datos' : c)(peorDe([...r.hitos.map(colorHito), ...r.alertas.filter(a => a.vista === 'plan').map(deSev)]))], [boton('Agregar entrega', () => editar('hitos')), boton('Registrar gasto', () => registrar('gasto'))],
      h('div', { class: 'datos' }, dato('Trabajo hecho', pc(hayPlan ? p.real : null), hayPlan ? `El plan decía ${pc(planHoy())}${deSemana(p.semana)}` : 'Agrega entregas'), dato('Cada $1 gastado rinde', M.vacio(p.rinde) ? 'sin dato' : '$' + p.rinde.toFixed(2), `de trabajo hecho${deSemana(p.base?.semana)}`), dato('Gastado', moneda(p.gastado), [M.vacio(p.planeado) ? '' : `El plan decía ${moneda(p.planeado)}${deSemana(p.semana_gasto)}`, gastoBajo(p)].filter(Boolean).join('. ')), dato('Si seguimos así, costará', M.vacio(p.costoFinal) ? 'sin dato' : moneda(Math.round(p.costoFinal)), `Techo aprobado: ${moneda(techo)}`)), cuentaDinero(p, techo),
      hayPlan ? tabla([['Entrega'], ['Cómo va'], ['Plan', 'num'], ['Pronóstico', 'num'], ['', 'acc']], r.hitos.map(x => [[h('b', {}, x.hito), h('small', {}, x.dueno || 'Sin responsable')], [marca(colorHito(x), ESTADOS[x.estado]), h('span', { class: 'barra' }, h('i', { style: `width:${x.avance || 0}%` })), h('small', {}, (x.avance || 0) + '%')], M.vacio(x.semana_plan) ? 'Sin semana' : 'Semana ' + x.semana_plan, M.vacio(x.pronostico) ? 'sin dato' : 'Semana ' + x.pronostico, h('div', { class: 'fila' }, boton('Registrar avance', () => registrar('avance', { hito: x.id }), 'chico', { 'aria-label': 'Registrar avance de ' + x.hito }), boton('Editar', () => editar('hitos', x.id), 'chico', { 'aria-label': 'Editar ' + x.hito }))]), 'Entregas del plan') : vacia('Las entregas dicen qué debía estar listo y cuándo.', boton('Agregar la primera', () => editar('hitos'), 'fuerte')))];
  },
  riesgos() {
    const sen = r.senales.slice().sort((a, b) => b.semana - a.semana);
    const matriz = h('table', { class: 'matriz' }, h('caption', {}, 'Probabilidad contra impacto'), h('tbody', {}, [5, 4, 3, 2, 1].map(p => h('tr', {}, h('th', { scope: 'row' }, p), [1, 2, 3, 4, 5].map(i => h('td', { class: M.nivelRiesgo(p * i, i) }, r.riesgos.map((x, k) => x.probabilidad === p && x.impacto === i ? h('span', { class: 'ficha', title: x.riesgo }, k + 1) : null))))), h('tr', {}, h('th', {}), [1, 2, 3, 4, 5].map(i => h('th', { scope: 'col' }, i)))));
    return [cabezaPregunta('riesgos'),
    seccion(['Riesgos', r.riesgos.length ? peorDe(r.riesgos.map(colorRiesgo)).replace('sin_datos', '') || null : null], boton('Agregar riesgo', () => editar('riesgos')), r.riesgos.length ? h('div', { class: 'con-matriz' }, h('ol', { class: 'tarjetas' }, r.riesgos.map((x, k) => h('li', { class: 'tarjeta' }, h('div', { class: 'cabeza' }, h('h3', {}, h('span', { class: 'ficha' }, k + 1), x.riesgo), marca(colorRiesgo(x), ESTADOS[x.estado])), pares([['Señal temprana', x.senal_temprana || 'Falta. Sin señal no se puede vigilar.'], ['Qué haremos', x.respuesta || 'Falta decidirlo.'], ['Quién lo vigila', x.dueno || 'Nadie todavía.'], ['Tamaño', x.exposicion === null ? 'Falta poner probabilidad e impacto.' : `${{ alto: 'Alto', medio: 'Medio', bajo: 'Bajo' }[x.nivel]}: ${x.probabilidad} × ${x.impacto} = ${x.exposicion}`], ['Qué lo demuestra', x.nota]]), h('div', { class: 'fila' }, boton('Cambiar estado', () => cambiarEstado('riesgos', x.id), 'chico', { 'aria-label': 'Cambiar estado de ' + x.riesgo }), boton('Editar', () => editar('riesgos', x.id), 'chico', { 'aria-label': 'Editar ' + x.riesgo }), !['abierto', 'mitigado'].includes(x.estado) && !atendido(x.id) && boton('Pedir una decisión', () => pedir([x.id]), 'chico'))))), h('div', { class: 'lado' }, matriz, h('p', { class: 'tenue' }, 'Los números son los riesgos de la lista. Vertical: probabilidad. Horizontal: impacto.'))) : vacia('Un riesgo sirve si alguien puede vigilarlo: qué podría pasar, la primera señal y qué haremos.', boton('Agregar el primero', () => editar('riesgos'), 'fuerte'))),
    seccion('Señales', boton('Anotar señal', () => editar('senales', null, { valores: { semana: w } })), sen.length ? h('ul', { class: 'lista' }, sen.slice(0, 8).map(x => h('li', {}, h('span', { class: 'cuando' }, 'Semana ' + x.semana), h('div', {}, h('p', {}, x.texto), h('small', {}, `${M.SENTIDO[x.sentido] ? M.SENTIDO[x.sentido] + ' · ' : ''}${x.fuente || 'Sin fuente'} · Toca: ${refsTexto(x.refs)}`)), boton('Editar', () => editar('senales', x.id), 'chico', { 'aria-label': 'Editar señal' })))) : h('p', { class: 'tenue' }, 'Aún no hay señales. Anota lo que viste, dónde y a qué riesgo toca.')),
    seccion(['Lo que damos por cierto', r.supuestos.length ? peorDe(r.supuestos.map(colorSupuesto)).replace('sin_datos', '') || null : null], boton('Agregar supuesto', () => editar('supuestos')), r.supuestos.length ? tabla([['Supuesto'], ['Qué sabemos'], ['Cómo se prueba'], ['Prueba', 'num'], ['', 'acc']], r.supuestos.map(x => [[h('b', {}, x.supuesto), x.si_falla ? h('small', {}, 'Si es falso: ' + x.si_falla) : null], [marca(colorSupuesto(x), x.vencida ? 'Prueba vencida' : ESTADOS[x.estado]), x.nota ? h('small', {}, x.nota) : null], x.prueba || 'Falta', M.vacio(x.semana_prueba) ? 'Sin fecha' : 'Semana ' + x.semana_prueba, h('div', { class: 'fila' }, boton('Resultado', () => cambiarEstado('supuestos', x.id), 'chico', { 'aria-label': 'Resultado de ' + x.supuesto }), boton('Editar', () => editar('supuestos', x.id), 'chico', { 'aria-label': 'Editar ' + x.supuesto }))]), 'Supuestos') : h('p', { class: 'tenue' }, 'Escribe lo que tendría que ser verdad para que el plan funcione.'))];
  },
  cambios() {
    const tarjeta = c => h('li', { class: 'tarjeta' }, h('div', { class: 'cabeza' }, h('h3', {}, c.solicitud), marca(c.abierto ? 'ambar' : c.estado === 'aprobado' ? 'verde' : 'no_aplica', c.abierto ? 'Espera respuesta' : ESTADOS[c.estado])), h('p', { class: 'tenue' }, `Lo pide ${c.quien_pide || 'alguien sin nombre'}, semana ${c.semana}.`, c.abierto && c.espera ? ` Lleva ${M.plural(c.espera, 'semana', 'semanas')} esperando.` : ''),
      c.ojo ? h('p', { class: 'nota' }, h('b', {}, 'Remitente sin verificar. '), 'Lo pidió alguien desde una dirección que nadie registró en el equipo. Confirma por otro medio que de verdad lo pide antes de decidir.') : null,
      h('dl', { class: 'impactos' }, IMPACTOS.map(([k, t]) => h('div', {}, h('dt', {}, t), h('dd', { class: M.sinDecir(c['impacto_' + k]) ? 'falta' : null }, c['impacto_' + k] || 'Sin revisar')))), !c.abierto && c.decide ? h('p', {}, h('b', {}, `Decidió ${c.decide}, semana ${c.semana_decision}. `), c.por_que || '') : null, actaDe(c) ? h('p', {}, h('b', {}, 'Queda en el acta: '), actaDe(c)) : c.cabe === 'si' ? h('p', {}, 'Cupo en el margen del equipo. El acta no cambió.') : null,
      c.abierto ? h('p', { class: 'tenue' }, faltaImpacto(c).length ? `Para aprobar falta revisar: ${faltaImpacto(c).join(', ')}.` : 'Los cinco impactos están revisados. Falta decir si cabe en el margen del equipo y quién lo decide.', pedidoDe(c.id) ? ` Ya se le pidió decidir a ${pedidoDe(c.id).a_quien}.` : '') : null,
      h('div', { class: 'fila' }, c.abierto && boton('Resolver', () => resolver(c.id), 'chico fuerte', { 'aria-label': 'Resolver ' + c.solicitud }), c.abierto && !pedidoDe(c.id) && boton('Pedir una decisión', () => pedirCambio(c), 'chico', { 'aria-label': 'Pedir una decisión de ' + c.solicitud }), c.ojo && boton('Ya lo verifiqué', () => conNombre(() => intentar(() => Almacen.guardar('cambios', c.id, { ...d.cambios[c.id], ojo: null }, { quien: S.nombre, accion: 'Verificó quién pide el cambio', origen: 'persona' }), 'Listo. Queda en el historial quién lo verificó.')), 'chico', { 'aria-label': 'Ya verifiqué quién pide ' + c.solicitud }), boton('Editar', () => editar('cambios', c.id), 'chico', { 'aria-label': 'Editar ' + c.solicitud })));
    const ab = r.cambios.filter(c => c.abierto), ce = r.cambios.filter(c => !c.abierto), vs = (d.ficha.versiones || []).filter(v => v.semana <= w).sort((a, b) => b.version - a.version);
    return [cabezaPregunta('cambios'), notaDeshacer(),
    r.decisiones.map(x => [x, mueveTecho(x)]).filter(y => y[1]).map(([x, nota]) => h('div', { class: 'tarjeta' }, h('p', {}, h('b', {}, `Decidido en la semana ${x.semana}: `), llanoPunto(x.decision)), nota)),
    seccion(['Esperan respuesta', ab.length ? 'ambar' : null], boton('Registrar solicitud', () => editar('cambios', null, { valores: { semana: w } })), ab.length ? h('ul', { class: 'tarjetas' }, ab.map(tarjeta)) : vacia('Un cambio entra cuando alguien pide algo distinto a lo que dice el acta. Se revisa lo que le hace al alcance, al tiempo, al costo, al riesgo y al valor, y alguien decide.')),
    seccion('El acta vigente', null, h('ol', { class: 'versiones' }, vs.map(v => h('li', {}, h('b', {}, 'Versión ' + v.version), h('span', {}, `Semana ${v.semana}`), h('p', {}, v.que), h('small', {}, [v.por && `Autorizó ${v.por}`, !M.vacio(v.techo) && `Techo ${moneda(v.techo)}`, v.hito && `${nombreDe(v.hito)}: semana ${v.nueva_semana}`].filter(Boolean).join(' · ')))), h('li', {}, h('b', {}, 'Versión 1'), h('span', {}, 'Inicio'), h('p', {}, d.ficha.b || 'Falta escribir a dónde queremos llegar.'), h('small', {}, `Techo ${moneda(d.ficha.presupuesto)}`)))),
    ce.length ? seccion('Ya resueltos', null, h('ul', { class: 'tarjetas' }, ce.map(tarjeta))) : null];
  },
  decidir() {
    const pet = M.peticionesEn(d, w), ab = pet.filter(p => p.abierta), rev = Object.fromEntries(M.revisionesEn(d, w).map(x => [x.id, x])), dec = r.decisiones.slice().sort((a, b) => b.semana - a.semana);
    return [cabezaPregunta('decidir'), notaDeshacer(),
    seccion('Lo que pido', [boton('Pedir una decisión', () => pedir(), ab.length ? '' : 'fuerte'), boton('Ver como patrocinador', () => ir('patrocinador'))], ab.length ? h('ul', { class: 'tarjetas' }, ab.map(p => h('li', { class: 'tarjeta' }, peticion(p), ENTORNO.juntoA?.(p), h('div', { class: 'fila' }, M.opcionesDe(p.opciones).length ? [h('b', {}, 'Respondieron:'), M.opcionesDe(p.opciones).map(o => boton(o.letra, () => responder(p, o), 'chico fuerte letra', { 'aria-label': `Respondieron ${o.letra}: ${o.texto}` })), boton('Otra cosa', () => responder(p), 'chico')] : boton('Responder', () => responder(p), 'chico fuerte'), boton('Pasarla a otra persona', () => pasar(p), 'chico'), boton('Editar', () => editar('peticiones', p.id), 'chico', { 'aria-label': 'Editar petición' }))))) : h('p', { class: 'tenue' }, cerradas().length ? 'Ya te respondieron: ' + cerradas().map(p => (p.respuesta ? `${p.respuesta}. ` : '') + llanoPunto(p.decision)).join(' ') : 'No hay ninguna decisión pedida. Una pantalla que no pide nada es un reporte.')),
    ENTORNO.despues?.(),
    seccion(['Lo que se salió de su margen', peorDe(r.alertas.map(deSev))], null, h('p', { class: 'tenue' }, 'Si está dentro y se prevé que siga dentro, lo resuelve el equipo. Si salió o se prevé que salga, se pide una decisión.'), r.alertas.length ? conResto(r.alertas.map(a => alertaFila(a, 'pedir')), 'lista alertas', 'asuntos') : h('p', { class: 'tenue' }, 'Hoy nada se salió de su margen.')),
    seccion('Decisiones tomadas', boton('Registrar decisión', () => editar('decisiones', null, { valores: { semana: w } })), dec.length ? conResto(dec.map(x => h('li', {}, h('span', { class: 'cuando' }, 'Semana ' + x.semana), h('div', {}, enDisputa(x) ? h('p', {}, marca('rojo', 'En disputa'), ' Llegó otro correo después de registrarla. Está arriba.') : null, h('b', {}, x.decision), h('p', {}, `${x.decide || 'Sin nombre'}. ${x.por_que || ''}`), conCondicion(x), mueveTecho(x), expediente(x), rev[x.id] ? h('p', { class: 'sirvio' }, rev[x.id].toca || rev[x.id].contestada ? marca(rev[x.id].contestada ? { si: 'verde', no: 'rojo' }[x.sirvio] || 'ambar' : { mejoro: 'verde', empeoro: 'rojo' }[rev[x.id].movio] || 'ambar', '¿Sirvió?') : null, ' ', sirvio(rev[x.id]), !rev[x.id].toca && !M.vacio(x.revisar) ? ` Se revisa en la semana ${x.revisar}.` : '') : null), rev[x.id]?.pendiente ? boton('Contestar', () => contestarSirvio(rev[x.id]), 'chico', { 'aria-label': 'Contestar si sirvió: ' + x.decision }) : null, boton('Editar', () => editar('decisiones', x.id), 'chico', { 'aria-label': 'Editar ' + x.decision }))), 'lista', 'decisiones') : h('p', { class: 'tenue' }, 'Aún no hay decisiones.')),
    seccion('Resumen para enviar', [boton('Copiar resumen', () => copiar(resumen())), ENTORNO.archivos && boton('Imprimir', () => { ir('patrocinador'); setTimeout(() => print(), 300); })], h('pre', { class: 'resumen' }, resumen()))];
  },
  patrocinador() {
    const ab = M.peticionesEn(d, w).filter(p => p.abierta), { frase, vigilar } = M.paraPatrocinador(d, r), q = respuestas(true), rev = M.revisionesEn(d, w).filter(x => x.contestada || x.toca && x.movio !== 'sin_dato'), clave = r.indicadores, corte = r.alertas.find(a => a.corte && !a.decision), P = r.plan || {}, techo = M.techoEn(d.ficha, w), viejas = M.lista(d.peticiones).filter(p => p.disputa && !cerradas().some(c => c.id === p.id)).map(p => ({ ...p, decision: d.decisiones[p.decision]?.decision || p.pido, suya: d.decisiones[p.decision] }));
    // con algo que decidir, el dinero va antes de la pregunta; sin nada pendiente, después de las cuatro respuestas
    const dinero = () => h('div', { class: 'datos dinero' }, dato('Gastado', moneda(P.gastado), M.vacio(P.gastado) ? 'Falta registrar el gasto' : [`Hasta la semana ${P.semana_gasto}`, gastoBajo(P)].filter(Boolean).join('. ')), dato('Techo', moneda(techo), M.vacio(techo) ? 'Falta anotarlo en la ficha' : `Acta versión ${M.versionEn(d.ficha, w)}`), dato('Terminaría costando', moneda(M.vacio(P.costoFinal) ? null : Math.round(P.costoFinal)), M.vacio(P.costoFinal) ? faltaCosto(P) : 'Si todo sigue al ritmo de hoy', M.vacio(P.costoFinal) || M.vacio(techo) ? null : Math.round(P.costoFinal) > techo ? 'rojo' : 'verde'));
    const contada = p => h('div', { class: 'tarjeta pide' }, h('h2', {}, +p.semana_cierre === w ? 'Esta semana ya se decidió.' : `Se decidió en la semana ${p.semana_cierre}.`), p.disputa ? h('div', { class: 'nota ojo' }, h('p', {}, marca('rojo', 'En disputa'), ' Después de registrarla llegó otra respuesta y el equipo todavía no la atiende.'), h('blockquote', {}, p.disputa)) : null, h('p', {}, (p.respuesta ? `${p.respuesta}. ` : '') + p.decision), conCondicion(p.suya), h('p', { class: 'tenue' }, `Decidió: ${p.suya?.decide || p.a_quien}`));
    return [h('div', { class: 'patrocinador' }, h('div', { class: 'cabeza' }, h('p', { class: 'tenue' }, `${d.ficha.proyecto || 'Proyecto'} · Semana ${w}${d.ficha.inicio ? `, cierra el ${M.fechaCorta(M.cierreSemana(d.ficha.inicio, w))}` : ''}`), ENTORNO.rol !== 'patrocinador' && boton('Volver', () => ir('decidir'), 'chico no-imprime')), h('h1', { tabindex: '-1' }, marca(r.estado)), d.ficha.ejemplo ? h('p', { class: 'nota' }, 'Es un ejemplo: la organización, las personas y los números son inventados.') : null,
      corte ? h('div', { class: 'tarjeta corte' }, h('h2', {}, 'Se cumplió una condición de corte: el acta pide decidir si el proyecto sigue.'), h('p', {}, corteDe(corte))) : null,
      ab.length ? dinero() : null,
      ab.length ? ab.map(p => { const [para, pido, ...x] = peticion(p); return h('div', { class: 'tarjeta pide' }, para, pido, h('div', { class: 'lados' }, h('div', {}, x.slice(0, 2)), h('div', {}, x.slice(2))), p.recibida ? h('p', { class: 'nota' }, h('b', {}, `Recibimos tu respuesta${aLas(p.recibida)}. `), 'Falta que el equipo la registre.') : null, ENTORNO.contestar?.(p)); }) : null,
      [...cerradas().filter(p => !ab.length || p.disputa), ...viejas].map(contada),
      frase ? h('div', { class: 'tarjeta pide' }, h('h2', {}, frase), h('p', {}, vigilar.length ? 'La lista completa está abajo.' : r.estado === 'sin_datos' ? 'Todavía faltan datos para saber cómo vamos.' : 'Nada pide una decisión tuya.')) : null,
      h('div', { class: 'respuestas' }, VISTAS.slice(1, 5).map(([v, t]) => h('div', {}, h('h2', {}, marca(q[v].color, ''), t), h('b', {}, q[v].titulo), h('p', {}, q[v].detalle)))),
      ab.length ? null : dinero(),
      vigilar.length ? [h('h2', {}, 'Lo que vigilamos'), listaVigilar(vigilar)] : null,
      rev.length ? [h('h2', {}, 'Lo que decidimos, ¿sirvió?'), rev.map(x => h('p', {}, h('b', {}, String(x.decision).trim().replace(/\.$/, '') + '. '), sirvio(x)))] : null,
      clave.length ? [h('h2', {}, 'Los números'), h('div', { class: 'datos' }, clave.map(i => dato(i.nombre, M.formato(i.valor, i.unidad), `Meta ${i.hoy?.parcial ? `${M.formato(i.hoy.meta, i.unidad)} a esta semana, ${M.formato(i.meta, i.unidad)} al final` : M.formato(i.meta, i.unidad)}${deDonde(i)}`, i.color)))] : null)];
  },
  mensajes() {
    const pen = M.lista(d.propuestas).filter(p => p.estado === 'pendiente'), listo = S.texto.trim() && S.fuente.trim();
    const aviso = h('div', { id: 'm-aviso', class: 'nota ojo', role: 'status' }), revisar = () => { const s = S.revisado === S.texto ? [] : M.delicados(S.texto); aviso.hidden = !s.length; aviso.replaceChildren(...(s.length ? [h('p', {}, h('b', {}, `Parece que el texto trae ${s.length > 1 ? s.slice(0, -1).join(', ') + ' y ' + s.at(-1) : s[0]}. `), 'Quítalo antes de seguir, o confirma que no es de una persona.'), boton('No es de una persona', () => { S.revisado = S.texto; revisar(); }, 'chico')] : [])); return !s.length; }; revisar();
    const pideTexto = () => { if (!S.texto.trim()) { decir('Primero pega el mensaje.', true); return false; } if (!S.fuente.trim()) { S.fuente = `Mensaje pegado el ${new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}`; const c = document.getElementById('m-fuente'); if (c) c.value = S.fuente; } if (!revisar()) { decir('Revisa primero el aviso sobre datos personales.', true); aviso.scrollIntoView({ block: 'center' }); return false; } return true; };
    const cabeza = [h('div', { class: 'pregunta' }, h('h1', { tabindex: '-1' }, 'Mensajes'), h('p', { class: 'respuesta' }, ENTORNO.llegan?.intro || 'Pega un correo, una minuta o un chat. ' + IA_ + ' propone qué registrar y cita de dónde lo sacó. Tú decides qué entra.'), h('p', {}, h('b', {}, `Semana que se registra: ${w}. `), 'Si el mensaje es de otra semana, cámbiala arriba o en cada propuesta.')), notaDeshacer()];
    const pegar = h('div', { class: 'dos' }, seccion('1. El mensaje', null, h('div', { class: 'campo' }, h('label', { for: 'm-fuente' }, 'De dónde viene'), h('input', { id: 'm-fuente', valor: S.fuente, placeholder: 'Correo de TI, 12 de octubre', oninput: e => { S.fuente = e.target.value; } })), h('div', { class: 'campo' }, h('label', { for: 'm-texto' }, 'Texto completo'), h('span', { class: 'ayuda' }, 'Quita antes nombres de clientes, cuentas y datos personales.'), h('textarea', { id: 'm-texto', rows: 9, valor: S.texto, oninput: e => { S.texto = e.target.value; revisar(); } }), aviso)),
      seccion('2. Lo que propone ' + IA, null, S.sample ? h('div', {}, boton(S.pensando ? 'Leyendo…' : 'Leer con ' + IA, () => pideTexto() && leerConIA(), 'fuerte ia', { disabled: S.pensando }), h('p', { class: 'tenue' }, ENTORNO.cuenta)) : null,
        h('details', { open: !S.sample }, h('summary', {}, S.sample ? 'Hacerlo a mano' : 'Hacerlo con ' + ENTORNO.chat + ' en otra ventana'), h('ol', { class: 'pasos' }, h('li', {}, boton('Copiar instrucción para ' + ENTORNO.chat, () => pideTexto() && copiar(M.instruccionIA(d, S.texto, S.fuente, w)))), h('li', {}, 'Pégala en ' + ENTORNO.chat + ' y copia su respuesta.'), h('li', {}, h('label', { for: 'm-resp' }, 'Pega aquí la respuesta'), h('textarea', { id: 'm-resp', rows: 4, valor: S.respuesta, oninput: e => { S.respuesta = e.target.value; } }), h('div', { class: 'fila' }, boton('Revisar propuestas', () => pideTexto() && conNombre(() => intentar(() => recibir(S.respuesta))), 'fuerte'), h('label', { class: 'boton' }, 'Abrir archivo', h('input', { type: 'file', class: 'solo-lector', accept: '.json,.txt', onchange: async e => { S.respuesta = await e.target.files[0].text(); pintar(); } }))))))));
    const aviso2 = S.aviso ? h('div', { class: 'nota', role: 'status' }, h('b', {}, S.aviso.titulo), S.aviso.no.length ? h('ul', {}, S.aviso.no.map(x => h('li', {}, x))) : null) : null;
    const decidir = seccion('Por decidir', null, pen.length ? h('ul', { class: 'tarjetas' }, pen.map(tarjetaPropuesta)) : h('p', { class: 'tenue' }, 'No hay propuestas pendientes.'), yaDecididas());
    const permisos = seccion('Lo que la IA puede hacer aquí', boton('Agregar permiso', () => editar('permisos')), M.lista(d.permisos).length ? h('div', { class: 'tres' }, [['puede', 'Puede proponerlo'], ['pregunta', 'Antes pregunta al equipo'], ['nunca', 'Nunca lo hace']].map(([n, t]) => h('div', {}, h('h3', {}, t), h('ul', {}, M.lista(d.permisos).filter(p => p.nivel === n).map(p => h('li', {}, h('button', { type: 'button', class: 'enlace', onclick: () => editar('permisos', p.id) }, p.accion))))))) : h('p', { class: 'tenue' }, 'Escribe qué puede proponer, qué debe preguntar antes y qué nunca hace.'), h('p', { class: 'tenue' }, 'La torre hace cumplir dos cosas: nada se guarda sin que una persona lo apruebe, y lo que dice «Nunca lo hace» se le ordena a la IA en cada lectura. Lo demás es un acuerdo del equipo: también vale para la IA que uses fuera de la torre.'));
    if (!ENTORNO.llegan) return [cabeza, pegar, aviso2, decidir, permisos];
    return [cabeza, decidir, ENTORNO.llegan.lista(), h('details', { class: 'a-mano', open: !!(S.texto || S.pensando || S.aviso) }, h('summary', {}, 'Pegar un mensaje a mano'), pegar, aviso2), permisos];
  },
  datos() {
    const f = d.ficha, local = Almacen.modo === 'navegador', hist = M.lista(d.historial).sort((a, b) => b.cuando.localeCompare(a.cuando)), gr = porGrupo(hist);
    return [h('div', { class: 'pregunta' }, h('h1', { tabindex: '-1' }, 'Datos'), h('p', { class: 'respuesta' }, local ? 'Se guarda solo en este navegador. Si cambias de computadora o borras el historial, se pierde: descarga un respaldo cada semana.' : ENTORNO.donde)),
    seccion('Ver el ejemplo de Faro', null, h('p', {}, d.ficha.ejemplo ? 'Estás viendo Faro. Elige la semana.' : `Aseguradora Faro es un caso inventado para el curso. Elige en qué semana verlo.${vaciaTorre() ? '' : ' Antes de cambiar te ofrece descargar un respaldo de lo tuyo.'}`), h('div', { class: 'fila' }, botonesFaro())),
    seccion('Ficha del proyecto', boton('Editar ficha', () => editar('ficha', 'principal')), pares([['Organización', f.organizacion], ['Equipo', f.equipo], ['Patrocinador', f.sponsor], ['Quién decide', f.decide], ['Quién puede frenar', renglones(f.vetos).join(' · ')], ['Quién lleva el proyecto', f.pm], ['Empieza', f.inicio && M.fechaCorta(f.inicio)], ['Dura', f.semanas && f.semanas + ' semanas'], ['Techo vigente', M.vacio(M.techoEn(f, w)) ? null : `${moneda(M.techoEn(f, w))} · acta versión ${M.versionEn(f, w)}`], ['Techo original', M.techoEn(f, w) === f.presupuesto || M.vacio(f.presupuesto) ? null : moneda(f.presupuesto)], ['Dentro', renglones(f.dentro).join(' · ')], ['Fuera', renglones(f.fuera).join(' · ')], ['Restricciones', renglones(f.restricciones).join(' · ')]])),
    seccion('Cuándo paramos a decidir', boton('Agregar condición', () => condicion()), (f.condiciones_corte || []).length ? h('ul', { class: 'lista' }, f.condiciones_corte.map((c, i) => h('li', {}, h('span', {}, `Si ${c.texto.replace(/^si\s+/i, "")}`), boton('Editar', () => condicion(i), 'chico', { 'aria-label': 'Editar condición' })))) : h('p', { class: 'tenue' }, 'Una condición de corte es el número que obliga a parar y decidir si seguimos.')),
    h('div', { class: 'dos' }, seccion('Traer datos', null, h('p', {}, 'Pega tu bloque POS del Módulo 1 o un respaldo de esta torre.'), queEsElBloque(), h('div', { class: 'campo' }, h('label', { for: 'b-texto' }, 'Bloque o respaldo'), h('textarea', { id: 'b-texto', rows: 5, valor: S.bloque, oninput: e => { S.bloque = e.target.value; } })), h('div', { class: 'fila' }, boton('Revisar', () => revisarBloque(S.bloque), 'fuerte'), h('label', { class: 'boton' }, 'Abrir archivo', h('input', { type: 'file', class: 'solo-lector', accept: '.json,.txt,.md', onchange: async e => { S.bloque = await e.target.files[0].text(); revisarBloque(S.bloque); } })))),
      seccion('Llevarte los datos', null, h('p', {}, 'El respaldo trae todo: ficha, registros, decisiones e historial.'), h('div', { class: 'fila' }, ENTORNO.archivos && boton('Descargar respaldo', descargar, 'fuerte'), boton('Copiar respaldo', () => copiar(JSON.stringify(Almacen.respaldo(w))))))),
    seccion('Comprobar las cuentas', boton('Comprobar', () => { S.prueba = M.autoprueba(EJEMPLO.datos); pintar(); }), S.prueba ? [h('p', {}, h('b', {}, `${S.prueba.filter(x => x.bien).length} de ${S.prueba.length} cuentas salen bien.`)), h('details', {}, h('summary', {}, 'Ver cada cuenta'), tabla([['Qué se comprueba'], ['Sale'], ['Se espera'], ['']], S.prueba.map(x => [x.que, String(x.sale), String(x.espera), marca(x.bien ? 'verde' : 'rojo', x.bien ? 'Bien' : 'Mal')]), 'Comprobaciones'))] : h('p', { class: 'tenue' }, 'Corre las reglas de la torre contra casos con resultado conocido. No toca tus datos.')),
    seccion('Historial', gr.length > 1 && h('span', { class: 'tenue' }, `${gr.length} movimientos`), gr.length ? [h('p', { class: 'tenue' }, 'Los nombres son los que cada persona escribió: la torre no comprueba quién es.'), h('ul', { class: 'lista' }, gr.slice(0, S.hist || 20).map(g => { const x = g[0], vale = x.coleccion !== 'todo' && !/^(Avisó|Envió) .*por correo/.test(x.accion) && deGrupo(x).every(sigueIgual), que = g.length > 1 ? [...new Set(g.map(nombreHist).filter(Boolean))] : []; return h('li', {}, h('span', { class: 'cuando' }, new Date(x.cuando).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })), h('div', {}, h('b', {}, String(x.accion || '').replace(' de el ', ' del ')), h('p', {}, [x.quien, x.origen === 'ia' && 'propuesto por ' + IA, g.length > 1 ? `${g.length} registros` : x.coleccion !== 'todo' && nombreHist(x)].filter(Boolean).join(' · ')), que.length ? h('details', {}, h('summary', {}, 'Ver cada registro'), h('ul', {}, g.map(y => h('li', {}, [nombreHist(y), queCambio(y)].filter(Boolean).join(': '))))) : queCambio(x) ? h('p', { class: 'tenue' }, queCambio(x)) : null), vale ? boton(/^Deshizo: /.test(x.accion) ? 'Volver a hacerlo' : g.length > 1 ? 'Deshacer los ' + g.length : 'Deshacer', () => conNombre(() => intentar(() => deshacer(x))), 'chico', { 'aria-label': (/^Deshizo: /.test(x.accion) ? 'Volver a hacerlo: ' : 'Deshacer: ') + x.accion }) : null); })), gr.length > (S.hist || 20) ? boton('Ver más', () => { S.hist = (S.hist || 20) + 40; pintar(); }) : null] : h('p', { class: 'tenue' }, 'Aquí queda quién cambió qué y cuándo.')),
    seccion('Empezar de nuevo', null, h('div', { class: 'fila' }, boton('Borrar todo', () => reemplazarTodo({}, 'Borró todo', 'una torre vacía'), 'malo')))];
  },
};
const porGrupo = xs => { const v = new Map(); for (const x of xs) { const k = x.grupo || x.id || x.cuando + x.objetivo; v.has(k) ? v.get(k).push(x) : v.set(k, [x]); } return [...v.values()]; };
// Qué cambió en un registro, campo por campo, con los nombres que se ven en las formas.
const enCorto = v => { if (M.vacio(v)) return 'vacío'; if (typeof v === 'number') return v.toLocaleString('es-MX', { maximumFractionDigits: 6 }); const t = Array.isArray(v) ? v.map(y => typeof y === 'object' ? y.texto || y.que || '…' : nombreDe(y) || y).join(', ') || 'vacío' : typeof v === 'object' ? '…' : ESTADOS[v] || nombreDe(v) || String(v); return t.length > 70 ? t.slice(0, 68) + '…' : t; };
function queCambio(x) {
  if (!x.antes || !x.despues) return x.antes && !x.despues && x.coleccion !== 'todo' ? 'Se borró' : '';
  const cs = (FORMAS[x.coleccion]?.campos || []).concat(({ riesgos: 'riesgo_estado', supuestos: 'supuesto_estado', cambios: 'resolver' })[x.coleccion] ? FORMAS[({ riesgos: 'riesgo_estado', supuestos: 'supuesto_estado', cambios: 'resolver' })[x.coleccion]].campos : []), ya = new Set();
  return cs.filter(c => !ya.has(c.c) && ya.add(c.c) && JSON.stringify(x.antes[c.c] ?? null) !== JSON.stringify(x.despues[c.c] ?? null)).map(c => `${c.t.replace(/[¿?]/g, '')}: ${enCorto(x.antes[c.c])} → ${enCorto(x.despues[c.c])}`).join(' · ');
}
const nombreHist = x => { const y = x.despues || x.antes || {}; return y.nombre || y.riesgo || y.supuesto || y.solicitud || y.decision || y.hito && (d.hitos[y.hito]?.hito || y.hito) || y.pido || y.texto || y.accion || (y.indicador ? nombreDe(y.indicador) : '') || y.proyecto || ''; };
const planHoy = () => { const t = r.hitos.reduce((a, x) => a + (x.peso || 0), 0); return t ? r.hitos.filter(x => x.semana_plan <= (r.plan.semana ?? w)).reduce((a, x) => a + (x.peso || 0), 0) / t : null; };
const datoVisto = p => { const x = M.datoDePeticion(d, p, w); if ((p.refs || []).includes('dinero')) { const s = p.semana ?? w, P = M.calcular(d, s).plan || {}, t = M.techoEn(d.ficha, s), suya = M.vacio(P.semana_gasto) ? s : P.semana_gasto; return h('p', { class: 'dato-visto' }, `Dato cuando se pidió: gastado ${moneda(P.gastado)} de un techo de ${moneda(t)}${M.vacio(P.costoFinal) ? '' : `; terminaría costando ${moneda(Math.round(P.costoFinal))}`}, semana ${suya}.`); } return x ? h('p', { class: 'dato-visto' }, `${p.dato ? 'Escrita con este dato' : 'Dato cuando se pidió'}: ${x.ind.nombre}, ${M.formato(x.valor, x.ind.unidad)}, semana ${x.semana}. `, x.cambio ? [marca('ambar', 'El número cambió'), ` Hoy es ${M.formato(x.hoy, x.ind.unidad)}, semana ${x.semana_hoy}.`] : null) : null; };
const pedidoDe = id => M.peticionesEn(d, w).find(p => p.abierta && (p.refs || []).includes(id)), actaDe = c => c.acta || (d.ficha.versiones || []).find(v => v.cambio === c.id && v.semana <= w)?.que;
// La cuenta a la vista: con qué techo se calculó y contra qué plan se compara cada número.
// cada cifra dice de qué semana es si no es la que se mira; y si el acumulado bajó, se dice, porque un gasto acumulado no baja solo
const deSemana = k => M.vacio(k) || k >= w ? '' : `, semana ${k}`;
const gastoBajo = p => p.gastadoAntes && p.gastado < p.gastadoAntes.gastado ? `Bajó: en la semana ${p.gastadoAntes.semana} iban ${moneda(p.gastadoAntes.gastado)}${d.ficha.ejemplo ? `. La semana ${p.semana_gasto} ya venía llena en el ejemplo` : '. Revisa cuál está bien'}` : '';
const cuentaDinero = (p, techo) => {
  const b = p.base; if (!b) return null;
  const plan = planHoy(), dice = [`Trabajo hecho: ${M.formato(b.real * 100, '%')} de ${moneda(p.total)}${techo !== p.total ? ', el techo original' : ''} = ${moneda(Math.round(b.valor))}. Entre ${moneda(b.gastado)} gastados da $${p.rinde.toFixed(2)}.${b.semana < w ? ` Con los datos de la semana ${b.semana}.` : ''}`];
  if (!M.vacio(p.ritmo) && !M.vacio(plan) && (p.ritmo >= 1) !== (p.real >= plan)) dice.push(`Ojo: tus dos planes no dicen lo mismo. Contra las entregas ${p.real >= plan ? 'vas al día' : 'vas atrás'} (${M.formato(p.real * 100, '%')} de ${M.formato(plan * 100, '%')}); contra el gasto planeado ${p.ritmo >= 1 ? 'vas adelante' : 'vas atrás'} ($${p.ritmo.toFixed(2)} por cada $1).`);
  return h('p', { class: 'tenue cuenta' }, dice.join(' '));
};
const colorHito = x => x.estado === 'hecho' ? 'verde' : x.estado === 'bloqueado' ? 'rojo' : M.vacio(x.semana_plan) ? 'sin_datos' : x.atraso > 0 || x.semana_plan < w ? 'ambar' : 'no_aplica';
const colorRiesgo = x => ({ materializado: 'rojo', con_senales: 'ambar', mitigado: 'verde' })[x.estado] || (x.nivel === 'alto' ? 'ambar' : 'no_aplica'), colorSupuesto = x => ({ validado: 'verde', en_duda: 'ambar', roto: 'rojo' })[x.estado] || (x.vencida ? 'ambar' : 'no_aplica');
const datosDe = i => i.serie.length ? h('details', {}, h('summary', {}, M.plural(i.serie.length, 'dato registrado', 'datos registrados')), h('ul', { class: 'datos-serie' }, i.serie.slice().reverse().map(m => h('li', {}, h('span', {}, `Semana ${m.semana}: ${M.formato(m.valor, i.unidad)}${m.escrito ? ` (${m.escrito})` : ''}`), boton('Editar o borrar', () => editarDato(m.id || `${m.semana}-${i.id}`), 'texto', { 'aria-label': `Editar o borrar el dato de la semana ${m.semana} de ${i.nombre}` }))))) : null;
// Todo lo que pasó esta semana: avisos, señales, riesgos que se movieron, cambios y decisiones.
function novedades() {
  const x = r.nuevas.map(a => [deSev(a), 'Aviso', a.titulo]);
  for (const s of r.senales.filter(s => s.semana === w)) x.push(s.sentido === 'a_favor' ? ['verde', 'Señal a favor', s.texto] : ['ambar', 'Señal', s.texto]);
  for (const q of r.riesgos.filter(q => ['con_senales', 'materializado'].includes(q.estado))) if (!x.some(y => y[2].includes(q.riesgo))) x.push([colorRiesgo(q), ESTADOS[q.estado], q.riesgo]);
  for (const c of r.cambios) if (c.abierto) x.push(['ambar', c.semana === w ? 'Cambio nuevo' : 'Cambio en espera', c.solicitud]); else if (c.semana_decision === w) x.push([c.estado === 'aprobado' ? 'verde' : 'no_aplica', `Cambio ${ESTADOS[c.estado].toLowerCase()}`, c.solicitud]);
  for (const q of r.decisiones.filter(q => q.semana === w && !(q.refs || []).some(k => r.cambios.some(c => c.id === k && c.semana_decision === w)))) x.push(['verde', 'Decisión', q.decision]);
  for (const m of M.limitesMovidos(d, w)) x.push([m.decision ? 'verde' : 'ambar', 'Límite', `${sinPunto(m.nombre)}. ${m.texto}`]);
  return x;
}
const listaVigilar = xs => conResto(xs.map(a => h('li', {}, marca(a.sev === 'critica' ? 'rojo' : 'ambar', ''), h('div', {}, h('b', {}, a.titulo), h('p', {}, detalleDe(a), a.decision ? ` Decidido en la semana ${a.decision.semana}.` : '')))), 'lista vigilar', 'asuntos');
// Lo primero a la vista; el resto, doblado. Nada se esconde sin decir cuánto falta.
const conResto = (filas, clase, que, n = 4) => filas.length <= n + 1 ? h('ul', { class: clase }, filas) : [h('ul', { class: clase }, filas.slice(0, n)), h('details', { class: 'resto' }, h('summary', {}, `Ver ${filas.length - n} ${que} más`), h('ul', { class: clase }, filas.slice(n)))];
const detalleDe = a => String(a.detalle || '').replace(/Además: ([^.]+)\. /g, (t, x) => a.titulo.startsWith(sinPunto(x)) ? 'Además: ' : t).replace(/Además: Además: /g, 'Además: ');
const corteDe = a => { const t = String(a.detalle || ''), i = t.indexOf('El acta dice:'); return i < 0 ? detalleDe(a) : t.slice(i); };
const semanaConFecha = s => `semana ${s}${d.ficha.inicio && !M.vacio(s) ? ` (${M.fechaCorta(M.cierreSemana(d.ficha.inicio, +s))})` : ''}`;
const fechaDia = f => { const x = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(f || '')); return x ? new Date(+x[1], x[2] - 1, +x[3]).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : String(f || ''); };
const aLas = iso => { const f = new Date(iso); return isNaN(f) ? '' : ` (${f.toLocaleString('es-MX', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })})`; };
const deDonde = i => { const m = M.lista(d.mediciones).filter(x => x.indicador === i.id && x.semana === i.semana_dato).at(-1), f = m?.fuente || i.fuente; return `${M.vacio(i.semana_dato) ? '' : ` · dato de la ${semanaConFecha(i.semana_dato)}`}${f ? ` · fuente: ${sinPunto(f)}` : i.semana_dato == null ? '' : ' · sin fuente anotada'}`; };
const faltaCosto = P => M.vacio(P.gastado) ? 'Falta registrar el gasto para calcularlo' : M.vacio(P.total) || !P.total ? 'Falta el costo planeado para calcularlo' : 'Falta avance registrado para calcularlo';
const conCondicion = x => !x?.condicion ? null : h('div', { class: 'condicion' }, x.condicion_cumplida === 'si' ? marca('verde', 'Condición cumplida') : x.condicion_cumplida === 'no' ? marca('rojo', 'No se cumplió la condición') : marca('ambar', 'Con condición'), h('p', {}, `${sinPunto(x.condicion)}.${x.condicion_quien ? ` Le toca a ${sinPunto(x.condicion_quien)}.` : ''}${x.condicion_fecha ? ` A más tardar el ${fechaDia(x.condicion_fecha)}.` : ''}`), x.condicion_fecha && !x.condicion_cumplida && x.condicion_fecha < hoyMismo() ? h('p', {}, h('b', {}, 'La fecha ya pasó: anota si se cumplió.')) : null);
const deEsta = x => M.lista(d.peticiones).filter(p => p.decision === x.id), enDisputa = x => deEsta(x).some(p => ENTORNO.tardias?.(p).length);
// Una decisión que habla del techo no lo cambia sola: el techo se mueve con un cambio al acta
const mueveTecho = x => { if (!M.mueveTecho(d, x, w)) return null; const t = M.llano(x.decision), ya = M.lista(d.cambios).some(c => M.llano(c.solicitud) === t); return h('p', { class: 'nota' }, 'Esta decisión mueve el techo; falta registrar el cambio en el acta. ', ya ? boton('Ver el cambio', () => ir('cambios'), 'chico') : boton('Registrar el cambio', () => editar('cambios', null, { valores: { solicitud: x.decision, quien_pide: x.decide, semana: w } }), 'chico')); };
// Todo lo que hubo alrededor de una decisión, junto
const hastaDonde = t => t ? `Puede decidir ${sinPunto(t).replace(/^H/, 'h')}.` : '';
const expediente = x => {
  const ps = deEsta(x), rastro = M.rastroDe(d, x), cita = t => h('blockquote', {}, t), dichos = ps.flatMap(p => ENTORNO.respuestas?.(p) || []), leida = t => dichos.some(m => m.texto && M.limpio(m.texto).slice(0, 600) === t);
  if (!ps.length && !x.cita_correo && !rastro.length) return null;
  const correcciones = rastro.filter(y => y.antes), queDecia = y => [h('p', {}, h('b', {}, 'Antes decía: '), llanoPunto(y.antes.decision || 'sin texto'), y.antes.condicion ? ` Con esta condición: ${llanoPunto(y.antes.condicion)}` : '', y.antes.decide && y.antes.decide !== x.decide ? ` Decidió ${y.antes.decide}.` : ''), y.antes.cita_correo && y.antes.cita_correo !== x.cita_correo && !leida(y.antes.cita_correo) ? cita(y.antes.cita_correo) : null];
  const pasos = [
    ...ps.flatMap(p => [...(p.pasada || []).flatMap(y => [y.enviada && [y.enviada, `Se le mandó la pregunta a ${y.de}.`], [y.cuando, `${y.de} se la pasó a ${y.a} en la semana ${y.semana}. ${hastaDonde(y.hasta)}`]]), p.enviada && [p.enviada, `Se le mandó la pregunta a ${p.a_quien}.`], ...(ENTORNO.respuestas?.(p) || []).map(m => [m.cuando, `Contestó ${m.de || 'alguien sin nombre'}.`, m.texto && cita(m.texto)]), ...[...(p.confirmado?.previas || []), p.confirmada].filter(Boolean).map((t, i) => [t, i ? 'La torre avisó por correo la corrección.' : 'La torre confirmó por correo lo registrado.'])]),
    ...rastro.map(y => [y.cuando, y.antes ? `${y.quien || 'Alguien'} corrigió la decisión.` : `${y.quien || 'Alguien'} registró la decisión.`, y.antes && queDecia(y)])
  ].filter(Boolean).sort((a, b) => String(a[0] || '').localeCompare(String(b[0] || '')));
  const lejos = ps.flatMap(p => p.vistas || []).filter(id => !d.mensajes?.[id] && !dichos.some(m => m.id === id)).length;
  return h('details', { class: 'expediente' }, h('summary', {}, correcciones.length ? 'Ver el expediente (se corrigió)' : 'Ver el expediente'),
    ps.map(p => [h('p', {}, h('b', {}, 'Se preguntó: '), p.pido, ` Para ${p.a_quien}, semana ${p.semana ?? 'sin anotar'}.`), h('ul', { class: 'opciones' }, M.opcionesDe(p.opciones).map(o => h('li', {}, h('b', { class: 'letra' }, o.letra), h('span', {}, o.texto, p.respuesta === o.letra ? h('b', {}, ' · Es la que eligió') : '')))), p.recomendacion ? h('p', {}, h('b', {}, 'Se recomendó: '), p.recomendacion) : null]),
    x.cita_correo && !leida(x.cita_correo) ? [h('p', {}, h('b', {}, 'El correo que contestó decía:')), cita(x.cita_correo)] : null,
    pasos.length ? [h('p', {}, h('b', {}, 'Lo que pasó, en orden:')), h('ol', { class: 'pasos' }, pasos.map(([t, que, mas]) => h('li', {}, h('p', {}, que, h('small', { class: 'tenue' }, t ? aLas(t) : '')), mas || null)))] : null,
    lejos && ENTORNO.respuestas ? h('p', { class: 'tenue' }, `${lejos === 1 ? 'Hay 1 respuesta más antigua' : `Hay ${lejos} respuestas más antiguas`} en la hoja de Google, pestaña «mensajes».`) : null,
    h('p', {}, h('b', {}, 'Efecto: '), x.indicador ? `debe mover ${nombreDe(x.indicador)}${M.vacio(x.revisar) ? '' : `; se revisa en la ${semanaConFecha(x.revisar)}`}.` : 'no se anotó qué número debe moverse.')); };
// «Que lo vea Luis»: la petición sigue abierta, cambia de manos y queda quién la pasó
function pasar(p, ext = {}) {
  abrirForma({ forma: 'pasar', boton: ENTORNO.reenviar ? 'Pasarla y mandarle el correo' : 'Pasarla', valores: { de: p.a_quien, para_cuando: Math.max(w, +p.para_cuando || w), ...ext }, version: Almacen.version('peticiones', p.id), titulo: 'Pasarla a otra persona', nota: [h('b', {}, p.pido), h('p', {}, 'La petición sigue abierta: ahora la contesta otra persona.')], fresco: () => d.peticiones[p.id],
    alGuardar: async (x, _, ver) => { const a = d.peticiones[p.id]; await Almacen.guardar('peticiones', p.id, { ...a, a_quien: x.a_quien, para_cuando: x.para_cuando, enviada: null, pasada: [...(a.pasada || []), { de: x.de, a: x.a_quien, semana: w, cuando: new Date().toISOString(), quien: S.nombre, ...(a.enviada && { enviada: a.enviada }), ...(x.hasta && { hasta: x.hasta }) }] }, { quien: S.nombre, accion: `Pasó la decisión a ${x.a_quien}`, version: ver }); return ENTORNO.reenviar ? ENTORNO.reenviar(p.id) : `Ahora la decide ${x.a_quien}.`; } });
}
const peticion = p => [h('p', { class: 'tenue' }, `Para ${p.a_quien} · ${semanaConFecha(p.para_cuando)}`, p.para_cuando < w ? h('b', {}, ' · Vencida') : ''), h('h2', { class: 'pido' }, p.pido), h('b', {}, 'Opciones'), h('ul', { class: 'opciones' }, M.opcionesDe(p.opciones).map(o => h('li', {}, h('b', { class: 'letra' }, o.letra), h('span', {}, o.texto)))), h('p', { class: 'recomienda' }, h('b', {}, 'Recomiendo: '), p.recomendacion), p.si_no ? h('p', {}, h('b', {}, 'Si no se decide: '), p.si_no) : null, M.opcionesDe(p.opciones).length > 1 ? h('p', {}, `Contesta con una letra: ${letrasDe(p)}.`) : null, datoVisto(p), p.refs?.length ? h('p', { class: 'tenue' }, 'Se apoya en: ' + refsTexto(p.refs)) : null, (p.pasada || []).map(x => h('p', { class: 'tenue' }, `${x.de} se la pasó a ${x.a} en la semana ${x.semana}. ${hastaDonde(x.hasta)}`))];
function condicion(i) {
  const cs = d.ficha.condiciones_corte || [], v = Almacen.version('ficha', 'principal'), poner = (l, a, ver) => Almacen.guardar('ficha', 'principal', { ...d.ficha, condiciones_corte: l }, { quien: S.nombre, accion: a, version: ver });
  abrirForma({ forma: 'corte', existe: i !== undefined, valores: cs[i], version: v, titulo: i === undefined ? 'Agregar condición de corte' : 'Editar condición de corte', alGuardar: (x, _, ver) => poner(i === undefined ? [...cs, x] : cs.map((c, k) => k === i ? x : c), 'Editó las condiciones de corte', ver).then(() => { }), borrar: i === undefined ? null : ver => poner(cs.filter((_, k) => k !== i), 'Borró una condición de corte', ver) });
}

// ---------- La IA propone, una persona decide
async function leerConIA() {
  S.pensando = true; S.aviso = null; pintar();
  try { const s = await S.sample(M.instruccionIA(d, S.texto, S.fuente, w)); if (s.truncated) throw new Error('La respuesta llegó cortada. Prueba con un mensaje más corto.'); await recibir(s.text); }
  catch (e) { if (e?.code === 'not_granted') { S.sample = null; decir(`No diste permiso para usar ${IA} aquí. Puedes hacerlo a mano.`, true); } else decir(e?.code === 'rate_limited' ? `${IA_} no alcanza a contestar ahora. Espera un minuto y vuelve a intentar.` : e?.message || `${IA_} no contestó. Vuelve a intentar.`, true); }
  S.pensando = false; pintar();
}
async function recibir(texto) {
  let ps; try { ps = M.leerRespuestaIA(texto); } catch (e) { throw new Error(e.message || 'No se pudo leer la respuesta.'); }
  const no = [], citas = []; let si = 0, nada = '';
  for (const q of ps) {
    if (q?.tipo === 'nada') { nada = q.motivo || ''; continue; }
    if (q?.tipo === 'permiso') { const v = M.permisoNunca(d, q); if (v) no.push(`Descartado por tu permiso: «${v}».`); continue; }
    if (q?.tipo === 'sin_lugar') { no.push(`No supe dónde ponerlo: ${q.motivo || q.cita || ''}`); citas.push(q.cita); continue; }
    citas.push(q.cita); const p = M.ajustarPropuesta(q, d, S.texto, w); p.fuente = S.fuente; const mal = M.revisarPropuesta(p, d, S.texto, w, M.lista(d.propuestas).filter(x => x.estado === 'pendiente'));
    if (mal.length) { const cual = M.noEncontrado(p, mal); no.push(cual ? `«${M.limpio(p.cita)}». ${cual}` : `${M.TIPOS_IA[p.tipo]?.nombre || 'Propuesta'}: ${mal.join(' ')}`); continue; }
    await Almacen.crear('propuestas', { tipo: p.tipo, objetivo: p.objetivo || null, datos: p.datos, cita: p.cita, motivo: p.motivo || '', pregunta: p.pregunta || '', duda: p.duda || '', fuente: S.fuente, semana: w, estado: 'pendiente', cuando: new Date().toISOString() }); si++;
  }
  const fuera = M.sinCubrir(S.texto, citas).map(l => `La torre no propuso nada con esto: «${l}»`);
  S.aviso = { titulo: `${M.plural(si, 'propuesta', 'propuestas')} por decidir.` + (no.length ? ` ${no.length} no ${no.length === 1 ? "entró" : "entraron"}:` : si ? '' : ` ${IA_} no encontró nada que registrar.${nada ? ` Por qué: ${nada}` : ''}`) + (fuera.length ? ' Revisa si falta registrar algo.' : ''), no: [...no, ...fuera] };
  if (si) { S.respuesta = ''; } pintar();
}
const ETIQ = { indicador: 'Indicador', valor: 'Valor', refs: 'Toca', texto: 'Qué se vio', sentido: 'A favor o en contra', riesgo: 'Riesgo', senal_temprana: 'Señal temprana', respuesta: 'Qué haremos', dueno: 'Quién lo vigila', estado: 'Estado', nota: 'Qué lo demuestra', solicitud: 'Qué piden', quien_pide: 'Quién lo pide', impacto_alcance: 'Alcance', impacto_tiempo: 'Tiempo', impacto_costo: 'Costo', impacto_riesgo: 'Riesgo', impacto_valor: 'Valor', hito: 'Entrega', avance: 'Avance', semana_pronostico: 'Termina en la semana', decision: 'Qué se decidió', decide: 'Quién lo decidió', por_que: 'Por qué', gastado: 'Gastado hasta esa semana', concepto: 'En qué se gastó' };
const FORMA_IA = { medicion: 'mediciones', senal: 'senales', riesgo_nuevo: 'riesgos', riesgo_estado: 'riesgo_estado', supuesto_estado: 'supuesto_estado', cambio_nuevo: 'cambios', avance: 'avance', decision_nueva: 'decisiones' };
const CAMPOS_IA = p => p.tipo === 'gasto' ? ['gastado'] : M.TIPOS_IA[p.tipo].campos;
// de qué registro habla: sirve para decir su nombre y para avisar si hay dos propuestas sobre lo mismo
const sobreQue = p => p.objetivo || p.datos?.indicador || p.datos?.hito || '', deQue = p => { const t = sinPunto(String(p.datos?.concepto || p.datos?.solicitud || p.datos?.riesgo || p.datos?.decision || '')); return t.length > 90 ? t.slice(0, 90) + '…' : t; };
function planear(p) {
  try { const x = M.aplicarPropuesta(p, d, p.semana), est = M.TIPOS_IA[p.tipo].estados && p.tipo !== 'avance'; return { ...x, a: est ? M.estadoEn(x.antes, p.semana) : x.antes || {}, b: est ? x.despues.historia.at(-1) : x.despues }; } catch { return null; }
}
const cuandoLlego = p => String(d.mensajes?.[p.mensaje]?.cuando || p.cuando || '');
function tarjetaPropuesta(p) {
  const x = planear(p), v = (k, y) => { const z = y?.[k]; return M.vacio(z) ? '' : k === 'refs' ? refsTexto(z) : k === 'gastado' ? M.formato(z, '$') : k === 'estado' ? ESTADOS[z] || z : k === 'sentido' ? M.SENTIDO[z] || z : ['indicador', 'hito'].includes(k) ? nombreDe(z) : k === 'valor' ? M.formato(z, d.indicadores[p.datos.indicador]?.unidad) : String(z); };
  const que = sobreQue(p), coinciden = o => p.tipo === 'senal' && o.tipo === 'senal' && !!p.datos?.sentido && o.datos?.sentido === p.datos.sentido, luego = que ? M.lista(d.propuestas).filter(o => o.id !== p.id && o.estado !== 'rechazada' && o.mensaje !== p.mensaje && cuandoLlego(o) > cuandoLlego(p) && !coinciden(o) && (sobreQue(o) === que && o.tipo === p.tipo ? JSON.stringify(o.datos) !== JSON.stringify(p.datos) : o.tipo === 'senal' && (o.datos?.refs || []).includes(que))).concat(Object.values(d.mensajes || {}).filter(o => o.id !== p.mensaje && String(o.cuando || '') > cuandoLlego(p)).flatMap(o => (o.sueltas || []).filter(x => x.sobre === que).map(x => ({ fuente: `${o.asunto || 'Otro mensaje'}, de ${o.de || 'alguien del equipo'}`, cita: x.cita })))) : [], dudosa = !!p.duda || !!p.pregunta || !!luego.length;
  const otras = que ? M.lista(d.propuestas).filter(o => o.estado === 'pendiente' && o.id !== p.id && sobreQue(o) === que && o.tipo === p.tipo && o.semana === p.semana && !luego.includes(o)) : [], m = d.mensajes?.[p.mensaje];
  return h('li', { class: 'tarjeta ia' }, h('div', { class: 'cabeza' }, h('h3', {}, M.nombreIA(p, d) + (que ? `: ${nombreDe(que)}` : deQue(p) ? `: ${deQue(p)}` : '')), h('small', {}, p.fuente, ENTORNO.verMensaje?.(p))), h('blockquote', {}, p.cita), h('div', { class: 'entra' }, h('label', { for: 'sem-' + p.id }, 'Entra en la semana'), h('input', { id: 'sem-' + p.id, type: 'number', min: 0, max: tope(), valor: p.semana, onchange: e => { const n = Number(e.target.value); if (e.target.value === '' || !Number.isInteger(n) || n < 0 || n > tope()) { e.target.value = p.semana; return decir(`Escribe una semana entre 0 y ${tope()}.`, true); } intentar(() => Almacen.guardar('propuestas', p.id, { ...d.propuestas[p.id], semana: n }, { version: Almacen.version('propuestas', p.id) }), `Entrará en la semana ${n}.`); } })), p.motivo ? h('p', {}, p.motivo) : null,
    m?.ojo ? h('p', { class: 'nota' }, h('b', {}, 'Quién lo manda. '), `${m.direccion}. ${m.ojo} `, ENTORNO.conocer?.(m)) : null,
    p.duda ? h('p', { class: 'nota' }, h('b', {}, 'Revísalo antes. '), p.duda) : null, p.pregunta ? h('p', { class: 'nota' }, `Duda de ${IA}: ` + p.pregunta) : null,
    ENTORNO.sobreSemana?.(p, m) || null,
    luego.length ? h('p', { class: 'nota' }, h('b', {}, 'Un mensaje más reciente dice otra cosa. '), luego.map(o => `${o.fuente}: «${String(o.cita || '').slice(0, 160)}».`).join(' '), ' Revisa cuál vale antes de aprobar.') : null,
    otras.length ? h('p', { class: 'nota' }, h('b', {}, 'Hay otra propuesta sobre lo mismo. '), otras.map(o => `${o.fuente}: «${o.cita.slice(0, 120)}».`).join(' '), ' Compáralas antes de aprobar.') : null,
    p.tipo === 'gasto' ? h('p', {}, M.vacio(p.datos.monto) ? 'Falta el monto: revísalo y escríbelo tú.' : `Suma ${M.formato(M.numero(p.datos.monto, true).valor, '$')}${p.datos.concepto ? ` por ${p.datos.concepto}` : ''} a lo gastado: ${M.formato(x?.a?.gastado || 0, '$')} + ${M.formato(M.numero(p.datos.monto, true).valor, '$')} = ${M.formato(x?.b?.gastado, '$')}.`) : null,
    x && p.tipo === 'gasto' && M.vacio(p.datos.monto) ? null : x ? tabla([['Campo'], ['Hoy'], ['Quedaría']], CAMPOS_IA(p).filter(k => !['indicador', 'hito'].includes(k) && v(k, x.a) !== v(k, x.b)).map(k => [ETIQ[k] || k, v(k, x.a) || 'Nada', h('b', {}, v(k, x.b) || 'Nada')]), 'Antes y después') : h('p', { class: 'error' }, 'El registro que quería cambiar ya no existe.'),
    h('div', { class: 'fila' }, x && !dudosa && boton('Aprobar', () => conNombre(() => intentar(() => aprobar(p, x), 'Aprobado y guardado. Lo puedes deshacer en «Última decisión».')), 'chico fuerte'), x && boton(dudosa ? 'Revisar y aprobar' : 'Corregir y aprobar', () => corregir(p, x), dudosa ? 'chico fuerte' : 'chico'), boton('Rechazar', () => rechazar(p), 'chico')));
}
const sigueAbierta = p => { const ya = d.propuestas[p.id]; if (ya?.estado !== 'pendiente') throw new Error(ya ? `${ya.quien || 'Otra persona'} ya decidió esta propuesta: ${(NOMBRE_PROPUESTA[ya.estado] || ya.estado).toLowerCase()}. Tu cambio no se guardó.` : 'Esta propuesta ya no existe.'); };
const cerrarPropuesta = async (p, estado, por_que, grupo) => { sigueAbierta(p); return Almacen.guardar('propuestas', p.id, { ...d.propuestas[p.id], estado, quien: S.nombre, por_que: por_que || null, cerrada: new Date().toISOString(), grupo: grupo || nuevoGrupo() }, { version: Almacen.version('propuestas', p.id) }); };
const NOMBRE_PROPUESTA = { aprobada: 'Aprobada', corregida: 'Corregida y aprobada', rechazada: 'Rechazada' };
const deshacerPropuesta = p => { const x = p.grupo && M.lista(d.historial).find(y => y.grupo === p.grupo), vale = p.estado === 'rechazada' || (x && deGrupo(x).every(sigueIgual)); return vale ? boton('Deshacer', () => conNombre(() => intentar(() => p.estado === 'rechazada' ? reabrir(p).then(() => decir('La propuesta volvió a quedar por decidir.')) : deshacer(x))), 'chico', { 'aria-label': `Deshacer: ${p.cita}` }) : null; };
const yaDecididas = () => { const xs = M.lista(d.propuestas).filter(p => p.cerrada && p.estado !== 'pendiente').sort((a, b) => b.cerrada.localeCompare(a.cerrada)).slice(0, 8); return xs.length ? h('details', {}, h('summary', {}, 'Ya decididas'), h('ul', { class: 'lista' }, xs.map(p => h('li', {}, marca(p.estado === 'rechazada' ? 'no_aplica' : 'verde', NOMBRE_PROPUESTA[p.estado] || p.estado), h('div', {}, h('p', {}, `«${p.cita}»`), h('small', {}, [p.quien, p.por_que && `Motivo: ${p.por_que}`].filter(Boolean).join(' · '))), deshacerPropuesta(p))))) : null; };
const aprobar = (p, x, corregido) => Almacen.lote(() => aprobarYa(p, x, corregido));
async function aprobarYa(p, x, corregido) {
  sigueAbierta(p);
  const op = { quien: S.nombre, accion: `Aprobó: ${M.nombreIA(p, d).toLowerCase()}`, origen: 'ia', grupo: nuevoGrupo() }, fin = { ...x.despues, cita: p.cita, ...(x.col === 'decisiones' && x.antes === null && M.conRastro(null, {}, S.nombre)), ...(p.tipo === 'cambio_nuevo' && d.mensajes?.[p.mensaje]?.ojo ? { ojo: 'si' } : {}) };   // ojo: lo pidió alguien que nadie registró
  if (x.antes === null && !['medicion', 'avance', 'gasto'].includes(p.tipo)) await Almacen.crear(x.col, fin, op); else await Almacen.guardar(x.col, x.id, fin, op);
  await cerrarPropuesta(p, corregido ? 'corregida' : 'aprobada', null, op.grupo);
}
// Un gasto se corrige escribiendo este pago; el total solo si alguien lo tiene. Si no se sabe si el dinero sale o entra, se pregunta.
function corregirGasto(p, x) {
  const ojo = M.ojoDinero(p, d, ''), duda = ojo?.regresa || ojo?.entra, signo = v => v.va === 'regresa' ? -1 : 1;
  abrirForma({ forma: 'pago', sin: duda ? [] : ['va'], valores: { semana: p.semana, pago: M.vacio(p.datos.monto) ? null : M.numero(p.datos.monto, true).valor }, boton: 'Aprobar así', titulo: 'Revisar: ' + M.nombreIA(p, d).toLowerCase(),
    nota: v => [h('p', {}, `Dice el mensaje: «${p.cita}». ${[p.duda, p.pregunta].filter(Boolean).join(' ')}`), v.va === 'entra' ? h('p', {}, 'Si el dinero entra, no es un gasto del proyecto. Cierra esta ventana y rechaza la propuesta.') : h('p', { class: 'cuenta-pago' }, cuentaPago(v, signo(v)).dice)],
    revisar: v => v.va === 'entra' ? { va: 'Si entra, no se guarda como gasto. Cancela y rechaza la propuesta.' } : M.vacio(v.pago) === M.vacio(v.gastado) ? { pago: M.vacio(v.pago) ? 'Escribe cuánto fue este pago. Si el mensaje no lo dice, recházala o pregunta a quien lo mandó.' : 'Llena solo uno: este pago o el total.' } : cuentaPago(v, signo(v)).total < 0 ? { pago: 'Es más de lo que llevas gastado. Revisa el monto.' } : null,
    choca: v => cuentaPago(v, signo(v)).baja,
    alGuardar: async v => { const id = String(v.semana), y = { ...x, id, despues: { ...d.gasto[id], id, semana: v.semana, gastado: cuentaPago(v, signo(v)).total } }, cambio = y.despues.gastado !== x.despues.gastado || id !== x.id; await aprobar(p, y, cambio); return `${cambio ? 'Corregido' : 'Aprobado'} y guardado. Lo gastado hasta la semana ${id}: ${M.formato(y.despues.gastado, '$')}.`; } });
}
function corregir(p, x) {
  if (p.tipo === 'gasto') return corregirGasto(p, x);
  const f = FORMA_IA[p.tipo], est = /_estado$/.test(f);
  abrirForma({ forma: f, valores: x.b, boton: 'Aprobar así', titulo: 'Corregir: ' + M.TIPOS_IA[p.tipo].nombre.toLowerCase(), nota: `Dice el mensaje: «${p.cita}»${p.duda || p.pregunta ? `. Revisa esto: ${[p.duda, p.pregunta].filter(Boolean).join(' ')}` : ''}`,
    alGuardar: async v => { if (f === 'mediciones' && M.vacio(v.valor)) throw new Error('Falta el valor. Si el mensaje no lo dice, recházala o pregunta a quien lo mandó.'); const y = { ...x }, txt = z => M.vacio(z) ? '' : JSON.stringify(Array.isArray(z) ? z : String(z)), cambio = Object.keys(v).some(k => txt(v[k]) !== txt(x.b?.[k])); if (est) y.despues = { ...x.despues, historia: [...x.despues.historia.slice(0, -1), { ...x.b, ...v }] }; else { y.despues = { ...x.despues, ...v }; if (['mediciones', 'avance'].includes(f)) y.id = y.despues.id = `${v.semana}-${v.indicador || v.hito}`; } await aprobar(p, y, cambio); return cambio ? 'Corregido y guardado.' : 'Aprobado y guardado.'; } });
}
FORMAS.rechazo = { nombre: 'Rechazar la propuesta', campos: [{ c: 'por_que', t: '¿Por qué no?', tipo: 'largo', req: 1, ayuda: 'Si se repite, conviértelo en un permiso o una regla para ' + IA }] };
const rechazar = p => abrirForma({ forma: 'rechazo', boton: 'Rechazar', nota: `Dice el mensaje: «${p.cita}»`, alGuardar: x => cerrarPropuesta(p, 'rechazada', x.por_que).then(() => 'Rechazada. Nada cambió en la torre. Lo puedes deshacer en «Última decisión».') });

// ---------- Datos: traer, llevar, deshacer
async function copiar(t) { try { await navigator.clipboard.writeText(t); decir('Copiado.'); } catch { const a = h('textarea', { valor: t, class: 'solo-lector' }); document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); decir(ok ? 'Copiado.' : 'No se pudo copiar. Selecciona el texto y cópialo a mano.', !ok); } }
const hoyTexto = hoyMismo, nombreRespaldo = () => `respaldo-${M.llano(d.ficha.proyecto || 'torre').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-$/, '') || 'torre'}-${hoyTexto()}.json`;
function descargar() { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(Almacen.respaldo(w), null, 1)], { type: 'application/json' })), download: nombreRespaldo() }); document.body.append(a); a.click(); a.remove(); decir('Respaldo descargado.'); }
// Faro siempre se puede abrir, en las semanas que se usan en clase.
const FARO = [6, 7, 8, 12], verFaro = n => { if (!d.ficha.ejemplo) return reemplazarTodo(EJEMPLO.datos, 'Cargó el ejemplo de Faro', 'el ejemplo', n); ponSemana(n); ir('inicio'); };
const botonesFaro = () => FARO.map(n => boton('Semana ' + n, () => verFaro(n), 'chico' + (d.ficha.ejemplo && n === w ? ' fuerte' : ''), { 'aria-label': `Ver Faro en la semana ${n}` }));
// Lee el bloque y, si no se puede, dice qué tiene: no trae llaves, está cortado o tiene un error cerca de tal texto.
function leerBloque(t) {
  // Word cambia las comillas del bloque por curvas. Si solo hay curvas dentro de un texto, se quedan.
  const suyo = String(t).replace(/\u00a0/g, ' '), s = /^[^{]*\{\s*[\u201c\u201d]/.test(suyo) ? suyo.replace(/[\u201c\u201d]/g, '"') : suyo, a = s.indexOf('{');
  if (a < 0) return { mal: 'Ese texto no trae un bloque POS. El bloque empieza con una llave { y termina con otra }.' };
  let fondo = 0, dentro = false, fin = -1;
  for (let i = a; i < s.length; i++) { const c = s[i]; if (dentro) { if (c === '\\') i++; else if (c === '"') dentro = false; } else if (c === '"') dentro = true; else if (c === '{' || c === '[') fondo++; else if ((c === '}' || c === ']') && !--fondo) { fin = i; break; } }
  if (fin >= 0) try { return { j: JSON.parse(s.slice(a, fin + 1)) }; } catch { /* se explica abajo */ }
  const cola = s.trim().slice(-45).replace(/\s+/g, ' ');
  let lugar = null; try { JSON.parse(fin < 0 ? s.slice(a) : s.slice(a, fin + 1)); } catch (e) { const n = /position (\d+)/.exec(e.message); if (n) lugar = a + Number(n[1]); }
  if (fin < 0 && (lugar === null || lugar >= s.trimEnd().length - 1)) return { mal: `El bloque está cortado: le falta el final. Termina en «${cola}». Cópialo otra vez, completo.` };
  if (lugar === null) return { mal: 'El bloque tiene un error de escritura. Cópialo otra vez desde donde lo hiciste, sin cambiarle nada.' };
  return { mal: `El bloque tiene un error en el renglón ${s.slice(0, lugar).split('\n').length}, cerca de «${s.slice(Math.max(0, lugar - 30), lugar + 15).replace(/\s+/g, ' ').trim()}». Suele ser una coma o una comilla de más o de menos.` };
}
// Un bloque se puede leer y aun así venir con huecos: se dicen antes de traerlo, no después.
function huecosDeBloque(x) {
  const de = (filtro, dice) => { const n = M.lista(x.indicadores).filter(filtro).map(i => i.nombre || i.id); return n.length ? `${dice}: ${n.join(', ')}` : null; }, f = x.ficha;
  return [!f.proyecto && 'el nombre del proyecto', !f.decide && 'quién decide', !M.lista(x.indicadores).length && 'indicadores', de(i => i.linea_base === null, 'punto de partida'), de(i => i.meta === null, 'meta'), !M.lista(x.riesgos).length && 'riesgos (el pre-mortem)', !M.lista(x.supuestos).length && 'supuestos'].filter(Boolean);
}
function revisarBloque(t) {
  const leido = leerBloque(t); if (leido.mal) return decir(leido.mal, true);
  const j = leido.j;
  if (j.formato === 'torre-1' && j.datos) return reemplazarTodo(j.datos, 'Trajo un respaldo', 'este respaldo', Number.isInteger(j.semana) && j.semana >= 0 ? j.semana : undefined);
  if (!j.iniciativa && !j.exito && !j.acta) return decir('No reconozco este formato. Usa el bloque POS del Módulo 1 o un respaldo de esta torre.', true);
  try { const x = M.desdeBloque(j); if (d.ficha.columnas && !d.ficha.ejemplo) x.ficha = { ...x.ficha, columnas: d.ficha.columnas }; reemplazarTodo(x, 'Trajo el bloque POS', 'tu bloque POS', undefined, huecosDeBloque(x)); } catch (e) { decir('El bloque se leyó pero algo no cuadra: ' + e.message, true); }
}
function reemplazarTodo(datos, accion, que, semana, faltan = []) {
  const n = c => Object.keys(datos[c] || {}).length, hay = hayFicha() || M.lista(d.indicadores).length || M.lista(d.riesgos).length, trae = [['indicadores', 'indicador', 'indicadores'], ['riesgos', 'riesgo', 'riesgos'], ['supuestos', 'supuesto', 'supuestos'], ['hitos', 'entrega', 'entregas'], ['decisiones', 'decisión', 'decisiones']].filter(x => n(x[0])).map(x => M.plural(n(x[0]), x[1], x[2])).join(', ');
  FORMAS.reemplazo = { nombre: hay ? 'Reemplazar lo que hay' : 'Traer datos', campos: hay ? [{ c: 'seguro', t: 'Escribe REEMPLAZAR para confirmar', req: 1 }] : [], revisar: x => hay && String(x.seguro).trim().toUpperCase() !== 'REEMPLAZAR' ? { seguro: 'Escribe la palabra completa: REEMPLAZAR.' } : null };
  abrirForma({ forma: 'reemplazo', boton: hay ? 'Reemplazar' : 'Traer', nota: [`${trae ? `Trae ${trae}.` : 'Deja la torre vacía.'}${hay ? ` Lo que hay ahora se borra y queda ${que}. Primero guarda un respaldo de lo tuyo:` : ''}`, faltan.length ? h('div', { class: 'faltan' }, h('b', {}, 'Llega con huecos. Los puedes llenar después:'), h('ul', {}, faltan.map(x => h('li', {}, x[0].toUpperCase() + x.slice(1))))) : null, hay && h('div', { class: 'fila' }, ENTORNO.archivos && boton('Descargar respaldo', descargar, 'chico'), boton('Copiar respaldo', () => copiar(JSON.stringify(Almacen.respaldo(w))), 'chico'))], alGuardar: async () => { await Almacen.reemplazar(datos, { quien: S.nombre, accion, avance: (a, b) => { $('#aviso').className = 'aviso ver'; $('#aviso').textContent = `Guardando ${a} de ${b}…`; } }); recordarSemana(semana ?? null); S.bloque = ''; pintar(); ir('inicio'); return 'Listo.'; } });
}
const limpio = o => o ? JSON.stringify(Object.entries(o).filter(([k]) => k[0] !== '_').sort((a, b) => a[0] < b[0] ? -1 : 1)) : null;
const deGrupo = x => x.grupo ? M.lista(d.historial).filter(y => y.grupo === x.grupo) : [x], sigueIgual = x => limpio(x.coleccion === 'ficha' ? d.ficha : d[x.coleccion]?.[x.objetivo]) === limpio(x.despues);
const deshacer = async x => { await Almacen.lote(() => deshacerYa(x)); decir('Quedó como estaba.'); };
async function deshacerYa(x) {
  const es = deGrupo(x).sort((a, b) => b.cuando.localeCompare(a.cuando)), ps = x.grupo ? M.lista(d.propuestas).filter(p => p.grupo === x.grupo && p.estado !== 'pendiente') : [];
  if (!es.every(sigueIgual)) throw new Error('Este registro cambió después. Deshaz primero el cambio más reciente.');
  const grupo = nuevoGrupo();
  for (const y of es) { const op = { quien: S.nombre, accion: 'Deshizo: ' + y.accion.replace(/^Deshizo: /, ''), grupo }; if (y.antes) await Almacen.guardar(y.coleccion, y.objetivo, y.antes, op); else await Almacen.borrar(y.coleccion, y.objetivo, op); }
  for (const p of ps) await reabrir(p);
}
const reabrir = p => Almacen.guardar('propuestas', p.id, { ...d.propuestas[p.id], estado: 'pendiente', quien: null, por_que: null, cerrada: null, grupo: null }, { version: Almacen.version('propuestas', p.id) });
// La última decisión que sigue en pie: una propuesta aprobada o rechazada, un cambio resuelto, una decisión o un «¿Sirvió?».
function ultimaDecision() {
  const hs = M.lista(d.historial).filter(x => /^(Aprobó:|Cambio (aprobado|rechazado|pospuesto)|Agregó la decisión|Contestó )/.test(x.accion || '')).map(x => ({ cuando: x.cuando, texto: x.accion.replace('Agregó la decisión', 'Decisión registrada').replace(/^Aprobó: (.)/, (_, c) => 'Aprobaron una propuesta: ' + c), de: nombreHist(x), quien: x.quien, hacer: () => deshacer(x), vale: () => deGrupo(x).every(sigueIgual), peso: /^Cambio/.test(x.accion) ? 1 : 0 }));
  const ps = M.lista(d.propuestas).filter(p => p.estado === 'rechazada' && p.cerrada).map(p => ({ cuando: p.cerrada, texto: 'Rechazaron una propuesta', de: p.cita, quien: p.quien, hacer: () => reabrir(p).then(() => decir('La propuesta volvió a quedar por decidir.')), vale: () => true, peso: 0 }));
  const xs = [...hs, ...ps].sort((a, b) => b.cuando.localeCompare(a.cuando) || b.peso - a.peso); const i = xs.findIndex(x => x.vale()); return i < 0 ? null : { ...xs[i], anterior: i > 0 };
}
const notaDeshacer = () => { const x = ultimaDecision(); return x ? h('div', { class: 'nota ultima' }, h('p', {}, h('b', {}, x.anterior ? 'Última decisión que se puede deshacer. ' : 'Última decisión. '), `${x.texto}${x.de ? `: ${sinPunto(x.de)}` : ''}.${x.quien ? ` La anotó ${x.quien}.` : ''}`), boton('Deshacer', () => conNombre(() => intentar(x.hacer)), 'chico', { 'aria-label': 'Deshacer la última decisión' })) : null; };

// ---------- Armado de la página
// decir qué es cada columna de una tabla no es haber empezado el proyecto
const hayFicha = () => Object.keys(d.ficha).some(k => k !== 'id' && k !== 'columnas' && k[0] !== '_');
const vaciaTorre = () => !hayFicha() && !M.lista(d.indicadores).length && !M.lista(d.riesgos).length;
const queEsElBloque = () => h('details', {}, h('summary', {}, '¿Qué es el bloque POS?'), h('p', {}, 'Es tu acta del Módulo 1 escrita para que la torre la lea: un texto que empieza con una llave { y termina con otra }. Te lo dio tu chat de IA al cerrar el acta. Si ya no lo encuentras, escribe en ese mismo chat «vuelve a darme el bloque POS completo» y cópialo entero. Se ve así:'),
  h('pre', { class: 'carta' }, '{\n  "pos": "1",\n  "iniciativa": "Nombre del proyecto",\n  "exito": { "indicadores": [ … ] },\n  "premortem": [ "Riesgo 1", … ],\n  "acta": { "decide": "Quién patrocina", … }\n}'), h('p', { class: 'tenue' }, 'De ahí salen tus indicadores, riesgos, supuestos y lo que quedó fuera. ¿No tienes bloque? Usa «Empezar de cero» en Inicio.'));
function bienvenida() {
  return h('div', { class: 'bienvenida' }, h('h1', { tabindex: '-1' }, 'Tu torre está vacía'), h('p', { class: 'respuesta' }, 'Cada semana contesta cuatro preguntas: ¿vamos bien?, ¿qué viene?, ¿qué cambia? y ¿quién decide?'),
    h('div', { class: 'fila' }, boton('Traer mi bloque POS', () => { ir('datos'); setTimeout(() => $('#b-texto')?.focus(), 80); }, 'fuerte'), boton('Empezar de cero', () => editar('ficha', 'principal', { titulo: 'Tu proyecto' }))), queEsElBloque(),
    h('h2', {}, 'Ver el ejemplo de Faro'), h('p', { class: 'tenue' }, 'Un caso inventado para el curso. Elige en qué semana verlo.'), h('div', { class: 'fila' }, botonesFaro()));
}
// Una tarjeta que falla se avisa en su lugar y no tumba la página.
const tarjetasDe = (v, arriba) => TARJETAS.filter(t => t?.vista === v && !!t.arriba === !!arriba && typeof t.pintar === 'function').map(t => { try { const x = t.pintar(d, r, w, h); return x === null || x === undefined || x === false ? null : t.titulo ? seccion(t.titulo, null, x) : x; } catch (e) { return seccion(t.titulo || 'Tarjeta', null, h('p', { class: 'error', role: 'alert' }, `Esta tarjeta falló: ${e.message}`)); } });
// Las tarjetas con «arriba» van justo después del título.
const conArriba = ([titulo, ...lo], xs) => [titulo, ...xs, ...lo];
function pintar() {
  d = Almacen.datos; if (Almacen.modo === 'abriendo') return;
  if (S.semana !== null && S.semanaDe !== queProyecto()) { if (S.semanaDe && otroProyecto(S.semanaDe)) recordarSemana(null); else recordarSemana(S.semana); }
  w = Math.min(tope(), S.semana ?? semanaInicial()); document.body.dataset.semana = w; r = M.conHistoria(d, w);
  const foco = document.activeElement, fid = foco?.closest('#vista') && foco.id, sel = fid && 'selectionStart' in foco ? [foco.selectionStart, foco.selectionEnd] : null, f = d.ficha, n = tope(), pen = M.lista(d.propuestas).filter(p => p.estado === 'pendiente').length, sp = S.vista === 'patrocinador';
  document.body.classList.toggle('sin-marco', sp);
  $('#barra').replaceChildren(h('a', { class: 'nombre', href: '#inicio' }, 'Torre de control'), h('div', { class: 'semana', role: 'group', 'aria-label': 'Semana' }, boton('‹', () => ponSemana(w - 1), 'chico', { 'aria-label': 'Semana anterior', disabled: w <= 0 }), h('span', { 'aria-live': 'polite' }, h('b', {}, `Semana ${w}`), f.inicio ? h('small', {}, `cierra el ${M.fechaCorta(M.cierreSemana(f.inicio, w))}`) : null), boton('›', () => ponSemana(w + 1), 'chico', { 'aria-label': 'Semana siguiente', disabled: w >= n })),
    h('div', { class: 'quien' }, h('span', { class: 'guardado ' + Almacen.modo }, Almacen.modo === 'compartida' ? ENTORNO.base : 'Se guarda solo en este navegador'), boton(S.nombre || 'Pon tu nombre', () => abrirForma({ forma: 'nombre', valores: { quien: S.nombre }, alGuardar: async x => { S.nombre = x.quien; memoria.nombre(x.quien); pintar(); return `Listo, ${x.quien}.`; } }), 'texto')));
  $('#menu').replaceChildren(...VISTAS.map(([v, t]) => h('a', { href: '#' + v, 'aria-current': S.vista === v ? 'page' : null }, t, v === 'mensajes' && pen ? h('span', { class: 'cuenta', 'aria-label': `${pen} por decidir` }, pen) : null)));
  const aqui = $('#menu [aria-current]'); if (aqui) $('#menu').scrollLeft = aqui.offsetLeft - ($('#menu').clientWidth - aqui.offsetWidth) / 2 - $('#menu').offsetLeft;
  $('#ejemplo').hidden = !f.ejemplo || sp; $('#ejemplo-semanas').replaceChildren(...(f.ejemplo ? [h('span', {}, 'Ver Faro en la'), ...botonesFaro()] : []));
  $('#vista').replaceChildren(...[vaciaTorre() && !ENTORNO.libres.includes(S.vista) ? ENTORNO.rol === 'patrocinador' ? h('div', { class: 'vacia' }, h('h1', { tabindex: '-1' }, 'Todavía no hay nada que ver'), h('p', {}, 'El equipo no ha cargado su proyecto.')) : bienvenida() : conArriba([V[S.vista]()].flat(Infinity).filter(Boolean), tarjetasDe(S.vista, true)).concat(tarjetasDe(S.vista))].flat(Infinity).filter(Boolean));
  if (fid) { const e = document.getElementById(fid); e?.focus({ preventScroll: true }); if (sel && e?.setSelectionRange) try { e.setSelectionRange(...sel); } catch { } }
}
function navegar() { const v = ENTORNO.ruta.leer(); S.vista = ENTORNO.rol === 'patrocinador' ? 'patrocinador' : V[v] ? v : 'inicio'; if (Almacen.modo === 'abriendo') return; pintar(); scrollTo(0, 0); if (navegar.ya) $('#vista h1')?.focus({ preventScroll: true }); navegar.ya = true; }
addEventListener('hashchange', navegar);
addEventListener('keydown', e => {
  if (!cajon) return; if (e.key === 'Escape') return pedirCierre();
  if (e.key === 'Tab') { const fs = [...$('#cajon').querySelectorAll('button,input,textarea,select')].filter(x => !x.disabled && x.offsetParent), a = fs[0], b = fs.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
});
addEventListener('beforeunload', e => { if (cajon?.tocado) e.preventDefault(); });
(async () => {
  const lento = setTimeout(() => { if (Almacen.modo === 'abriendo') $('#vista').replaceChildren(h('p', { class: 'cargando', role: 'status' }, 'Sigue conectando con los datos compartidos. Puede tardar un minuto.')); }, 10000);
  await Almacen.abrir({ alCambiar: () => { clearTimeout(lento); if (!navegar.ya) navegar(); else pintar(); }, alFallar: e => { clearTimeout(lento); $('#vista').replaceChildren(h('div', { class: 'vacia', role: 'alert' }, h('h1', {}, 'No se abrieron los datos'), h('p', {}, e.message))); } });
  if (ENTORNO.sample) { S.sample = ENTORNO.sample; if (Almacen.modo !== 'abriendo') pintar(); }
  else if (window.claude?.use) { S.sample = await window.claude.use('sample').catch(() => null); if (Almacen.modo !== 'abriendo') pintar(); }
})().catch(e => { $('#vista').replaceChildren(h('div', { class: 'vacia', role: 'alert' }, h('h1', {}, 'La torre no abrió'), h('p', {}, e.message))); });
