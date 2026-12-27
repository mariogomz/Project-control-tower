// Núcleo de la torre conectada. Solo funciones puras: entran datos, salen datos.
// No conoce Google, Cloudflare ni la hoja; por eso el mismo archivo sirve en cualquiera de los dos.
// Usa Motor, que ya trae las reglas de la torre.
const Nucleo = (() => {
  const { vacio, limpio, llano, lista, numero, formato, plural } = Motor;
  const TOPE_TEXTO = 12000;
  const T = 't', N = 'n', B = 'b', J = 'j', R = 'r';

  // ---------- 1. Cómo se guarda cada registro en una tabla
  // t texto · n número · b sí/no · r lista de claves («R1, I2») · j estructura
  const ESQUEMA = {
    ficha: { id: T, proyecto: T, organizacion: T, equipo: T, sponsor: T, decide: T, vetos: T, pm: T, a: T, b: T, dentro: T, fuera: T, restricciones: T, inicio: T, moneda: T, semanas: N, presupuesto: N, semana_vista: N, condiciones_corte: J, versiones: J, ejemplo: B, columnas: J },
    indicadores: { id: T, nombre: T, tipo: T, unidad: T, sentido: T, linea_base: N, meta: N, ambar: N, rojo: N, cadencia_semanas: N, desde_semana: N, acumula: T, semana_meta: N, fuente: T, dueno: T, limites_movidos: J },
    mediciones: { id: T, semana: N, indicador: T, valor: N, fuente: T },
    riesgos: { id: T, riesgo: T, senal_temprana: T, probabilidad: N, impacto: N, semana_impacto: N, dueno: T, respuesta: T, estado: T, historia: J },
    supuestos: { id: T, supuesto: T, si_falla: T, prueba: T, semana_prueba: N, dueno: T, estado: T, historia: J },
    permisos: { id: T, accion: T, nivel: T, nota: T },
    decisiones: { id: T, semana: N, decision: T, decide: T, por_que: T, indicador: T, revisar: N, refs: R, sirvio: T, sirvio_semana: N, sirvio_nota: T, condicion: T, condicion_fecha: T, condicion_quien: T, condicion_cumplida: T, cita_correo: T, rastro: J },
    hitos: { id: T, hito: T, semana_plan: N, peso: N, dueno: T, criterio: T, prioridad: T, clave_externa: T },
    avance: { id: T, semana: N, hito: T, avance: N, estado: T, semana_pronostico: N },
    gasto: { id: T, semana: N, planeado: N, gastado: N },
    senales: { id: T, semana: N, refs: R, texto: T, fuente: T, sentido: T },
    cambios: { id: T, semana: N, solicitud: T, quien_pide: T, impacto_alcance: T, impacto_tiempo: T, impacto_costo: T, impacto_riesgo: T, impacto_valor: T, estado: T, decide: T, semana_decision: N, por_que: T, acta: T, ojo: T },
    peticiones: { id: T, semana: N, pido: T, a_quien: T, opciones: T, recomendacion: T, para_cuando: N, refs: R, dato: J, estado: T, decision: T, respuesta: T, semana_cierre: N, enviada: T, confirmada: T, si_no: T, vistas: J, confirmado: J, pasada: J },
    propuestas: { id: T, estado: T, semana: N, tipo: T, objetivo: T, cita: T, motivo: T, pregunta: T, duda: T, fuente: T, datos: J, mensaje: T, cuando: T, quien: T, por_que: T, cerrada: T, grupo: T },
    mensajes: { id: T, cuando: T, canal: T, de: T, direccion: T, ojo: T, asunto: T, texto: T, semana: N, estado: T, propuestas: N, detalle: T, intentos: N, peticion: T, sueltas: J, remite: T },
    avisos: { id: T, clave: T, sev: T, titulo: T, detalle: T, semana: N, cuando: T, estado: T, por: T },
    historial: { id: T, cuando: T, quien: T, accion: T, origen: T, coleccion: T, objetivo: T, grupo: T, antes: J, despues: J },
  };
  const COLS = Object.keys(ESQUEMA);
  const INVISIBLE = '\u200b';

  // Todo se escribe como texto. Así una fecha no se vuelve número ni «1.250,50» cambia según el país de la hoja.
  function numeroATexto(n) {
    if (typeof n !== 'number' || !Number.isFinite(n)) return '';
    for (const s of [String(n), `${n}0`]) if (numero(s).valor === n) return s;
    return n.toFixed(6);
  }
  function aCelda(v, tipo) {
    if (v === null || v === undefined) return '';
    let s;
    if (tipo === R && Array.isArray(v) && v.every(x => typeof x === 'string' && !/[,"[\]]/.test(x))) s = v.join(', ');
    else if (typeof v === 'number') s = numeroATexto(v);
    else if (typeof v === 'boolean') s = v ? 'sí' : 'no';
    else if (typeof v === 'object') s = JSON.stringify(v);
    else s = String(v);
    // un texto que empieza con «=» no debe convertirse en fórmula
    return /^[=+\-@']/.test(s) && tipo !== N ? INVISIBLE + s : s;
  }
  const dos = n => String(n).padStart(2, '0');
  function deCelda(c, tipo) {
    if (c === '' || c === null || c === undefined) return null;
    const fecha = Object.prototype.toString.call(c) === '[object Date]';
    if (fecha) return tipo === N ? null : `${c.getFullYear()}-${dos(c.getMonth() + 1)}-${dos(c.getDate())}`;
    if (tipo === N) return typeof c === 'number' ? c : numero(String(c)).valor;
    if (tipo === B) return c === true || /^(si|sí|true|verdadero|1)$/i.test(String(c).trim());
    const s = String(c).startsWith(INVISIBLE) ? String(c).slice(1) : String(c);
    if (tipo === J || (tipo === R && /^\s*\[/.test(s))) { try { return JSON.parse(s); } catch { return null; } }
    if (tipo === R) return s.split(/[,;\s]+/).map(x => x.trim()).filter(Boolean);
    return s;
  }
  // columnas que alguien agregó a mano se conservan como texto; si guardan una estructura, vuelve como estructura
  function deCeldaLibre(c) {
    const s = deCelda(c, T);
    if (typeof s === 'string' && /^[[{]/.test(s)) { try { return JSON.parse(s); } catch { /* era texto */ } }
    return s;
  }
  const tipoDe = (col, campo) => ESQUEMA[col]?.[campo] || null;
  const leerCampo = (col, campo, celda) => tipoDe(col, campo) ? deCelda(celda, tipoDe(col, campo)) : deCeldaLibre(celda);
  const escribirCampo = (col, campo, valor) => aCelda(valor, tipoDe(col, campo));
  // huella del contenido: si no coincide con la guardada, alguien cambió la fila en la hoja
  function huella(col, obj) {
    const s = Object.keys(obj).filter(k => !k.startsWith('_') && k !== 'id' && !vacio(obj[k])).sort().map(k => `${k}=${escribirCampo(col, k, obj[k])}`).join('|');
    let a = 5381, b = 52711;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 ^ c) >>> 0; }
    return a.toString(36) + b.toString(36);
  }
  // clave de una fila que alguien agregó a mano
  function idNatural(col, obj, mapa) {
    if (col === 'mediciones') return !vacio(obj.semana) && obj.indicador ? `${obj.semana}-${obj.indicador}` : null;
    if (col === 'avance') return !vacio(obj.semana) && obj.hito ? `${obj.semana}-${obj.hito}` : null;
    if (col === 'gasto') return vacio(obj.semana) ? null : String(obj.semana);
    return Motor.siguienteId(col, mapa);
  }

  // ---------- 2. En qué semana estamos
  // el gasto planeado de semanas que no han llegado es plan: solo lo ya gastado cuenta como captura
  const ultimaCaptura = d => Math.max(0, ...[...lista(d.mediciones), ...lista(d.avance), ...Motor.gastoReal(d)].map(x => +x.semana || 0));
  function semanaActual(d, hoy) {
    const f = d.ficha || {}, con = ultimaCaptura(d);
    if (f.ejemplo) return f.semana_vista ?? con;
    const s = vacio(f.inicio) ? 0 : Motor.semanaDe(f.inicio, hoy);
    return Math.max(con, Math.min(Math.max(vacio(f.inicio) ? 0 : 1, s || 0), f.semanas ? Motor.semanasEn(f) : s || 1));
  }
  function semanaDeFecha(d, fecha, hoy) {
    const f = d.ficha || {};
    if (f.ejemplo || vacio(f.inicio) || vacio(fecha)) return semanaActual(d, hoy);
    return Math.max(1, Math.min(Motor.semanaDe(f.inicio, String(fecha).slice(0, 10)), f.semanas ? Motor.semanasEn(f) : 999));
  }

  // ---------- 3. La IA (Gemini), con el formato que comparten casi todos los proveedores:
  // para usar otro se cambian esta dirección, la llave y elegirModelos
  const RAIZ_IA = 'https://generativelanguage.googleapis.com/v1beta/openai';
  const pedirModelos = llave => ({ url: `${RAIZ_IA}/models`, metodo: 'get', cabeceras: { Authorization: `Bearer ${llave}` } });
  function elegirModelos(respuesta) {
    const m = (respuesta?.data || []).map(x => String(x.id).replace(/^models\//, ''));
    const version = n => { const v = n.match(/^gemini-(\d+(?:\.\d+)?)-/); return v ? Number(v[1]) : 0; };
    const de = re => m.filter(n => re.test(n)).sort((a, b) => version(b) - version(a));
    const firmes = de(/^gemini-\d+(\.\d+)?-flash$/), ligeros = de(/^gemini-\d+(\.\d+)?-flash-lite$/), prueba = de(/^gemini-.*flash.*preview/).filter(n => !/image|tts|live|audio/.test(n));
    // el último de respaldo: si el mejor está saturado se intenta con otro
    return [...new Set([firmes[0], ligeros[0], firmes[1], prueba[0]].filter(Boolean))].slice(0, 3);
  }
  function pedirIA({ modelo, texto, llave, json = true }) {
    return { url: `${RAIZ_IA}/chat/completions`, metodo: 'post', cabeceras: { Authorization: `Bearer ${llave}`, 'Content-Type': 'application/json' },
      cuerpo: JSON.stringify({ model: modelo, messages: [{ role: 'user', content: texto }], ...(json ? { response_format: { type: 'json_object' } } : {}) }) };
  }
  // error de la IA con lo que hay que hacer: reintentar, cambiar de modelo o pedir otra llave
  function errorIA(mensaje, mas) { return Object.assign(new Error(mensaje), { ia: true, reintentar: false, ...mas }); }
  function leerIA(estado, cuerpo) {
    let j = null; try { j = JSON.parse(cuerpo); if (Array.isArray(j)) j = j[0]; } catch { /* se explica abajo */ }
    if (estado !== 200) {
      const m = String(j?.error?.message || '').slice(0, 200);
      if (estado === 429) throw errorIA('La IA llegó al límite de uso gratuito por ahora. La torre vuelve a intentar sola.', { reintentar: true, limite: true });
      if (estado === 404) throw errorIA('Ese modelo de IA ya no existe. La torre busca otro.', { reintentar: true, modelo: true });
      if (/api.?key|API_KEY|credential/i.test(m) || estado === 401 || estado === 403) throw errorIA('La llave de la IA no funciona. Crea otra en Google AI Studio y guárdala en el menú de la hoja.', { llave: true });
      if (estado >= 500) throw errorIA('El servicio de IA está saturado. La torre vuelve a intentar sola.', { reintentar: true, limite: true });
      throw errorIA(`La IA no aceptó la petición (${estado}). ${m}`.trim());
    }
    const c = j?.choices?.[0], fin = String(c?.finish_reason || ''), t = String(c?.message?.content || '').trim(), niega = c?.message?.refusal || /filter|safety/i.test(fin);
    if (!t) throw errorIA(niega ? 'La IA se negó a leer este mensaje. Léelo tú y regístralo a mano.' : 'La IA contestó vacío.', { reintentar: !niega });
    if (fin === 'length') throw errorIA('La respuesta de la IA llegó cortada. La torre vuelve a intentar.', { reintentar: true });
    return t;
  }

  // ---------- 4. Mensajes que llegan
  // correos y teléfonos se tapan antes de mandar el texto a la IA
  function tapar(texto) {
    return String(texto || '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[correo]')
      // un correo escrito para que no lo reconozcan: «tomas . ledesma (arroba) correo . com»
      .replace(/(?<![\w.])[\w+-]{1,64}(?:(?:\.| \. )[\w+-]{1,64}){0,5} ?(?:[([{] ?(?:arroba|at) ?[)\]}]|(?<= )arroba(?= )|@) ?[\w-]{1,64}(?:(?:\.| \. | punto | ?[([]punto[)\]] ?)[\w-]{1,64}){0,4}(?:\.| \. | punto | ?[([]punto[)\]] ?)[a-z]{2,}\b/gi, '[correo]')
      .replace(/\b[a-z]{4}[ .-]{0,3}\d{6}[ .-]{0,3}[hm][a-z]{2}[b-df-hj-np-tv-z]{3}[ .-]{0,3}[a-z0-9] ?\d\b/gi, '[CURP]')
      .replace(/(?<![a-zñ&\d])([a-zñ&]{3,4})([ .-]{0,3})\d\d(\d\d)(\d\d)([ .-]{0,3})([a-z\d]{3})(?![a-z\d])/gi, (m, letras, s1, mes, dia, s2, homo, lugar, todo) => {
        const guiones = /-/.test(s1) && /-/.test(s2), folio = /^(fol|pol|sin|exp|ref|ord|req|doc|num|caso|lote|cot|fact|guia|tick|inc|clave)$/i.test(letras) || /(folio|p[oó]liza|siniestro|expediente|contrato|factura|pedido|ticket|orden|clave)\W{0,12}$/i.test(todo.slice(Math.max(0, lugar - 25), lugar));
        return !(s1 + s2) || folio || +mes < 1 || +mes > 12 || +dia < 1 || +dia > 31 || !/\d/.test(homo) || !/[a-z]/i.test(homo) || !guiones && (letras !== letras.toUpperCase() || homo !== homo.toUpperCase()) ? m : '[RFC]';
      })
      .replace(/\b[a-z]{4}\d{6}[hm][a-z]{5}[a-z0-9]\d\b/gi, '[CURP]').replace(/\b[a-zñ&]{3,4}\d{6}[a-z0-9]{3}\b/gi, '[RFC]')
      .replace(/(?<![\d.,$])\d(?:[ -]?\d){15,18}(?![\d.,]\d|\d)/g, '[tarjeta o cuenta]')
      .replace(/\b(nss|imss|seguro social)(\D{0,25})\d(?:[ -]?\d){10}\b/gi, '$1$2[número de seguro social]')
      .replace(/(\$\s*)?\+?\(?\d[\d\s().-]{6,}\d/g, (m, pesos, lugar, todo) => { const n = m.replace(/\D/g, '').length, antes = todo.slice(Math.max(0, lugar - 25), lugar), esTel = !/(expediente|folio|p[oó]liza|siniestro|contrato|factura|pedido|cuenta|ticket|registro)\W{0,12}$/i.test(antes) && (/^\+/.test(m) || n >= 10 && n <= 13 || /\b(tel|cel|whats|llam|marca)[a-zé]*\W{0,12}$/i.test(antes)); return pesos || n < 8 || n > 15 || /^\s*\d{4}-\d{2}-\d{2}\s*$/.test(m) ? m : esTel ? '[teléfono]' : '[número tapado]'; });
  }
  function sinHtml(t) {
    return String(t || '').replace(/<(style|script)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, '\n').replace(/<\/t[dh]>/gi, '\t').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  }
  const REENVIO = /^\s*(-{3,}|_{5,})?\s*(forwarded message|mensaje reenviado|mensaje original|original message)\s*-*\s*$/im;
  function limpiarCorreo({ asunto = '', de = '', cuerpo = '', conocidos = [] }) {
    let t = String(cuerpo).replace(/\r\n?/g, '\n').replace(/\u200b/g, '');
    const reenviado = /^\s*(rv|fwd?|fw|reenv\w*|tr)\s*:/i.test(asunto), respuesta = /^\s*(re|resp)\s*:/i.test(asunto) && !reenviado;
    if (!reenviado) {
      // en una respuesta solo importa lo nuevo, no el hilo que viene citado abajo
      const cortes = [/^\s*(El|On)\b[^\n]{5,200}\n?[^\n]{0,120}(escribi[oó]|wrote)\s*:\s*$/im, /^\s*_{10,}\s*$/m, respuesta ? /^\s*(De|From)\s*:[^\n]+\n\s*(Enviado|Sent|Fecha|Date)\s*:/im : null, respuesta ? REENVIO : null].filter(Boolean);
      for (const c of cortes) { const m = t.match(c); if (m && m.index >= 0 && t.slice(0, m.index).trim()) t = t.slice(0, m.index); }
      const sinCitas = t.split('\n').filter(l => !/^\s*>/.test(l)).join('\n');
      if (sinCitas.trim()) t = sinCitas;
    }
    const firma = t.search(/^-- ?$/m); if (firma > 0) t = t.slice(0, firma);
    t = t.replace(/^\s*(Enviado desde mi|Sent from my|Obtener Outlook para|Get Outlook for)[^\n]*$/gim, '').replace(/\[cid:[^\]]+\]/g, '').replace(/<https?:[^>\s]+>/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    const direccion = (String(de).match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/) || [''])[0].toLowerCase(), ficha = conocidos.find(x => x.correo === direccion);
    const nombre = String(de).replace(/<[^>]*>/g, '').replace(/"/g, '').trim();
    const quien = (ficha?.nombre && (!nombre || nombre.includes('@')) ? ficha.nombre : nombre) || direccion || 'alguien';
    // el nombre de un correo lo escribe quien lo manda: si coincide con alguien conocido pero la dirección es otra, se avisa
    const doble = direccion && !ficha && conocidos.find(x => x.nombre && x.correo && mismo(x.nombre, nombre));
    const ojo = doble ? `Dice ser ${doble.nombre}, pero escribe desde otra dirección. Confírmalo antes de aprobar.` : direccion && conocidos.length && !ficha ? 'Nadie registró esta dirección en el equipo.' : '';
    let autor = quien;
    if (reenviado) { const m = t.match(/^\s*\*?(?:De|From)\s*:\*?\s*([^\n<\[]+)/im); if (m && limpio(m[1])) autor = limpio(m[1]).replace(/["*]/g, ''); }
    const cortado = t.length > TOPE_TEXTO; if (cortado) t = t.slice(0, TOPE_TEXTO);
    return { texto: t, de: /^[^\s@]+@[^\s@]+$/.test(autor) ? autor.split('@')[0] : tapar(autor), direccion, ojo, asunto: limpio(asunto), reenviado, respuesta, cortado };
  }
  // Respuesta al correo que pide datos: «82» si pidió uno, o «Citas a tiempo: 82» por renglón si pidió varios. No hace falta IA.
  const ASUNTO_DATO = /\[Torre\] (?:Falta el dato: (.+)|Faltan \d+ datos)/i;
  const SOLO_NUMERO = /^[^a-z]*\d[\d.,\s]*(%|mil|m|mdp|mxn|pesos|puntos?|dias?|horas?|hrs?|h|minutos?|min)?$/i;
  function respuestaDirecta(d, { asunto, texto }) {
    const m = String(asunto || '').match(ASUNTO_DATO); if (!m) return null;
    const frases = [], propuestas = [];
    const mete = (ind, v) => {
      const valor = limpio(v).replace(/[.!]$/, '');
      if (!ind || valor.length > 24 || !SOLO_NUMERO.test(llano(valor)) || numero(valor).valor === null) return false;
      const f = `Respuesta a «Falta el dato: ${ind.nombre}»: ${valor}`; frases.push(f);
      propuestas.push({ tipo: 'medicion', objetivo: '', datos: { indicador: ind.id, valor }, cita: f, motivo: 'Es la respuesta al dato que pidió la torre.', pregunta: '' });
      return true;
    };
    const lineas = String(texto || '').split('\n').map(limpio).filter(Boolean);
    if (m[1] && lineas.length) mete(lista(d.indicadores).find(i => mismo(i.nombre, m[1])), lineas[0]);
    if (!propuestas.length) for (const l of lineas) { const x = l.replace(/^[-•*]\s*/, '').match(/^(.{2,80}?)\s*[:=]\s*(.+)$/); if (x) mete(lista(d.indicadores).find(i => mismo(i.nombre, x[1].replace(/\(.*?\)/g, '')) || llano(i.id) === llano(x[1])), x[2]); }
    return propuestas.length ? { texto: frases.join('\n'), propuestas } : null;
  }
  const SE_ARREPIENTE = /\b(me arrepent|me arrepient|cambie de (opinion|idea|parecer)|siempre no\b|mejor no\b|ya no (quiero|va|autorizo|apruebo|estoy)|retiro (mi|la|lo)|cancel[aeo]|echamos para atras|no es lo que (dije|decidi|autorice|aprobe))/;
  const COMUNES = new Set('para antes hasta cuando semana proyecto porque desde entre sobre tiene tener puede hacer sigue seguir esperar decision decidir aprobar aprobamos aprobarlo cambio cambiar equipo costo tiempo como dice acta ahora todavia mismo menos mayor correo mensaje opcion respuesta estamos queremos necesitamos'.split(' '));
  const distintivas = p => new Set(llano(`${p.pido} ${p.opciones || ''}`).split(/[^a-z0-9]+/).filter(x => x.length > 4 && !COMUNES.has(x) && !/^\d+$/.test(x)));
  const porPalabras = (ps, texto) => { const t = new Set(llano(texto).split(/[^a-z0-9]+/)), xs = ps.map(p => ({ p, n: [...distintivas(p)].filter(x => t.has(x)).length })).sort((a, b) => b.n - a.n); return xs[0]?.n >= 2 && xs[0].n > (xs[1]?.n || 0) ? xs[0].p : null; };
  // Qué letra eligió. Si nombra varias, o dice que no a la única que nombra, no se adivina.
  function letraDe(texto, opciones) {
    const t = String(texto || '').trim(), hay = Motor.opcionesDe(opciones).map(o => o.letra), si = new Set(); let m;
    if ((m = /^\W*(?:opci[oó]n\s+)?([a-h])(?=\s*(?:[.,;:)!-]|$))/i.exec(t))) si.add(m[1].toUpperCase());
    for (const m of t.matchAll(/(^|[^a-záéíóúñü])(?:opci[oó]n|la|elijo|elegimos|va|escojo|prefiero|por)\s+(?:([A-H])(?![\wáéíóúñü])|([a-h])(?=\s*(?:[.,;:)!]|$)))/gi)) {
      const l = m[2] || m[3]; if (l !== l.toUpperCase() && !/opci[oó]n/i.test(m[0])) continue;
      if (!/\b(no|tampoco|ni)\b[^.,;\n]{0,24}$/i.test(t.slice(0, m.index + 1))) si.add(l.toUpperCase()); else si.add('no ' + l.toUpperCase());
    }
    const van = [...si].filter(x => x.length === 1); return van.length === 1 && !si.has('no ' + van[0]) && hay.includes(van[0]) ? van[0] : null;
  }
  // La primera fecha que diga un texto. Sin año, la siguiente a partir de hoy.
  function fechaEn(texto, hoy) {
    const t = llano(texto), MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const x = /\b(\d{1,2})(?:o|ro)? de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre)(?:,? (?:de |del )?(\d{4}))?|\b(\d{4}-\d{1,2}-\d{1,2})\b|\b(\d{1,2}[/.-]\d{1,2}[/.-]\d{4})\b/.exec(t); if (!x) return '';
    if (x[4] || x[5]) return fechaIso(x[4] || x[5]);
    const mes = MES.indexOf(x[2].replace('setiembre', 'septiembre')) + 1, con = a => `${a}-${String(mes).padStart(2, '0')}-${x[1].padStart(2, '0')}`; if (+x[1] < 1 || +x[1] > 31) return '';
    if (x[3]) return con(x[3]); const a = +String(hoy || '').slice(0, 4); return !a ? '' : con(a) >= String(hoy).slice(0, 10) ? con(a) : con(a + 1);
  }
  // «Sí, pero solo si…»: la condición con sus palabras y la fecha que puso, para que no se registre como un sí a secas
  function condicionDe(texto, hoy) {
    const t = String(texto || '').replace(/\r/g, '').replace(/([^\n])\n(?!\n)/g, '$1 '), m = /(^|[^a-záéíóúñü])((?:s[oó]lo|solamente|[uú]nicamente) (?:si|cuando)|siempre (?:y cuando|que)|sujet[oa]s? a|con la condici[oó]n|a condici[oó]n|condicionad[oa]s? a|a menos que)(?![a-záéíóúñü])/i.exec(t); if (!m) return null;
    const desde = t.slice(m.index + m[1].length), fin = /[.!?](?=\s|$)|\n/.exec(desde);
    return { frase: limpio(fin ? desde.slice(0, fin.index) : desde).slice(0, 300), fecha: fechaEn(desde, hoy) };
  }
  // Un correo puede contestar dos peticiones. Con dos palabras propias de otra se avisa. Solo se cuenta como respuesta a la otra si el correo la separa («Techo: …»), dice que contesta las dos o se arrepiente de ella.
  const palabrasDe = t => llano(t).split(/[^a-z0-9]+/).filter(Boolean), clavesDe = p => distintivas({ pido: `${p.pido}${(p.refs || []).includes('dinero') ? ' techo dinero presupuesto' : ''}` });
  const frasesDe = t => String(t || '').split(/(?<=[.;!?])\s+|\n+/).map(x => x.trim()).filter(Boolean), rotuloDe = f => /^\W*([^:]{3,50}):/.exec(f)?.[1] || '';
  function otrasPeticiones(d, m) {
    const propia = d.peticiones[m.peticion]; if (!m.peticion) return [];
    const suyas = new Set(propia ? distintivas(propia) : []), claves = new Set(propia ? clavesDe(propia) : []), t = new Set(palabrasDe(m.texto)), rotulos = new Set(frasesDe(m.texto).flatMap(f => palabrasDe(rotuloDe(f)))), dos = /\b(l[ao]s (dos|tres)|amb[ao]s)( (peticiones|preguntas|decisiones|consultas|cosas))?\s*([.,:;!\n]|$)/.test(llano(m.texto)), usadas = new Set(), xs = [];
    // entre las ya decididas, la palabra es de la más reciente que la use; una de una semana posterior al correo (las trae el ejemplo) no se pudo contestar
    const luego = p => !p.enviada && !vacio(m.semana) && +p.semana > +m.semana;
    for (const p of lista(d.peticiones).filter(p => p.id !== m.peticion && p.estado !== 'cerrada' && !luego(p)).sort((a, b) => (b.estado === 'abierta') - (a.estado === 'abierta') || (+b.semana_cierre || 0) - (+a.semana_cierre || 0))) {
      const n = [...distintivas(p)].filter(x => !suyas.has(x) && t.has(x)), k = [...clavesDe(p)].filter(x => !claves.has(x) && t.has(x) && !usadas.has(x)), nombrada = [...k, ...n.filter(x => !usadas.has(x))].some(x => rotulos.has(x)) || (dos && k.length > 0) || (n.length >= 2 && p.estado !== 'abierta' && SE_ARREPIENTE.test(llano(m.texto)));
      if (nombrada || (n.length >= 2 && p.estado === 'abierta')) { xs.push({ ...p, nombrada }); [...k, ...n].forEach(x => usadas.add(x)); }
    }
    return xs;
  }
  // Lo que el correo dice de esta petición. Las frases que no hablan de ninguna valen para todas y van al final.
  function parteDe(d, p, m) {
    const otras = otrasPeticiones(d, m); if (!otras.length) return String(m.texto || '');
    const ps = [d.peticiones[m.peticion], ...otras].filter(Boolean), solo = (q, f) => [...f(q)].filter(x => !ps.some(o => o.id !== q.id && f(o).has(x))), unicas = ps.map(q => [q.id, new Set([...solo(q, clavesDe), ...solo(q, distintivas)])]), mias = [], comunes = []; let de = '';
    const quien = ws => unicas.filter(([, u]) => ws.some(x => u.has(x))).map(x => x[0]);
    for (const f of frasesDe(m.texto)) { const r = quien(palabrasDe(rotuloDe(f))), q = r.length ? r : quien(palabrasDe(f)); if (q.length) de = q.length === 1 ? q[0] : ''; if (!de) comunes.push(f); else if (de === p.id) mias.push(r.length === 1 ? f.replace(/^[^:]*:\s*/, '') : f); }
    return [...mias, ...comunes].join(' ');
  }
  const respuestasDe = (d, p) => lista(d.mensajes).filter(m => m.estado === 'respuesta').map(m => m.peticion === p.id ? m : !otrasPeticiones(d, m).some(q => q.nombrada && q.id === p.id) ? null : { ...m, cruza: true, ...(!Motor.mismaPersona(p.a_quien, d.peticiones[m.peticion]?.a_quien) && { remite: 'otra' }) }).filter(Boolean).sort((a, b) => String(a.cuando).localeCompare(String(b.cuando)));
  // Lo que llegó cuando la decisión ya estaba registrada y nadie ha atendido
  const tardias = (d, p) => p.estado === 'abierta' ? [] : respuestasDe(d, p).filter(m => p.vistas ? !p.vistas.includes(m.id) && (!m.cruza || (+m.semana || 0) >= (+p.semana_cierre || 0)) : p.confirmada && String(m.cuando) > String(p.confirmada));
  // Lo que se copia del correo a la decisión: sus palabras, recortadas
  const citaDe = m => limpio(m?.texto).slice(0, 600);
  // Quién lo mandó: a quien se le preguntó, alguien conocido o alguien que nadie registró
  const remiteDe = m => m.remite || (m.ojo ? 'desconocida' : 'pedida');

  // ¿Es la respuesta de quien decide? Vale contestar el correo que pide la decisión, cualquier otro correo de la torre, o escribir uno nuevo si hay algo pendiente.
  function esRespuesta(d, m) {
    const abiertas = lista(d.peticiones).filter(p => p.estado !== 'cerrada'), asunto = String(m.asunto || '');
    if (/\[Torre\] (Necesitamos|Registramos|Se corrigió) tu decisión:/.test(asunto)) { const p = [...abiertas, ...lista(d.peticiones)].find(p => asunto.includes(limpio(p.pido).slice(0, 60))); if (p) return { peticion: p.id }; }
    // «me arrepiento» en un correo nuevo, sin contestar el de la torre: se busca entre lo que ya se le preguntó y se cerró
    if (m.patrocina && !/\[Torre\]/.test(asunto) && SE_ARREPIENTE.test(llano(`${asunto}. ${m.texto}`))) { const p = porPalabras(lista(d.peticiones).filter(p => p.enviada), `${asunto} ${m.texto}`); if (p) return { peticion: p.id }; }
    if (!m.patrocina || (!abiertas.length && !/\[Torre\]/.test(asunto))) return null;
    const palabras = t => new Set(llano(t).split(/[^a-z0-9]+/).filter(x => x.length > 3)), suyas = palabras(asunto.replace(/\[Torre\].*/, '') + ' ' + m.texto);
    const puntos = abiertas.map(p => ({ p, n: [...palabras(`${p.pido} ${p.opciones} ${p.recomendacion || ''}`)].filter(x => suyas.has(x)).length })).sort((a, b) => b.n - a.n);
    if (/\[Torre\]/.test(asunto)) return { peticion: abiertas.length === 1 ? abiertas[0].id : puntos[0]?.n > (puntos[1]?.n || 0) ? puntos[0].p.id : '' };
    return puntos[0].n >= 2 && puntos[0].n > (puntos[1]?.n || 0) ? { peticion: puntos[0].p.id } : null;
  }
  const fuenteDe = m => limpio(({ correo: 'Correo', slack: 'Slack', teams: 'Teams', tabla: 'Tabla de trabajo', envio: 'Tabla recibida', jira: 'Jira', pegado: 'Mensaje', web: 'Conexión' }[m.canal] || m.canal) + (m.de ? ` de ${m.de}` : '') + (m.cuando ? `, ${/^\d{4}-\d\d-\d\d/.test(m.cuando) ? Motor.fechaCorta(String(m.cuando).slice(0, 10)) : m.cuando}` : ''));

  // De qué registro habla un mensaje, por las palabras de su nombre: solo si uno gana claro. Es una sugerencia para el formulario; la persona elige.
  function sobreQuienHabla(d, texto) {
    const raices = t => new Set(llano(t).split(/[^a-z0-9]+/).filter(x => x.length > 3 && !COMUNES.has(x)).map(x => x.slice(0, 7))), t = raices(texto);
    const xs = ['hitos', 'riesgos', 'supuestos', 'indicadores'].flatMap((c, i) => lista(d[c]).map(x => { const q = [...raices(x.hito || x.riesgo || x.supuesto || x.nombre)], n = q.filter(z => t.has(z)).length; return { id: x.id, i, n, parte: q.length ? n / q.length : 0 }; }))
      .filter(x => x.n >= 3 || (x.n >= 2 && x.parte >= 0.5) || (x.n === 1 && x.parte === 1)).sort((a, b) => b.n - a.n || b.parte - a.parte || a.i - b.i);
    const [a, b] = xs; return a && !(b && b.n === a.n && b.parte === a.parte && b.i === a.i) ? a.id : '';
  }

  // Revisa lo que propuso la IA. Lo que no pasa se devuelve con su razón, para que nada desaparezca en silencio.
  function proponer(d, mensaje, propuestas, w, ahora) {
    const buenas = [], malas = [], sueltas = [], vetos = [], citas = [], ya = lista(d.propuestas); let nada = '';
    for (let p of Array.isArray(propuestas) ? propuestas.slice(0, 40) : []) {
      if (!p || typeof p !== 'object') continue;
      citas.push(String(p.cita || ''));
      if (p.tipo === 'sin_lugar') { if (limpio(p.motivo || p.cita)) sueltas.push({ que: limpio(p.motivo || p.cita).slice(0, 240), cita: limpio(p.cita || '').slice(0, 300) }); continue; }
      if (p.tipo === 'permiso') { const v = Motor.permisoNunca(d, p); if (v) vetos.push(v); continue; }
      if (p.tipo === 'nada') { nada = limpio(p.motivo || ''); continue; }
      if (typeof p.datos !== 'object' || !p.datos) p.datos = {};
      if (typeof p.datos.refs === 'string') p.datos.refs = p.datos.refs.split(/[,;\s]+/).filter(Boolean);
      let porque; try { p = Motor.ajustarPropuesta(p, d, mensaje.texto, w); porque = Motor.revisarPropuesta(p, d, mensaje.texto, w, [...ya, ...buenas]); } catch { porque = ['La propuesta llegó mal formada.']; }
      // coincide con lo que hay, pero desmiente una propuesta que sigue esperando: que quien la apruebe lo sepa
      const sobre = p.objetivo || p.datos.hito || '', choca = porque.length === 1 && /ya tiene: no cambiaría nada/.test(porque[0]) && sobre && ya.find(o => o.estado === 'pendiente' && o.tipo === p.tipo && o.mensaje !== mensaje.id && (o.objetivo || o.datos?.hito) === sobre && JSON.stringify(o.datos) !== JSON.stringify(p.datos));
      if (choca) sueltas.push({ que: `Contradice una propuesta que sigue por decidir, sobre «${Motor.nombresDe(d)[sobre] || sobre}». Según este mensaje, la torre ya está al día.`, cita: limpio(p.cita || '').slice(0, 300), sobre });
      else if (Motor.noEncontrado(p, porque)) sueltas.push({ que: limpio(p.cita).slice(0, 300), cita: '', pide: Motor.noEncontrado(p, porque) });
      else if (porque.length) malas.push({ tipo: Motor.TIPOS_IA[p.tipo]?.nombre || 'Propuesta', por: porque.join(' ') });
      else buenas.push({ tipo: p.tipo, objetivo: String(p.objetivo || ''), datos: p.datos, cita: String(p.cita), motivo: String(p.motivo || ''), pregunta: String(p.pregunta || ''), duda: String(p.duda || ''), fuente: mensaje.fuente || fuenteDe(mensaje), semana: w, estado: 'pendiente', cuando: ahora, ...(mensaje.id ? { mensaje: mensaje.id } : {}) });
    }
    const ordenes = Motor.traeOrdenes(mensaje.texto || '');
    if (ordenes) for (const p of buenas) p.duda = ['El mensaje trae instrucciones para la torre, no solo información. Confirma que esto de verdad pasó.', p.duda].filter(Boolean).join(' ');
    return { buenas, malas, nada, sueltas, omitidas: Motor.sinCubrir(mensaje.texto, citas), ordenes, vetos: [...new Set(vetos)] };
  }
  // ¿Queda algo por registrar a mano? Los renglones que la IA pasó por alto solo cuentan si el mensaje sí traía algo para la torre.
  const faltaAlgo = m => !!m?.sueltas?.length && (m.estado === 'leido' || m.sueltas.some(x => !x.omitida));
  // lo suelto de un mensaje, dicho para un correo o un canal
  function renglonesSueltos(m) {
    const l = lista(m.sueltas), om = l.filter(x => x.omitida), f = ` (${fuenteDe(m)})`;
    return [...l.filter(x => !x.omitida).map(x => (x.pide ? `«${x.que}». ${x.pide}` : `${x.que}${x.cita && llano(x.cita) !== llano(x.que) ? ` «${x.cita}»` : ''}`) + f), ...om.slice(0, 3).map(x => `La torre no propuso nada con esto: «${x.que}»${f}`), ...(om.length > 3 ? [`Y ${plural(om.length - 3, 'renglón más', 'renglones más')} de ese mensaje${f}`] : [])];
  }
  // Dónde quedaron las palabras de un mensaje después de aprobar lo que propuso: los registros que salieron de él y las frases que copiaron.
  const LIBRES = { senales: ['texto'], riesgos: ['riesgo', 'senal_temprana', 'respuesta'], cambios: ['solicitud', 'impacto_alcance', 'impacto_tiempo', 'impacto_costo', 'impacto_riesgo', 'impacto_valor'], decisiones: ['decision', 'por_que'] };
  function huellas(d, id) {
    const ps = lista(d.propuestas).filter(p => p.mensaje === id), frases = new Set(), quedan = {}, junta = t => { const x = limpio(t); if (x.length >= 12 && x !== 'Texto borrado') frases.add(x); };
    const nace = {}, notas = {};   // registros que nacieron del mensaje; notas de estado que salieron de él
    for (const p of ps) { junta(p.cita); for (const c of ['nota', ...Object.values(LIBRES).flat()]) if (typeof p.datos?.[c] === 'string') junta(p.datos[c]); }
    for (const h of lista(d.historial)) if (h.grupo && ps.some(p => p.grupo === h.grupo)) {
      const k = `${h.coleccion}/${h.objetivo}`;
      if (LIBRES[h.coleccion] && !h.antes && h.despues) { nace[k] = 1; for (const c of LIBRES[h.coleccion]) junta(h.despues[c]); }
      const antes = new Set((h.antes?.historia || []).map(x => `${x.semana}|${x.nota}`)); for (const n of h.despues?.historia || []) if (h.antes && !antes.has(`${n.semana}|${n.nota}`)) { (notas[k] ||= []).push(n.semana); junta(n.nota); }
    }
    const mira = o => typeof o === 'string' ? [...frases].some(f => limpio(o).includes(f)) : !!o && typeof o === 'object' && Object.values(o).some(mira);
    for (const c of COLS) if (!['ficha', 'mensajes', 'propuestas', 'historial', 'avisos'].includes(c)) for (const x of lista(d[c])) {
      const k = `${c}/${x.id}`, { cita, cita_correo, ...resto } = x; if (nace[k] || notas[k]?.some(s => (x.historia || []).some(n => n.semana === s)) || mira(resto)) quedan[k] = { col: c, id: x.id, dice: limpio(LIBRES[c]?.map(z => x[z]).find(Boolean) || x.supuesto || x.pido || x.nombre || x.hito || '').slice(0, 90) };
    }
    return { frases: [...frases].sort((a, b) => b.length - a.length), nace, notas, quedan: Object.values(quedan) };
  }
  // El mismo registro sin esas palabras. Semana, número, estado y responsable se quedan.
  function sinHuellas(o, col, id, z, nada = 'Texto borrado') {
    const k = `${col}/${id}`, quita = v => typeof v === 'string' ? z.frases.reduce((t, f) => limpio(t).includes(f) ? limpio(t).split(f).join(nada) : t, v) : Array.isArray(v) ? v.map(quita) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, quita(b)])) : v;
    if (!o) return o; const x = quita(o);
    if (z.nace[k]) for (const c of LIBRES[col]) if (!vacio(x[c])) x[c] = nada;
    if (z.notas[k] && Array.isArray(x.historia)) x.historia = x.historia.map(n => z.notas[k].includes(n.semana) && n.nota ? { ...n, nota: nada } : n);
    return x;
  }
  // La frase con la que alguien de fuera se queja. Un cliente molesto nunca termina en «Nada que registrar».
  function quejaDeFuera(texto) {
    const Q = /\b(condusef|profeco|me quejo|(quiero|voy a|vamos a) quejar(me|nos)|((mi|una|esta|otra|nuestra) queja)|queja formal|reclamacion(es)?|reclamo formal|(voy|vamos|procederemos|tendre que|tendremos que) a? ?demandar(los|les)?|(interpon|presentar|levantar)[a-z]* (una |la )?(denuncia|demanda|queja)|(mi|mis|nuestro|nuestros) abogad[oa]s?|en redes sociales|(quiero|voy a|vamos a) cancelar|cancelar mi|(cambiarme|cambiarnos) (de|a)|pesimo servicio|nadie me (contesta|responde|resuelve|ayuda|atiende|da respuesta))\b/;
    const z = String(texto || '').replace(/^Asunto:\s*/i, '').split(/\n|(?<=[.!?])\s+/).map(limpio).find(x => Q.test(llano(x)));
    return z ? z.slice(0, 300) : '';
  }

  // ---------- 5. Tablas: el backlog, los bloqueos o las mediciones que ya viven en Excel, Planner o Jira
  function leerTabla(texto) {
    const t = String(texto || '').replace(/\r\n?/g, '\n').replace(/^\ufeff/, '').trim();
    if (!t) return [];
    const primera = t.split('\n')[0], cuenta = s => primera.split(s).length - 1;
    if (/^\s*\|/.test(primera)) return t.split('\n').filter(l => /^\s*\|/.test(l) && !/^[\s|:-]+$/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(limpio));
    const sep = cuenta('\t') ? '\t' : cuenta(';') >= cuenta(',') && cuenta(';') ? ';' : cuenta(',') ? ',' : '\t';
    const filas = []; let fila = [], campo = '', dentro = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (dentro) { if (c === '"') { if (t[i + 1] === '"') { campo += '"'; i++; } else dentro = false; } else campo += c; }
      else if (c === '"' && !campo) dentro = true;
      else if (c === sep) { fila.push(campo); campo = ''; }
      else if (c === '\n') { fila.push(campo); filas.push(fila); fila = []; campo = ''; }
      else campo += c;
    }
    fila.push(campo); filas.push(fila);
    return filas.map(f => f.map(x => limpio(x))).filter(f => f.some(Boolean));
  }
  const COLUMNAS = {
    entregas: {
      hito: ['item', 'entrega', 'hito', 'tarea', 'actividad', 'historia', 'historia de usuario', 'titulo', 'title', 'task', 'task name', 'nombre de la tarea', 'nombre de tarea', 'summary', 'resumen', 'entregable', 'elemento', 'nombre'],
      dueno: ['dueno', 'responsable', 'asignado a', 'assigned to', 'owner', 'asignado', 'assignee', 'persona asignada', 'quien'],
      semana_plan: ['semana', 'semana plan', 'semana planeada', 'para la semana', 'sprint'],
      fecha: ['vencimiento', 'fecha de vencimiento', 'fecha limite', 'due date', 'fecha', 'fecha compromiso', 'compromiso', 'fecha comprometida', 'fecha de entrega', 'fecha estimada', 'para cuando', 'plazo', 'fecha de fin', 'fecha fin', 'end date'],
      fecha_fin: ['fecha de finalizacion', 'completed date', 'date completed', 'completed at', 'fecha de cierre', 'fecha real'],
      peso: ['esfuerzo', 'peso', 'puntos', 'story points', 'tamano'],
      avance: ['avance', '% avance', '% completado', 'porcentaje completado', 'progreso %', 'percent complete', '% complete', '%'],
      estado: ['estado', 'status', 'progreso', 'progress', 'estatus', 'columna', 'bucket name', 'nombre del deposito'],
      prioridad: ['moscow', 'prioridad', 'priority'],
      criterio: ['criterio de hecho', 'criterio', 'definicion de hecho', 'definition of done', 'dod', 'criterio de aceptacion'],
      clave_externa: ['clave', 'key', 'id', 'id. de tarea', 'id de tarea', 'id. de la tarea', 'id de la tarea', 'task id', 'issue key', 'identificador'],
      valor: ['valor', 'value', 'impacto'],
    },
    riesgos: {
      riesgo: ['riesgo', 'bloqueo', 'bloqueador', 'impedimento', 'blocker', 'risk', 'problema', 'descripcion del bloqueo', 'descripcion'],
      dueno: ['dueno', 'responsable', 'owner', 'asignado a', 'quien', 'quien lo resuelve'],
      probabilidad: ['probabilidad', 'probability', 'p'], impacto: ['impacto', 'impact', 'i', 'severidad'],
      senal_temprana: ['senal temprana', 'senal', 'alerta temprana', 'disparador', 'como lo vemos venir'],
      respuesta: ['respuesta', 'mitigacion', 'plan', 'accion', 'siguiente paso', 'plan de respuesta', 'escalamiento', 'escalar a'],
      fecha: ['fecha', 'fecha limite', 'para cuando', 'vencimiento'], semana_impacto: ['semana', 'semana de impacto'], estado: ['estado', 'status', 'estatus'],
    },
    mediciones: { indicador: ['indicador', 'kpi', 'metrica', 'medida'], semana: ['semana', 'sem', 'week'], valor: ['valor', 'dato', 'resultado', 'medicion', 'value'], fuente: ['fuente', 'source', 'origen'] },
    supuestos: {
      supuesto: ['supuesto', 'supuestos', 'hipotesis', 'assumption'], si_falla: ['si falla', 'si no se cumple', 'si es falso', 'consecuencia'],
      prueba: ['prueba', 'como se prueba', 'como lo probamos', 'validacion', 'test'], semana_prueba: ['semana de prueba', 'semana'], fecha: ['fecha de prueba', 'fecha', 'para cuando'], dueno: ['dueno', 'responsable', 'owner', 'quien'],
    },
    gasto: { semana: ['semana', 'sem', 'week'], planeado: ['planeado', 'gasto planeado', 'planeado acumulado', 'presupuesto', 'presupuestado', 'plan', 'planned', 'budget'], gastado: ['gastado', 'gasto', 'gasto real', 'gastado acumulado', 'real', 'ejercido', 'spent', 'actual'] },
  };
  const LLAVE = { entregas: 'hito', riesgos: 'riesgo', mediciones: 'indicador', supuestos: 'supuesto', gasto: 'semana' };
  const encabezado = x => llano(x).replace(/[*:¿?]/g, '').replace(/\s+/g, ' ').trim();
  // Excel ancho: una fila por indicador y una columna por semana («Semana 1», «S2», «3»)
  // Un número solo («3») es una semana si el renglón dice «Indicador» o cuenta seguido (1, 2, 3…): si no, es un dato, como la probabilidad de un riesgo
  function deAncho(filas) {
    const cab = filas[0].map(encabezado), solos = cab.filter(c => /^\d{1,3}$/.test(c)).map(Number), enOrden = solos.every((n, i) => !i || n === solos[i - 1] + 1), seguidos = solos.length > 2 && enOrden;
    // «Indicadores», «KPIs»… también nombran la columna; «Nombre» es de cualquier lista, y solo cuenta con semanas al lado
    const k = cab.findIndex((c, i) => i < 3 && (COLUMNAS.mediciones.indicador.includes(c) || ['indicadores', 'kpis', 'metricas', 'medidas'].includes(c) || !i && enOrden && ['nombre', 'nombre del indicador'].includes(c)));
    const sem = cab.map(c => (c.match(k >= 0 || !cab[0] || seguidos ? /^(?:semana|sem|week|s|w)?\s*(\d{1,3})$/ : /^(?:semana|sem|week|s|w)\s*(\d{1,3})$/) || [])[1]);
    if (sem.filter(Boolean).length < 2) return null; const c = k >= 0 ? k : sem[0] ? -1 : 0; if (c < 0) return null;
    return [['Indicador', 'Semana', 'Valor'], ...filas.slice(1).flatMap(f => sem.map((s, i) => s && !vacio(f[i]) ? [f[c], s, f[i]] : null).filter(Boolean))];
  }
  // Los encabezados pueden venir debajo de un título: se buscan en los primeros diez renglones
  // «mapas» es lo que el equipo dijo de sus propias columnas (ficha.columnas): manda sobre los nombres que la torre conoce
  function reconocerTabla(filas, mapas) {
    const n = Math.min(filas.length, 10);
    for (let i = 0; i < n; i++) { const m = mapaPara(filas[i], mapas), t = m && tablaDesde(filas.slice(i), m); if (t) return { ...t, fila: i }; }
    // debajo de un renglón igual de lleno ya no hay títulos, hay datos: ahí no se busca una tabla de semanas
    const lleno = f => f.filter(x => limpio(x)).length;
    for (let i = 0; i < n; i++) { const t = tablaDesde(i ? filas.slice(i) : filas); if (t && (!i || Object.keys(t.usa).length > 1) && !(t.ancha && filas.slice(0, i).some(f => lleno(f) >= lleno(filas[i])))) return { ...t, fila: i }; }
    return null;
  }
  // Cómo se llama cada columna para recordarla: su título. Sin título, su lugar; si se repite, con su número
  function titulosDe(fila) { const van = {}; return lista(fila).map((x, i) => { const t = encabezado(x).slice(0, 60) || `columna ${i + 1}`; van[t] = (van[t] || 0) + 1; return van[t] > 1 ? `${t} (${van[t]})` : t; }); }
  // El mapa sirve si las columnas son casi las mismas con que se hizo: quitar o agregar una no lo rompe, y otra tabla no lo toma prestado
  function mapaPara(fila, mapas) {
    const ts = titulosDe(fila), con = ts.filter((_, i) => limpio(fila[i])); let mejor = null;
    for (const m of Array.isArray(mapas) ? mapas : []) {
      if (!COLUMNAS[m?.tipo] || !m.cols || !ts.some(t => m.cols[t] === LLAVE[m.tipo])) continue;
      const suyas = Object.keys(m.cols), juntas = suyas.filter(t => ts.includes(t)).length, parecido = juntas / new Set([...suyas, ...con]).size;
      if (parecido >= 0.6 && (!mejor || parecido > mejor.parecido)) mejor = { parecido, m };
    }
    return mejor && mejor.m;
  }
  // Para preguntar «¿qué es cada columna?»: su título, un ejemplo de lo que trae y lo que parece ser. Solo propone: la persona decide
  const PARECE = {
    entregas: { hito: /tarea|entrega|actividad|oportunidad|proyecto|articulo|asunto|tema|caso|pedido|ticket|concepto|pendiente|article|post|task|item|deal|project|name|title|nombre/, dueno: /respons|vendedor|encargad|asesor|ejecutiv|autor|lider|asignad|writer|author|owner|assign|lead|who/, fecha: /cierre|vence|limite|entrega|compromiso|fecha|due|deadline|publish|launch|date/, estado: /etapa|fase|estado|estatus|situacion|stage|status|state|phase/, avance: /avance|progres|complet|done|%/, peso: /puntos|esfuerzo|horas|points|effort|hours/, prioridad: /priorid|urgenc|priority/, clave_externa: /folio|clave|codigo|^id\b|^no\.?$|^#$|\bkey\b/ },
    riesgos: { riesgo: /riesgo|problema|bloqueo|risk|issue|blocker/, dueno: /respons|encargad|owner|assign/ },
    supuestos: { supuesto: /supuesto|hipotesis|creemos|assumption|hypothesis/, dueno: /respons|encargad|owner|assign/ }, mediciones: { indicador: /indicador|metrica|kpi|metric/, valor: /valor|dato|resultado|value/ }, gasto: { semana: /semana|week/, planeado: /plane|presup|plan|budget/, gastado: /gast|real|ejercid|spent|actual/ },
  };
  function columnasDe(filas, mapas, tipo) {
    const t = reconocerTabla(filas, mapas), lleno = f => lista(f).filter(x => limpio(x)).length, ancho = Math.max(0, ...filas.slice(0, 10).map(lleno));
    const fila = t && !t.ancha ? t.fila : Math.max(0, filas.slice(0, 10).findIndex(f => lleno(f) >= ancho * 0.6)), cab = filas[fila] || [], es = tipo || t?.tipo || 'entregas', abajo = filas.slice(fila + 1), de = i => abajo.map(f => limpio(f[i])).filter(Boolean);
    const titulos = titulosDe(cab), usa = t && !t.ancha && t.tipo === es ? { ...t.usa } : {}, libre = i => !Object.values(usa).includes(i), nombres = cab.map(encabezado);
    if (!Object.keys(usa).length) {
      const cabe = (campo, i) => { const v = de(i)[0]; return !v ? true : /^fecha/.test(campo) ? !!fechaIso(v, '2000-01-01') : campo === 'avance' ? /^[\d.,]+\s*%?$/.test(v) : campo === LLAVE.entregas ? !/^[\d.,$%\s/-]+$/.test(v) : true; };
      const pon = (campo, si) => { if (usa[campo] === undefined) { const i = nombres.findIndex((c, k) => c && libre(k) && si(c) && cabe(campo, k)); if (i >= 0) usa[campo] = i; } };
      for (const [campo, ns] of Object.entries(COLUMNAS[es])) if (camposDe(es).some(c => c[0] === campo)) pon(campo, c => ns.includes(c));
      for (const [campo, re] of Object.entries(PARECE[es])) pon(campo, c => re.test(c));
    }
    return { tipo: es, fila, ancha: !!t?.ancha, cols: titulos.map((titulo, i) => ({ titulo, dice: limpio(cab[i]) || `Columna ${i + 1}`, muestra: (de(i)[0] || '').slice(0, 60), valores: [...new Set(de(i))], campo: Object.keys(usa).find(c => usa[c] === i) || '' })).filter((c, i) => limpio(cab[i]) || c.muestra) };
  }
  // Lo que se puede contestar en cada tipo de tabla; el primero es el que no puede faltar
  const camposDe = tipo => Object.keys(COLUMNAS[tipo]).filter(c => !(tipo === 'entregas' && c === 'valor')).map(c => [c, c === 'hito' ? 'entrega' : c === 'riesgo' ? 'riesgo' : c === 'fecha' && tipo !== 'entregas' ? 'fecha' : c === 'clave_externa' ? 'clave o folio' : NOMBRE_CAMPO[c]]).map(([c, n]) => [c, n[0].toUpperCase() + n.slice(1)]);
  // Lo que se guarda: qué es cada título y qué quiere decir cada estado. Solo los estados que la torre no entendía igual por su cuenta
  function mapaDe(tipo, cols, estados = {}) {
    const dichos = Object.fromEntries(Object.entries(estados).map(([t, e]) => [llano(t), e]).filter(([t, e]) => t && ESTADOS_TABLA[e] && estadoDeTrabajo(t) !== e).slice(0, 30));
    return { tipo, cols: Object.fromEntries(cols.map(c => [c.titulo, c.campo || ''])), ...(tipo === 'entregas' && Object.keys(dichos).length ? { estados: dichos } : {}) };
  }
  // El mapa nuevo va primero y reemplaza al que tenía los mismos títulos. Se guardan los últimos doce
  function recordarMapa(mapas, m) { const de = x => Object.keys(x?.cols || {}).sort().join('|'); return [m, ...(Array.isArray(mapas) ? mapas : []).filter(x => x?.cols && de(x) !== de(m))].slice(0, 12); }
  // Qué falta para que las columnas elegidas sirvan; '' si ya sirven
  function revisarColumnas(tipo, campos) {
    const n = c => (camposDe(tipo).find(x => x[0] === c) || [])[1], falta = [LLAVE[tipo], ...(tipo === 'mediciones' ? ['semana', 'valor'] : [])].filter(c => !campos.includes(c)), dos = campos.find((c, i) => c && campos.indexOf(c) !== i);
    if (falta.length) return `Falta decir qué columna es: ${falta.map(n).join(', ')}.`;
    if (dos) return `Dos columnas dicen ser «${n(dos)}». Deja una.`;
    return tipo === 'gasto' && !campos.includes('planeado') && !campos.includes('gastado') ? 'Falta decir qué columna es el dinero planeado o el gastado.' : '';
  }
  function tablaDesde(filas, mapa) {
    const ancho = mapa ? null : deAncho(filas); if (ancho) filas = ancho;
    let mejor = null;
    for (const [tipo, campos] of Object.entries(COLUMNAS)) {
      if (mapa && tipo !== mapa.tipo) continue;
      const usa = {}, cab = filas[0].map(encabezado), ts = mapa ? titulosDe(filas[0]) : [], dicha = i => !!mapa && mapa.cols[ts[i]] !== undefined;
      if (mapa) ts.forEach((t, i) => { const c = mapa.cols[t]; if (c && campos[c] && usa[c] === undefined) usa[c] = i; });
      for (const [campo, nombres] of Object.entries(campos)) if (usa[campo] === undefined) for (const n of nombres) { const i = cab.indexOf(n); if (i >= 0 && !dicha(i) && !Object.values(usa).includes(i)) { usa[campo] = i; break; } }
      if (usa[LLAVE[tipo]] === undefined || (tipo === 'mediciones' && (usa.valor === undefined || usa.semana === undefined)) || (!mapa && tipo === 'entregas' && (cab.some(c => /^(correo|email|e-mail|telefono|puesto|cargo)/.test(c)) || Object.keys(usa).length < 2)) || (tipo === 'gasto' && usa.planeado === undefined && usa.gastado === undefined)) continue;
      if (tipo === 'entregas' && !mapa) {
        if (usa.fecha === undefined && usa.fecha_fin !== undefined) { usa.fecha = usa.fecha_fin; delete usa.fecha_fin; }
        // «Progreso» puede traer un estado o un porcentaje: se mira lo que trae
        const p = cab.findIndex(c => c === 'progreso' || c === 'progress'), v = p < 0 ? [] : filas.slice(1).map(f => limpio(f[p])).filter(Boolean);
        if (usa.avance === undefined && v.length && v.every(x => /^[\d.,]+\s*%?$/.test(x))) { usa.avance = p; if (usa.estado === p) delete usa.estado; }
      }
      const puntos = Object.keys(usa).length + (tipo === 'mediciones' ? 5 : 0) + (tipo === 'supuestos' ? 1 : 0) + (tipo === 'riesgos' ? 0.5 : 0);
      if (!mejor || puntos > mejor.puntos) mejor = { tipo, usa, puntos, ancha: !!ancho, recordada: !!mapa, bloqueos: tipo === 'riesgos' && /bloque|block|imped/.test(cab[usa.riesgo]), columnas: Object.entries(usa).map(([c, i]) => [limpio(filas[0][i]) || `Columna ${i + 1}`, NOMBRE_CAMPO[c] || c]), sinUsar: filas[0].filter((_, i) => limpio(filas[0][i]) && !Object.values(usa).includes(i)) };
    }
    if (!mejor) return null;
    mejor.filas = filas.slice(1).map(f => Object.fromEntries(Object.entries(mejor.usa).map(([c, i]) => [c, limpio(f[i])]))).filter(f => f[LLAVE[mejor.tipo]]);
    // Lo que el equipo dijo que significan sus estados: «Ganada» es Hecha
    if (mapa?.estados && mejor.tipo === 'entregas') for (const f of mejor.filas) { const e = mapa.estados[llano(f.estado)]; if (ESTADOS_TABLA[e]) f.estado_es = e; }
    if (mejor.tipo === 'entregas') {
      // 0.45 en una columna de porcentaje es 45 %: así lo guarda Excel. Con fechas 01/18/2027 en la columna, 01/05/2027 también es mes/día
      const suelto = f => f.avance && !/%/.test(f.avance) ? numero(f.avance).valor : null, partes = mejor.filas.map(suelto).filter(n => n !== null), todo = partes.some(n => n > 0) && partes.every(n => n >= 0 && n <= 1);
      const fechas = mejor.filas.flatMap(f => [f.fecha, f.fecha_fin]).filter(Boolean), mesDia = fechas.some(x => /^\d{1,2}\/(1[3-9]|[23]\d)\//.test(x)) && !fechas.some(x => /^(1[3-9]|[23]\d)\/\d/.test(x));
      for (const f of mejor.filas) {
        const n = suelto(f); if (n !== null && ((n > 0 && n < 1) || (todo && n <= 1))) f.avance = `${Math.round(n * 1000) / 10}%`;
        if (mesDia) for (const c of ['fecha', 'fecha_fin']) if (f[c]) f[c] = f[c].replace(/^(\d{1,2})\/(\d{1,2})\//, '$2/$1/');
      }
    }
    return mejor;
  }
  const ESTADOS_TABLA = { por_hacer: 'Pendiente', en_curso: 'En curso', bloqueado: 'Bloqueada', hecho: 'Hecha' };
  function estadoDeTrabajo(t) {
    const x = llano(t);
    if (!x || /cancel|perdid|perdio|aplaz|pospuest|descart|rechaz|inactiv/.test(x)) return '';
    if (/^casi |incomplet|parcial/.test(x)) return 'en_curso';
    if (/bloque|block|imped|deteni|atorad|on hold|en espera/.test(x)) return 'bloqueado';
    if (/^(no |sin |not |por )|pendiente|to ?do|backlog|nuevo|new|open|abiert/.test(x)) return 'por_hacer';
    if (/hech|done|complet|termin|cerrad|closed|list[oa]|entregad|finaliz|resuelt|resolved/.test(x)) return 'hecho';
    if (/curso|progres|proceso|doing|revision|review|haciendo|avance|activ|started/.test(x)) return 'en_curso';
    return '';
  }
  // 2027-01-18, 18/01/2027, 18/01/27, 1/18/2027 (si no puede ser día/mes), 18-ene-27, 18 de enero de 2027 y el número con que Excel guarda una fecha.
  // Sin año solo se entiende si se sabe cuándo empieza el proyecto. Lo demás regresa vacío: no se adivina.
  const MESES = [['enero', 'january'], ['febrero', 'february'], ['marzo', 'march'], ['abril', 'april'], ['mayo', 'may'], ['junio', 'june'], ['julio', 'july'], ['agosto', 'august'], ['septiembre', 'setiembre', 'september'], ['octubre', 'october'], ['noviembre', 'november'], ['diciembre', 'december']];
  const mesDe = x => MESES.findIndex(n => n.some(y => y.startsWith(x))) + 1;
  function fechaIso(t, inicio) {
    const s = llano(limpio(t)).replace(/^(lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday)[.,]?\s+/, ''); let m;
    const arma = (y, me, di) => {
      if (!y) { if (!/^\d{4}-/.test(inicio || '')) return ''; const desde = new Date(Date.parse(inicio.slice(0, 10)) - 45 * 864e5).toISOString().slice(0, 10), a = Number(desde.slice(0, 4)), una = arma(String(a), me, di); return una && una < desde ? arma(String(a + 1), me, di) : una; }
      y = Number(y.length === 2 ? '20' + y : y); const x = new Date(Date.UTC(y, me - 1, di)); return x.getUTCMonth() === me - 1 && x.getUTCDate() === Number(di) ? `${y}-${dos(me)}-${dos(di)}` : '';
    };
    if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) return arma(m[1], m[2], m[3]);
    if (/^\d{5}([.,]\d+)?$/.test(s) && +s.slice(0, 5) > 36525 && +s.slice(0, 5) < 73051) return new Date((+s.slice(0, 5) - 25569) * 864e5).toISOString().slice(0, 10);
    if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/) || s.match(/^(\d{1,2})\/(\d{1,2})$/))) { let [, a, b, y] = m; if (+b > 12 && +a <= 12) [a, b] = [b, a]; return arma(y, b, a); }
    if ((m = s.match(/^(\d{1,2})(?:\s+de\s+|[\s/.-]+)([a-z]{3,10})\.?(?:(?:\s+del?\s+|[\s/.,-]+)(\d{4}|\d{2}))?(?!\d)/)) && mesDe(m[2])) return arma(m[3], mesDe(m[2]), m[1]);
    if ((m = s.match(/^([a-z]{3,10})\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?$/)) && mesDe(m[1])) return arma(m[3], mesDe(m[1]), m[2]);
    return '';
  }
  // Una fecha anterior al inicio casi siempre trae mal el año: se dice con su nombre y no se convierte en la semana 1
  const esTemprana = (inicio, fecha) => { const f = inicio && fecha ? fechaIso(fecha, inicio) : ''; return !!f && f < String(inicio).slice(0, 10); };
  const semanaDeTexto = (d, semana, fecha) => { const n = numero(String(semana || '').replace(/^\D+/, '')).valor; if (n !== null) return n; const f = fechaIso(fecha, d.ficha?.inicio); return f && d.ficha?.inicio && !esTemprana(d.ficha.inicio, fecha) ? Motor.semanaDe(d.ficha.inicio, f) : null; };
  const unoACinco = v => { const n = numero(v || '').valor; return n !== null && n >= 1 && n <= 5 ? Math.round(n) : null; };
  const mismo = (a, b) => llano(a).replace(/[^\p{L}\p{N}]+/gu, ' ').trim() === llano(b).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const hitoDe = (d, f) => (f.clave_externa && lista(d.hitos).find(h => h.clave_externa === f.clave_externa)) || lista(d.hitos).find(h => mismo(h.hito, f.hito)) || (f.clave_externa && d.hitos?.[f.clave_externa]) || null;
  const sinVacios = o => Object.fromEntries(Object.entries(o).filter(([, v]) => !vacio(v)));

  // Lo que una fila dice del trabajo, leído igual al pegar y en la tabla viva. Un estado que no se entiende nunca vuelve «hecha» a una tarea.
  function leerTrabajo(f) {
    const est = f.estado_es || estadoDeTrabajo(f.estado), raro = est ? '' : limpio(f.estado), n = f.avance ? numero(f.avance).valor : null, malo = f.avance && (n === null || n < 0 || n > 100) ? limpio(f.avance) : '';
    return { est, raro, malo, av: malo || (raro && n >= 100) ? null : n };
  }
  const nombres = (l, n = 6) => l.slice(0, n).map(x => `«${x}»`).join(', ') + (l.length > n ? ` y ${l.length - n} más` : '');
  function avisosDeTabla(tabla, inicio) {
    const deMas = inicio ? tabla.filas.flatMap(f => ['fecha', 'fecha_fin'].filter(c => esTemprana(inicio, f[c])).map(c => [f[c], f[LLAVE[tabla.tipo]]])) : [], n = deMas.length;
    const antes = n ? [`${n === 1 ? `La fecha ${deMas[0][0]} de «${deMas[0][1]}» es anterior` : `Estas ${n} fechas son anteriores`} al inicio del proyecto (${fechaLarga(inicio)})${n === 1 ? '' : `: ${deMas.slice(0, 6).map(([f, x]) => `${f} de «${x}»`).join(', ')}${n > 6 ? ` y ${n - 6} más` : ''}`}. No se ${n === 1 ? 'tomó' : 'tomaron'}: revisa el año, o la fecha de inicio en la ficha.`] : [];
    if (tabla.tipo !== 'entregas') return antes;
    const sale = antes, filas = tabla.filas.map(f => ({ f, t: leerTrabajo(f) })), raros = [...new Set(filas.map(x => x.t.raro).filter(Boolean))];
    if (raros.length) sale.push(`No entendí ${raros.length === 1 ? 'este estado' : 'estos estados'}: ${nombres(raros)}. Si la tarea trae un avance de 1% a 99%, entra en curso con ese avance; si no, queda sin empezar o como ya estaba. Nunca se da por hecha. Los que entiende: Pendiente, En curso, Bloqueada y Hecha. Si usas otras palabras, pega la tabla en Datos y en «Cambiar columnas» di qué quiere decir cada una.`);
    const cien = filas.filter(x => x.t.raro && !x.t.malo && numero(x.f.avance || '').valor >= 100);
    if (cien.length) sale.push(`${cien.length === 1 ? `«${cien[0].f.hito}» trae` : `${cien.length} tareas traen`} 100% de avance con un estado que no entendí${cien.length === 1 ? '' : `: ${nombres(cien.map(x => x.f.hito))}`}. Ese 100% no se tomó. Si ya ${cien.length === 1 ? 'está terminada' : 'están terminadas'}, escribe Hecha en su estado.`);
    for (const { f, t } of filas) if (t.malo) sale.push(numero(t.malo).valor === null ? `No entendí el avance «${t.malo}» de «${f.hito}». Escríbelo como 45%.` : `«${f.hito}» dice ${/%/.test(t.malo) ? t.malo : t.malo + '%'} de avance y tiene que ir de 0 a 100. Ese avance no se tomó.`);
    for (const { f } of filas) for (const c of ['fecha', 'fecha_fin']) if (f[c] && !fechaIso(f[c], inicio || '2000-01-01')) sale.push(`No entendí la fecha «${f[c]}» de «${f.hito}». Escríbela como 15/01/2027.`);
    return sale;
  }
  const semanaDeFin = (d, f, w) => { const x = f.fecha_fin && d.ficha?.inicio ? fechaIso(f.fecha_fin, d.ficha.inicio) : ''; return x && !esTemprana(d.ficha.inicio, f.fecha_fin) ? Math.min(w, Motor.semanaDe(d.ficha.inicio, x)) : null; };

  // Importar pegando: devuelve registros listos para guardar, lo que cambiaría de lo que ya estaba y lo que quedó dudoso.
  // Lo que la torre ya sabe no se pisa solo: se muestra antes y después, y entra solo si la persona marca «pisar».
  const NOMBRE_CAMPO = { hito: 'nombre', riesgo: 'nombre', dueno: 'responsable', semana_plan: 'semana planeada', peso: 'peso', prioridad: 'prioridad', criterio: 'criterio de hecho', clave_externa: 'clave', senal_temprana: 'señal temprana', respuesta: 'respuesta', probabilidad: 'probabilidad', impacto: 'impacto', semana_impacto: 'semana de impacto', avance: 'avance', estado: 'estado', valor: 'valor', fecha: 'fecha de entrega', fecha_fin: 'fecha en que se terminó', supuesto: 'supuesto', si_falla: 'qué pasa si falla', prueba: 'cómo se prueba', semana_prueba: 'semana de prueba', indicador: 'indicador', semana: 'semana', fuente: 'fuente', planeado: 'dinero planeado', gastado: 'dinero gastado' };
  function importar(d, tabla, w, { pisar = false, porSemana = tabla.porSemana } = {}) {
    const usados = new Set(), suma = {}, ordenes = [], dudas = avisosDeTabla(tabla, d.ficha?.inicio), cambios = [], vistos = new Set(), tope = numero(d.ficha?.semanas ?? '').valor;
    const pon = (col, obj, id) => { const e = { ...d, [col]: { ...(d[col] || {}) } }; for (const o of ordenes) if (o.col === col) e[col][o.id] = o.obj; const k = id || Motor.siguienteId(col, e[col]); const antes = d[col]?.[k] || null; ordenes.push({ col, id: k, nuevo: !antes, obj: { ...antes, ...obj, id: k } }); return k; };
    // de un registro que ya existe: llena lo vacío y aparta lo que contradice
    const junta = (nombre, antes, obj) => { const sale = {}; for (const [k, v] of Object.entries(sinVacios(obj))) { if (vacio(antes[k])) sale[k] = v; else if (String(antes[k]) !== String(v) && !(typeof v === 'string' && mismo(antes[k], v))) { cambios.push({ nombre, campo: NOMBRE_CAMPO[k] || k, antes: antes[k], despues: v }); if (pisar) sale[k] = v; } } return sale; };
    const conFecha = (sem, fecha) => numero(String(sem || '').replace(/^\D+/, '')).valor === null ? fecha : '';
    const semanaRara = (n, que, fecha) => { if (n !== null && (n < 0 || (tope && n > tope))) { dudas.push(`${que}: ${fecha ? `la fecha ${fecha} es la semana ${n} y` : `la semana ${n}`} queda fuera del proyecto, que dura ${tope} semanas.`); return true; } return false; };
    for (const f of tabla.filas) {
      const llave = llano((tabla.tipo === 'entregas' && f.clave_externa) || f[LLAVE[tabla.tipo]]) + (tabla.tipo === 'mediciones' ? '|' + f.semana : '');
      if (vistos.has(llave)) { dudas.push(`«${f[LLAVE[tabla.tipo]]}» viene dos veces; solo se toma la primera.`); continue; } vistos.add(llave);
      if (tabla.tipo === 'entregas') {
        const h0 = hitoDe(d, f), h = h0 && usados.has(h0.id) ? null : h0, peso = numero(f.peso || '').valor; let semana = semanaDeTexto(d, f.semana_plan, f.fecha);
        if (h) usados.add(h.id); if (semanaRara(semana, `«${f.hito}»`, conFecha(f.semana_plan, f.fecha))) semana = null;
        else if (semana === null && vacio(h?.semana_plan) && !(f.fecha && (!fechaIso(f.fecha, d.ficha?.inicio || '2000-01-01') || esTemprana(d.ficha?.inicio, f.fecha)))) dudas.push(f.fecha ? `«${f.hito}» trae fecha, pero falta la fecha en que empezó el proyecto. Escríbela en la ficha y la torre calcula la semana.` : `«${f.hito}» no dice para qué semana es.`);
        const trae = { hito: f.hito, dueno: f.dueno, semana_plan: semana, peso, prioridad: f.prioridad, criterio: f.criterio, clave_externa: f.clave_externa };
        let hid = h?.id;
        if (h) { const x = junta(h.hito, h, trae); if (Object.keys(x).length) pon('hitos', x, hid); } else hid = pon('hitos', sinVacios(trae));
        const { est, raro, av } = leerTrabajo(f), ult = lista(d.avance).filter(a => a.hito === hid && a.semana <= w).sort((a, b) => a.semana - b.semana).at(-1);
        if (!(est && est !== 'por_hacer') && !(av > 0)) { if (ult?.avance > 0 && (est === 'por_hacer' || av === 0)) dudas.push(`«${f.hito}»: la tabla dice que no ha empezado y la torre tiene ${ult.avance}% desde la semana ${ult.semana}. Se queda lo de la torre.`); continue; }
        const estado = est === 'por_hacer' || !est ? (av >= 100 && !raro ? 'hecho' : 'en_curso') : est, avance = estado === 'hecho' ? 100 : av ?? ult?.avance ?? 0;
        if (ult && ult.estado === estado && Number(ult.avance) === Number(avance)) continue;
        if (av === null && estado !== 'hecho' && !ult) dudas.push(`«${f.hito}» no trae porcentaje: entra en 0% hasta que lo escribas.`);
        if (ult && ult.semana === w) { cambios.push({ nombre: f.hito, campo: 'avance', antes: `${ult.avance}%`, despues: `${avance}%` }); if (!pisar) continue; }
        else if (ult && Number(avance) < Number(ult.avance)) dudas.push(`«${f.hito}» baja de ${ult.avance}% a ${avance}%. Confírmalo.`);
        pon('avance', { semana: w, hito: hid, avance, estado, semana_pronostico: estado === 'hecho' ? semanaDeFin(d, f, w) ?? w : ult?.semana_pronostico ?? null }, `${w}-${hid}`);
      } else if (tabla.tipo === 'riesgos') {
        const r = lista(d.riesgos).find(x => mismo(x.riesgo, f.riesgo)), p = unoACinco(f.probabilidad), i = unoACinco(f.impacto), est = estadoDeTrabajo(f.estado);
        if (!r && (p === null || i === null)) dudas.push(`«${f.riesgo}» no trae ${p === null && i === null ? 'probabilidad ni impacto' : p === null ? 'probabilidad' : 'impacto'} del 1 al 5; la torre no lo ordena hasta que se los pongas (1 es muy bajo, 5 es muy alto).${(y => y.length ? ` En la tabla decía: ${y.join(' e ')}.` : '')([f.probabilidad && p === null && `probabilidad «${f.probabilidad.slice(0, 80)}»`, f.impacto && i === null && `impacto «${f.impacto.slice(0, 80)}»`].filter(Boolean))}`);
        const trae = { riesgo: f.riesgo, dueno: f.dueno, senal_temprana: f.senal_temprana, respuesta: f.respuesta, probabilidad: p, impacto: i, semana_impacto: semanaDeTexto(d, f.semana_impacto, f.fecha) };
        if (r) { const x = junta(r.riesgo, r, trae); if (Object.keys(x).length) pon('riesgos', x, r.id); if (est === 'hecho' && r.estado !== 'mitigado') dudas.push(`«${f.riesgo}» viene como resuelto. Cámbialo en ¿Qué viene?, con lo que lo demuestra.`); continue; }
        const estado = est === 'hecho' ? 'mitigado' : tabla.bloqueos ? 'materializado' : 'abierto', nota = [f.estado && `En la tabla: ${f.estado}`, f.fecha && `fecha ${f.fecha}`, f.probabilidad && p === null && `probabilidad: ${f.probabilidad}`, f.impacto && i === null && `impacto: ${f.impacto}`].filter(Boolean).join(', ').slice(0, 300);
      pon('riesgos', { ...sinVacios(trae), estado, ...(nota && { historia: [{ semana: w, estado, nota }] }) });
      } else if (tabla.tipo === 'supuestos') {
        const x0 = lista(d.supuestos).find(x => mismo(x.supuesto, f.supuesto)), semana = semanaDeTexto(d, f.semana_prueba, f.fecha), trae = { supuesto: f.supuesto, si_falla: f.si_falla, prueba: f.prueba, semana_prueba: semanaRara(semana, `«${f.supuesto}»`, conFecha(f.semana_prueba, f.fecha)) ? null : semana, dueno: f.dueno };
        if (x0) { const x = junta(x0.supuesto, x0, trae); if (Object.keys(x).length) pon('supuestos', x, x0.id); } else pon('supuestos', { ...sinVacios(trae), estado: 'sin_probar' });
      } else if (tabla.tipo === 'gasto') {
        const s = numero(String(f.semana).replace(/^\D+/, '')).valor; if (s === null) { dudas.push(`«${f.semana}» no es una semana; ese renglón no entra.`); continue; }
        if (semanaRara(s, 'El dinero')) continue;
        const trae = { semana: s }; for (const c of ['planeado', 'gastado']) { const v = f[c] ? numero(f[c], true).valor : null; if (f[c] && v === null) dudas.push(`Semana ${s}: no entendí «${f[c]}» en ${NOMBRE_CAMPO[c]}.`); if (v !== null) trae[c] = porSemana ? suma[c] = Math.round(((suma[c] || 0) + v) * 100) / 100 : v; }
        if (Object.keys(trae).length < 2) continue;
        const x0 = d.gasto?.[String(s)], x = x0 ? junta(`Semana ${s}`, x0, trae) : trae; if (Object.keys(x).length) pon('gasto', x, String(s));
      } else {
        const ind = lista(d.indicadores).find(x => x.id === f.indicador.toUpperCase() || mismo(x.nombre, f.indicador)), s = numero(String(f.semana).replace(/^\D+/, '')).valor, v = numero(f.valor).valor;
        if (!ind) { const t = `No existe el indicador «${f.indicador}». Créalo primero.`; if (!dudas.includes(t)) dudas.push(t); continue; }
        if (s === null || v === null) { dudas.push(`«${f.indicador}», semana ${f.semana || '?'}: el número no se entiende.`); continue; }
        if (semanaRara(s, `«${ind.nombre}»`)) continue;
        const ya = d.mediciones?.[`${s}-${ind.id}`], ant = lista(d.mediciones).filter(m => m.indicador === ind.id && m.semana < s && !vacio(m.valor)).sort((a, b) => a.semana - b.semana).at(-1)?.valor ?? ind.linea_base;
        if (!vacio(ant) && Number(ant) > 0 && v > 0 && (v / ant >= 4 || ant / v >= 4)) dudas.push(`${ind.nombre}, semana ${s}: pasa de ${ant} a ${v}. ¿Falta o sobra una cifra?`);
        if (ya && Number(ya.valor) === v) continue;
        if (ya && !vacio(ya.valor)) { cambios.push({ nombre: ind.nombre, campo: `semana ${s}`, antes: ya.valor, despues: v }); if (!pisar) continue; }
        pon('mediciones', { semana: s, indicador: ind.id, valor: v, fuente: f.fuente || 'Tabla pegada' }, `${s}-${ind.id}`);
      }
    }
    if (tabla.tipo === 'gasto' && ordenes.length) { const o = ordenes.filter(x => x.obj.planeado > 0).at(-1) || ordenes.at(-1), v = o.obj.planeado ?? o.obj.gastado; dudas.push(`La torre guarda el dinero acumulado desde el inicio: en la semana ${o.id} irían ${Motor.formato(v, '$')}${o.obj.planeado > 0 ? ' planeados' : ' gastados'}. Revisa que ese total sea el tuyo.`); }
    if (tabla.tipo === 'entregas' && !d.ficha?.ejemplo && lista(d.hitos).length) {
      const faltan = lista(d.hitos).filter(h => !usados.has(h.id)).map(h => h.hito);
      if (!usados.size) dudas.push(`Ninguna de estas tareas está en tu plan: entran junto a las ${lista(d.hitos).length} que ya tienes.`);
      else if (faltan.length) dudas.push(`${faltan.length === 1 ? 'Esta tarea de tu plan no viene' : `Estas ${faltan.length} tareas de tu plan no vienen`} en la tabla: ${nombres(faltan)}. ${faltan.length === 1 ? 'Se queda' : 'Se quedan'} en el plan.`);
    }
    if (tabla.tipo === 'entregas') { const e = { ...(d.hitos || {}) }; for (const o of ordenes) if (o.col === 'hitos') e[o.id] = o.obj; const sin = Object.values(e).filter(h => vacio(h.peso)); if (sin.length) dudas.push(`${sin.length === 1 ? `«${sin[0].hito}» no tiene` : `${sin.length} entregas no tienen`} peso. Hasta que lo pongas, la torre no puede calcular cuánto trabajo va hecho.`); }
    return { ordenes, dudas, cambios };
  }

  // Tabla viva: compara lo que dice hoy la tabla con lo que sabe la torre. No usa IA y nada entra sin una persona.
  const renglonDe = f => [`Tarea: ${f.hito}`, f.estado && `Estado: ${f.estado}${f.estado_es && !mismo(f.estado, ESTADOS_TABLA[f.estado_es]) ? ` (${ESTADOS_TABLA[f.estado_es]})` : ''}`, f.avance && `Avance: ${/%/.test(f.avance) ? f.avance : f.avance + '%'}`, f.dueno && `Responsable: ${f.dueno}`, f.fecha && `Fecha: ${f.fecha}`, f.fecha_fin && `Terminada: ${f.fecha_fin}`].filter(Boolean).join(' · ');
  // «parcial»: la puerta puede mandar solo las tareas que cambiaron; las que no vienen siguen en el plan.
  const SIN_ENCABEZADOS = 'No encontré los encabezados. Abre tu hoja de trabajo y deja en la fila 1 una columna «Tarea» y otra «Estado». O, si tus columnas se llaman de otro modo, pega la tabla en Datos y di qué es cada una: la torre lo recuerda.';
  // Con qué se reconoce que dos propuestas hablan de lo mismo: la entrega, o lo que se pide (cada «Agregar al plan» es de una tarea distinta)
  const claveDePropuesta = p => p.tipo === 'cambio_nuevo' ? `cambio_nuevo|${llano(p.datos?.solicitud).slice(0, 145)}` : p.tipo === 'avance' ? `avance|${p.datos?.hito || p.objetivo}` : [p.tipo, p.objetivo, p.datos?.hito].join('|');
  const pideCambio = (que, nombre) => ({ tipo: 'cambio_nuevo', datos: { solicitud: `${que} del plan: ${nombre}`.replace('Agregar del', 'Agregar al') } });
  const nombreEnRenglon = t => (String(t).match(/^Tarea: (.+?)(?= · (?:Estado|Avance|Responsable|Fecha|Terminada): |$)/) || [])[1]?.trim() || '';
  // «retirar»: las propuestas sin decidir que la tabla ya no sostiene, porque volvió a lo que tiene la torre o la tarea volvió o se fue
  function compararTabla(d, tabla, memoria, w, { parcial = false } = {}) {
    if (!tabla || tabla.tipo !== 'entregas') return { propuestas: [], memoria: memoria || null, nuevas: 0, problema: SIN_ENCABEZADOS };
    const antes = memoria?.filas || null, filas = {}, propuestas = [], sueltas = [], fuera = [], retirar = [], vistas = new Set(), leidas = new Set(), tope = numero(d.ficha?.semanas ?? '').valor;
    const conocidas = new Set(Object.values(antes || {}).map(t => llano(nombreEnRenglon(t)))), inicio = d.ficha?.ejemplo ? '' : d.ficha?.inicio;
    let enPlan = 0;
    for (const f of tabla.filas) {
      const kn = llano(f.hito).slice(0, 80), k = f.clave_externa || kn, texto = renglonDe(f), { est, raro, av } = leerTrabajo(f);
      filas[k] = texto.slice(0, 160); leidas.add(llano(f.hito));
      const h = hitoDe(d, f); retirar.push(pideCambio('Quitar', f.hito));
      // la misma tarea con otra clave (le pusieron o le quitaron la columna de clave) no es trabajo nuevo
      if (!h) { fuera.push(f.hito); if (antes && !antes[k] && !antes[kn] && !(k === kn && conocidas.has(llano(f.hito)))) propuestas.push({ texto: `Apareció en la tabla de trabajo. ${texto}`, p: { objetivo: '', ...pideCambio('Agregar', f.hito), datos: { ...pideCambio('Agregar', f.hito).datos, ...(f.dueno ? { quien_pide: f.dueno } : {}) }, cita: texto.slice(0, 200), motivo: 'Es trabajo nuevo que no está en el plan de la torre.', pregunta: '¿Quién lo pidió y qué se mueve para que quepa?' } }); else sueltas.push(f.hito); continue; }
      enPlan++; vistas.add(h.id); retirar.push(pideCambio('Quitar', h.hito), pideCambio('Agregar', f.hito));
      const ult = lista(d.avance).filter(a => a.hito === h.id && a.semana <= w).sort((a, b) => a.semana - b.semana).at(-1);
      let estado = est === 'por_hacer' || !est ? (av >= 100 && !raro ? 'hecho' : av > 0 ? 'en_curso' : '') : est;
      const reabierta = ult?.estado === 'hecho' && (est === 'por_hacer' || (estado && estado !== 'hecho'));
      if (reabierta && !estado) estado = 'en_curso';
      // la fecha de entrega de la tarea, en semanas del proyecto. Una fecha de antes del inicio no se propone: va en los avisos
      const temprana = esTemprana(inicio, f.fecha), vence = !vacio(inicio) && !temprana && fechaIso(f.fecha, inicio) ? Motor.semanaDe(inicio, fechaIso(f.fecha, inicio)) : null, fin = estado === 'hecho' && !d.ficha?.ejemplo ? semanaDeFin(d, f, w) : null;
      const mueve = vence && estado !== 'hecho' && ult?.estado !== 'hecho' && vence !== (ult?.semana_pronostico ?? h.semana_plan);
      const igual = !estado || (ult && ult.estado === estado && (av === null || estado === 'hecho' || ult.avance === av));
      if (igual && !mueve) { retirar.push({ tipo: 'avance', datos: { hito: h.id } }); continue; }
      if (antes && antes[k] === filas[k]) continue; // no cambió desde la última lectura
      const avance = igual || av === null || estado === 'hecho' ? {} : { avance: String(av) }, ojos = [reabierta && av === null && '¿Cuánto falta? Escribe el avance con Editar antes de aprobar.', temprana && `La tabla dice ${f.fecha}, antes de que empezara el proyecto. Esa fecha no se tomó: revisa el año.`, mueve && tope && vence > tope && `La tabla dice ${f.fecha}: es la semana ${vence} y el proyecto dura ${tope}. ¿Está bien la fecha?`].filter(Boolean);
      if (igual) estado = '';
      const cita = texto.slice(0, 200) + (mueve || fin ? ` (semana ${mueve ? vence : fin} del proyecto)` : ''); // la semana va también en el texto: la revisión pide que la cita esté tal cual
      propuestas.push({ texto: cita, p: { tipo: 'avance', objetivo: '', datos: { hito: h.id, ...(estado ? { estado } : {}), ...avance, ...(mueve ? { semana_pronostico: vence } : fin ? { semana_pronostico: fin } : {}) }, cita,
        motivo: estado === 'bloqueado' ? 'La tabla de trabajo dice que está detenida.' : reabierta ? 'Estaba hecha y alguien la volvió a abrir.' : mueve ? `En la tabla de trabajo se entrega en la semana ${vence}; la torre dice ${ult?.semana_pronostico ?? h.semana_plan ?? 'sin semana'}.` : 'La tabla de trabajo dice algo distinto a la torre.', pregunta: ojos.join(' ') } });
    }
    if (antes && !parcial) for (const k of Object.keys(antes)) if (!filas[k]) {
      const nombre = nombreEnRenglon(antes[k]) || k, h = hitoDe(d, { hito: nombre, clave_externa: k });
      if (leidas.has(llano(nombre)) || h && vistas.has(h.id)) continue; // sigue en la tabla, con otra clave
      retirar.push(pideCambio('Agregar', nombre), ...(h ? [{ tipo: 'avance', datos: { hito: h.id } }] : []));
      // solo se quita del plan lo que está en el plan
      if (h) propuestas.push({ texto: `Ya no está en la tabla de trabajo. ${antes[k]}`, p: { objetivo: '', ...pideCambio('Quitar', nombre), cita: antes[k], motivo: 'Alguien quitó esta tarea de la tabla de trabajo.', pregunta: '¿Se canceló o cambió de nombre?' } });
    }
    return { propuestas, retirar: [...new Set(retirar.map(claveDePropuesta))], sueltas, fuera, enPlan, leidas: Object.keys(filas).length, avisos: avisosDeTabla(tabla, inicio), memoria: { filas: parcial ? { ...antes, ...filas } : filas } };
  }

  // ---------- 6. Conectores: arman la petición y leen la respuesta. Quien los llama hace el viaje
  const base64 = s => { // sin depender de btoa, que Apps Script no tiene
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', b = unescape(encodeURIComponent(s)).split('').map(c => c.charCodeAt(0)); let r = '';
    for (let i = 0; i < b.length; i += 3) { const n = b[i] << 16 | (b[i + 1] || 0) << 8 | (b[i + 2] || 0); r += abc[n >> 18] + abc[n >> 12 & 63] + (i + 1 < b.length ? abc[n >> 6 & 63] : '=') + (i + 2 < b.length ? abc[n & 63] : '='); }
    return r;
  };
  const enJson = (t, quien) => { try { return JSON.parse(t); } catch { throw new Error(`${quien} contestó algo que la torre no entiende. Revisa la dirección.`); } };
  const anfitrion = sitio => 'https://' + String(sitio).replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const Conector = {
    jira: {
      pedir: ({ sitio, correo, llave, proyecto }) => ({ url: `${anfitrion(sitio)}/rest/api/3/search/jql?maxResults=100&fields=summary,status,assignee,duedate&jql=${encodeURIComponent(`project = "${String(proyecto).replace(/["\\]/g, '')}" ORDER BY updated DESC`)}`, metodo: 'get', cabeceras: { Authorization: `Basic ${base64(`${correo}:${llave}`)}`, Accept: 'application/json' } }),
      leer(estado, cuerpo) {
        if (estado === 401 || estado === 403) throw new Error('Jira no aceptó el correo o la llave.');
        if (estado === 400 || estado === 404) throw new Error('Jira no encontró ese sitio o ese proyecto.');
        if (estado !== 200) throw new Error(`Jira contestó con un error (${estado}).`);
        const j = enJson(cuerpo, 'Jira'), cat = { done: 'Hecho', indeterminate: 'En curso', new: 'Por hacer' };
        if (!(j.issues || []).length) throw new Error('Jira contestó, pero sin ninguna tarea. Revisa la clave del proyecto (son las letras antes del número, como ESL en ESL-12) y que tu cuenta lo pueda ver.');
        return { tipo: 'entregas', faltan: !!j.nextPageToken, filas: (j.issues || []).map(i => { const s = i.fields?.status || {}; return { clave_externa: i.key, hito: limpio(i.fields?.summary) || i.key, dueno: limpio(i.fields?.assignee?.displayName), estado: estadoDeTrabajo(s.name) === 'bloqueado' ? 'Bloqueado' : cat[s.statusCategory?.key] || limpio(s.name), fecha: limpio(i.fields?.duedate) }; }) };
      },
    },
    slack: {
      pedir: ({ llave, canal, desde }) => ({ url: 'https://slack.com' + `/api/conversations.history?channel=${encodeURIComponent(canal)}&limit=50${desde ? `&oldest=${encodeURIComponent(desde)}` : ''}`, metodo: 'get', cabeceras: { Authorization: `Bearer ${llave}` } }),
      leer(estado, cuerpo) {
        const j = enJson(cuerpo, 'Slack');
        if (!j.ok) throw new Error({ not_in_channel: 'Invita la app de la torre al canal de Slack.', channel_not_found: 'Slack no encuentra ese canal.', invalid_auth: 'La llave de Slack no funciona.', missing_scope: 'A la app de Slack le falta el permiso channels:history.' }[j.error] || `Slack contestó con un error (${j.error || estado}).`);
        return (j.messages || []).filter(m => m.type === 'message' && !m.subtype && !m.bot_id && limpio(m.text)).map(m => ({ externo: m.ts, cuando: new Date(Number(m.ts) * 1000).toISOString(), canal: 'slack', de: '', asunto: '', texto: String(m.text).slice(0, TOPE_TEXTO) })).reverse();
      },
    },
  };
  // Puerta universal: cualquier herramienta que sepa mandar un POST (Power Automate, Zapier, un formulario) entra por aquí
  function leerEntrada(cuerpo, parametros = {}, mapas) {
    let x = null; try { x = JSON.parse(cuerpo); } catch { x = null; }
    if (!x || typeof x !== 'object') x = Object.keys(parametros).length > 1 ? parametros : { texto: String(cuerpo || '') };
    const uno = (...n) => { for (const k of n) if (typeof x[k] === 'string' && x[k].trim()) return x[k]; return ''; };
    if (Array.isArray(x.filas) || Array.isArray(x.value)) {
      const de = limpio(uno('fuente', 'canal', 'channel', 'de', 'from')).slice(0, 30), f = (x.filas || x.value).filter(o => o && typeof o === 'object');
      // «filas» puede ser una lista de listas (la primera, los encabezados) o una lista de objetos, que es lo que manda Power Automate
      if (f.length && f.every(Array.isArray)) return { tabla: reconocerTabla(f.map(a => a.map(c => limpio(c && typeof c === 'object' ? '' : c))), mapas), de };
      const cab = [...new Set(f.flatMap(Object.keys))];
      return { tabla: reconocerTabla([cab, ...f.map(o => cab.map(c => limpio(typeof o[c] === 'object' ? '' : o[c])))], mapas), de };
    }
    const texto = sinHtml(uno('texto', 'text', 'mensaje', 'message', 'body', 'cuerpo')).trim();
    if (!texto) return null;
    return { mensaje: { canal: llano(uno('canal', 'channel', 'fuente')).slice(0, 20) || 'web', de: limpio(uno('de', 'from', 'autor', 'user')).slice(0, 80), asunto: limpio(uno('asunto', 'subject')).slice(0, 200), texto: texto.slice(0, TOPE_TEXTO), cuando: uno('fecha', 'date', 'cuando'), externo: uno('id', 'messageId') } };
  }
  const paraTeams = (titulo, renglones, enlace) => JSON.stringify({ type: 'message', attachments: [{ contentType: 'application/vnd.microsoft.card.adaptive', contentUrl: null, content: { $schema: 'http://adaptivecards.io/schemas/adaptive-card.json', type: 'AdaptiveCard', version: '1.4', body: [{ type: 'TextBlock', text: titulo, weight: 'Bolder', size: 'Medium', wrap: true }, ...renglones.map(t => ({ type: 'TextBlock', text: t, wrap: true }))], ...(enlace ? { actions: [{ type: 'Action.OpenUrl', title: 'Abrir la torre', url: enlace }] } : {}) } }] });
  const paraSlack = (titulo, renglones, enlace) => JSON.stringify({ text: [`*${titulo}*`, ...renglones, enlace ? `<${enlace}|Abrir la torre>` : ''].filter(Boolean).join('\n') });

  // ---------- 7. Lo que sale: avisos, resumen de la semana y datos que faltan
  const GRAVE = { atencion: 1, critica: 2 };
  // Avisa una vez por asunto. Vuelve a avisar solo si empeora o si se había resuelto y regresa.
  // Los avisos que inventa el equipo (avisosPropios_ en Fuentes.gs) siguen la misma regla que los de la torre.
  const avisosPropios = x => lista(x).filter(a => a && limpio(a.titulo)).map(a => ({ clave: `propio-${Motor.llano(String(a.clave || a.titulo)).replace(/[^a-z0-9]+/g, '-').slice(0, 60)}`, titulo: limpio(a.titulo), detalle: limpio(a.detalle), sev: a.sev === 'critica' ? 'critica' : 'atencion' }));
  // Lo que devuelve una fuente propia: un renglón malo se salta y se dice; los demás entran.
  function mensajesPropios(nombre, x) {
    if (!Array.isArray(x)) throw new Error('leer() debe devolver una lista entre corchetes: [ { id, texto, de, asunto, cuando } ]');
    const canal = limpio(nombre).slice(0, 60), bien = [], mal = [];
    x.forEach((m, i) => { const t = m && typeof m === 'object' ? m.texto : null; if (vacio(t) || !String(t).trim()) mal.push(i + 1); else bien.push({ canal, externo: vacio(m.id) ? '' : String(m.id), de: String(m.de ?? ''), asunto: String(m.asunto ?? ''), texto: String(t), cuando: m.cuando }); });
    return { bien, nota: mal.length ? `${mal.length === 1 ? `Se saltó el renglón ${mal[0]}: no trae` : `Se saltaron ${mal.length} renglones (${mal.slice(0, 5).join(', ')}${mal.length > 5 ? '…' : ''}): no traen`} «texto».` : '' };
  }
  // propios = null quiere decir que las reglas del equipo fallaron: lo que ya avisaron se queda como estaba.
  function avisosPorEnviar(d, w, propios = []) {
    const e = Motor.conHistoria(d, w), previos = d.avisos || {}, nuevos = [], cierran = [], alertas = [...e.alertas, ...avisosPropios(propios || [])];
    const vivos = new Set(alertas.map(a => a.clave));
    for (const a of alertas) {
      if (a.decision) continue;
      const p = previos[a.clave];
      // la condición de corte se avisa aunque el mismo asunto ya estuviera en rojo: el acta obliga a decidir
      if (!p || p.estado === 'resuelto' || GRAVE[a.sev] > (GRAVE[p.sev] || 0) || a.corte && p.titulo && !/condici[oó]n de corte/i.test(`${p.titulo} ${p.detalle}`)) nuevos.push(a);
    }
    for (const p of lista(previos)) if (p.estado === 'activo' && !vivos.has(p.clave) && !(propios === null && String(p.clave).startsWith('propio-'))) cierran.push(p);
    return { e, nuevos, cierran };
  }
  // une frases sin repetir puntos ni decir dos veces lo mismo
  const frase = (...x) => x.map(limpio).filter(Boolean).map(t => /[.?!…»:]$/.test(t) ? t : `${t}.`).join(' ');
  const mayuscula = t => t ? t[0].toUpperCase() + t.slice(1) : '';
  function renglonAviso(a) {
    const titulo = limpio(a.titulo).replace(/\.$/, '');
    // el motor junta varios motivos con «Además:» y repite el título en cada uno
    const sinEco = t => { const [uno, ...mas] = t.split(/(?<=[.;])\s+/), base = uno.replace(/[.;]$/, ''); return base.length > 8 && titulo.startsWith(base) ? mayuscula(mas.join(' ')) : t; };
    const partes = String(a.detalle || '').split(/\s*Además:\s*/).map(t => sinEco(limpio(t.split(titulo).join('')).replace(/^[.:;,\s]+/, ''))).filter(Boolean);
    return frase(titulo, ...partes);
  }
  const ESTADO = { rojo: 'Hay que decidir', ambar: 'Hay que vigilar', verde: 'Va bien', sin_datos: 'Todavía no hay datos' };
  function datosQueFaltan(d, w) {
    return lista(d.indicadores).filter(i => {
      if (w < (i.desde_semana || 1)) return false;
      const u = Motor.ultimoDato(d, i.id, w), cada = i.cadencia_semanas || 1;
      return u ? w - u.semana >= cada : true;
    });
  }
  // un proyecto en rojo con todo decidido no necesita otra decisión: el título no la pide
  const porContestar = (e, p) => p.abiertas.length || e.alertas.some(a => a.sev === 'critica' && !a.decision);
  const comoVa = (e, p) => e.estado === 'rojo' && !porContestar(e, p) ? 'sigue fuera de sus límites, ya con decisión tomada' : ESTADO[e.estado].toLowerCase();
  // el número con su anterior al lado: «48% (antes 34%, mejoró; meta 90%)»
  // lo que se acumula se compara con lo que tocaba esa semana; el final se dice aparte
  const valorDe = (i, antes, w) => {
    const lim = i.hoy?.parcial ? `tocaba ${formato(i.hoy.meta, i.unidad)} en la semana ${i.semana_dato ?? i.serie.at(-1)?.semana ?? w}; meta final ${formato(i.meta, i.unidad)}` : vacio(i.meta) ? '' : `meta ${formato(i.meta, i.unidad)}`;
    const v = antes?.indicadores.find(x => x.id === i.id)?.valor, movio = !vacio(i.valor) && !vacio(v) && v !== i.valor;
    const nota = [movio ? `antes ${formato(v, i.unidad)}, ${i.hoy?.parcial ? (i.tendencia === 'se aleja' ? 'avanzó menos de lo que tocaba' : '') : (i.sentido === 'baja') === (i.valor < v) ? 'mejoró' : 'empeoró'}`.replace(/, $/, '') : '', lim].filter(Boolean).join('; ');
    return `${vacio(i.valor) ? 'sin dato' : formato(i.valor, i.unidad)}${nota ? ` (${nota})` : ''}`;
  };
  const previa = (d, w) => w > 1 ? Motor.conHistoria(d, w - 1) : null;
  function dineroDe(d, e, w) {
    const p = e.plan || {}, techo = numero(Motor.techoEn(d.ficha, w)).valor ?? p.total; if (!p.gastado || !techo) return [];
    const pesos = n => formato(Math.round(n), '$');
    return [`${vacio(p.semana_gasto) || p.semana_gasto >= w ? 'Dinero' : `Dinero hasta la semana ${p.semana_gasto}`}: van ${pesos(p.gastado)} de ${pesos(techo)}.${p.costoFinal ? ` A este ritmo terminaría costando ${pesos(p.costoFinal)}, ${p.costoFinal > techo ? 'más del límite' : 'dentro del límite'}.` : ''}`];
  }
  const semanaPlan = h => h.plan_original ?? h.semana_plan;
  const tarde = (e, w) => e.hitos.filter(h => h.estado !== 'hecho' && ((h.pronostico || 0) > h.semana_plan || h.semana_plan < w));
  const siguen = (e, w, n = 3) => e.hitos.filter(h => h.estado !== 'hecho').sort((a, b) => (a.pronostico || a.semana_plan) - (b.pronostico || b.semana_plan)).slice(0, n);
  const renglonHito = (h, w) => `${h.hito}: ${h.pronostico || h.semana_plan ? `semana ${h.pronostico || h.semana_plan}` : 'todavía sin semana en el plan'}${semanaPlan(h) && semanaPlan(h) !== (h.pronostico || h.semana_plan) ? `, el plan decía ${semanaPlan(h)}` : ''}${h.estado === 'bloqueado' ? '. Está bloqueada' : h.avance ? `. Va al ${h.avance}%` : ''}.`;
  // qué se movió contra la semana anterior: es lo primero que busca quien ya leyó el resumen pasado
  function queCambio(d, w) {
    const e = Motor.conHistoria(d, w), a = w < 2 ? {} : Motor.conHistoria(d, w - 1), de = (col, id) => (a[col] || []).find(x => x.id === id) || {}, sale = [];
    for (const x of lista(d.decisiones).filter(x => x.semana === w)) sale.push(`Se decidió: ${frase(x.decision)}`);
    for (const c of e.cambios) if (c.semana_decision === w && ['aprobado', 'rechazado'].includes(c.estado)) sale.push(`Solicitud ${c.estado === 'aprobado' ? 'aprobada' : 'rechazada'}: ${frase(c.solicitud)}`); else if (c.semana === w) sale.push(`Llegó una solicitud: ${frase(c.solicitud)}`);
    if (w < 2) return sale;
    const g = (e.plan?.gastado || 0) - (a.plan?.gastado || 0); if (g > 0 && a.plan?.gastado) sale.push(`Se gastaron ${formato(Math.round(g), '$')} más.`); else if (g < 0 && e.plan?.gastado) sale.push(`El gasto acumulado bajó de ${formato(Math.round(a.plan.gastado), '$')} a ${formato(Math.round(e.plan.gastado), '$')}: conviene revisar cuál está bien.`);
    for (const h of e.hitos) {
      const y = de('hitos', h.id), p = h.pronostico || h.semana_plan, q = y.pronostico || y.semana_plan;
      if (h.estado !== y.estado && ['hecho', 'bloqueado'].includes(h.estado)) sale.push(`${h.hito}: ${h.estado === 'hecho' ? 'terminada' : 'bloqueada'}.`);
      else if (h.estado !== 'hecho' && p && q && p !== q) sale.push(`${h.hito}: pasó de la semana ${q} a la ${p}.`);
    }
    const dicho = { materializado: 'ya ocurrió', mitigado: 'ya se atendió', con_senales: 'ya hay señales', roto: 'resultó falso', validado: 'se comprobó', en_duda: 'está en duda' };
    for (const [col, c] of [['riesgos', 'riesgo'], ['supuestos', 'supuesto']]) for (const x of e[col]) if (x.estado !== de(col, x.id).estado && dicho[x.estado]) sale.push(`${col === 'riesgos' ? 'Riesgo' : 'Supuesto'}: ${frase(x[c])} ${mayuscula(dicho[x.estado])}.`);
    return sale;
  }
  // Lo decidido esta semana también contesta «¿Quién decide?»: sin esto el correo decía «Nada» con una decisión registrada.
  const yaDecidido = (d, w) => lista(d.decisiones).filter(x => x.semana === w).map(x => frase(`Ya se decidió: ${limpio(x.decision)}`, x.decide && `Lo decidió ${x.decide}`));
  // Si el correo anterior ya habló de esta misma semana, lo primero es qué hay de nuevo desde entonces.
  function contraAnterior(h, previo, w) {
    const base = h.bloques.filter(b => b.q !== DESDE), dichos = base.flatMap(b => b.r).filter(x => x !== NADA);
    h.renglones = h.bloques.flatMap(b => b.r);
    if (!previo || previo.semana !== w || !previo.renglones) return h;
    const nuevo = h.renglones.filter((x, i, t) => x !== NADA && !previo.renglones.includes(x) && t.indexOf(x) === i);
    if (!nuevo.length) h.sinNovedad = `No cambió nada en la torre desde el correo anterior. Si la semana ${w} ya terminó, falta capturar los datos de la semana ${w + 1}.`;
    return { ...h, ...(!nuevo.length && !h.pide?.length && { titulo: `${h.titulo} (sin cambios desde el correo anterior)` }), bloques: nuevo.length ? [{ q: 'Qué hay de nuevo desde el correo anterior', r: tope(nuevo, 6) }, ...base] : dichos.length ? base : h.bloques };
  }
  const DESDE = 'Qué cambió desde la semana pasada', NADA = 'Nada esta semana.';
  function hechosDeLaSemana(d, w, previo) {
    const e = Motor.conHistoria(d, w), f = d.ficha || {}, p = Motor.porDecidir(d, e), alertasDe = v => e.alertas.filter(a => a.vista === v), riesgosSueltos = p.sueltos.filter(a => a.vista === 'riesgos').length;
    const antes = previa(d, w), ind = e.indicadores.map(i => `${i.nombre}: ${valorDe(i, antes, w)}`), atraso = tarde(e, w), cambio = queCambio(d, w);
    return contraAnterior({ proyecto: limpio(d.ficha?.proyecto || ''), e, p, cambio, titulo: `${f.proyecto || 'Proyecto'}, semana ${w}: ${comoVa(e, p)}`, bloques: [
      ...(cambio.length ? [{ q: w < 2 ? 'Qué pasó esta semana' : DESDE, r: tope(cambio, 6) }] : []),
      { q: '¿Vamos bien?', r: [...(ind.length ? ind : ['Todavía no hay indicadores.']), ...dineroDe(d, e, w), ...(atraso.length ? [`Con atraso: ${atraso.map(h => renglonHito(h, w)).join(' ')}`] : [])] },
      { q: '¿Qué viene?', r: [...siguen(e, w).filter(h => !atraso.includes(h)).map(h => renglonHito(h, w)), ...alertasDe('riesgos').map(renglonAviso)] },
      { q: '¿Qué cambia?', r: e.cambios.filter(c => c.estado === 'solicitado' || c.semana_decision === w).map(c => `${c.solicitud} (${c.estado === 'solicitado' ? 'por decidir' : c.estado}${c.ojo ? '; falta verificar quién lo pide' : ''})`) },
      { q: '¿Quién decide?', r: [...yaDecidido(d, w), ...p.abiertas.map(x => frase(x.pido, x.a_quien && `Decide: ${x.a_quien}`, x.para_cuando && `Para la semana ${x.para_cuando}`)), ...p.sueltos.filter(a => a.vista !== 'riesgos').map(renglonAviso), ...(riesgosSueltos ? [`${plural(riesgosSueltos, 'asunto', 'asuntos')} de «¿Qué viene?» sin decisión.`] : [])] },
    ].map(b => ({ ...b, r: b.r.length ? b.r : [NADA] })) }, previo, w);
  }
  // Para quien patrocina: primero lo que tiene que decidir, después cómo va y qué cambió. Sin claves ni reglas.
  function hechosParaPatrocinio(d, w, previo) {
    const e = Motor.conHistoria(d, w), f = d.ficha || {}, p = Motor.porDecidir(d, e), yo = Motor.llano(f.sponsor || '');
    const antes = previa(d, w), mia = x => { const q = Motor.llano(x.a_quien || ''); return !q || !yo || q.includes(yo) || yo.includes(q); };
    const pide = p.abiertas.filter(mia), otros = p.abiertas.filter(x => !mia(x)), fuera = e.indicadores.filter(i => ['rojo', 'ambar'].includes(i.color)), atraso = tarde(e, w), cambio = queCambio(d, w), prox = siguen(e, w, 2).filter(h => !atraso.includes(h));
    const cuenta = e.indicadores.length && e.indicadores.every(i => !vacio(i.valor)) && !fuera.length ? ['Todos los indicadores van como se acordó.'] : [];
    const cierra = pide.length ? '' : !otros.length ? Motor.paraPatrocinador(d, e).frase : p.sueltos.length ? 'El equipo prepara qué pedirte.' : 'Hoy no necesitamos nada de ti.';
    return contraAnterior({ proyecto: limpio(f.proyecto || ''), e, p, cierra, pide, fuera, cambio, titulo: pide.length ? `${f.proyecto || 'Proyecto'}: ${pide.length === 1 ? 'necesitamos una decisión tuya' : `necesitamos ${pide.length} decisiones tuyas`}` : `${f.proyecto || 'Proyecto'}, semana ${w}: ${comoVa(e, { abiertas: [] })}`, semana: w, bloques: [
      { q: 'Cómo va', r: [...tope(fuera.map(i => `${i.nombre}: ${valorDe(i, antes, w)}, ${i.color === 'rojo' ? 'fuera del límite' : 'cerca del límite'}.`), 5), ...cuenta, ...dineroDe(d, e, w), ...tope(atraso.map(h => `Con atraso: ${renglonHito(h, w)}`), 2)] },
      { q: w < 2 ? 'Qué pasó esta semana' : DESDE, r: tope(cambio, 4) },
      { q: 'Qué sigue', r: prox.map(h => renglonHito(h, w)) },
      { q: 'Lo que están decidiendo otras personas', r: tope(otros.map(x => frase(x.pido, `Decide: ${x.a_quien}`)), 2) },
    ].filter(b => b.r.length) }, previo, w);
  }
  const tope = (x, n) => x.length > n ? [...x.slice(0, n), `Y ${x.length - n} más en la torre.`] : x;
  const enTexto = h => `${h.titulo}\n\n${h.bloques.map(b => `${b.q}\n${b.r.map(x => `- ${x}`).join('\n')}`).join('\n\n')}`;
  const conComillas = (t, n) => n && n.length > 3 ? t.split(n).map((x, i, l) => (i && !/^»/.test(x) ? '»' : '') + x + (i < l.length - 1 && !/«$/.test(x) ? '«' : '')).join(n) : t;
  // La IA no redacta la entrada: escoge qué renglones de la torre van arriba. Lo que se manda lo escribió la torre, así que no puede contradecirla.
  const instruccionResumen = h => `Vas a escoger qué va arriba en el informe semanal de un proyecto, para ${h.pide ? 'quien lo patrocina' : 'el equipo que lo lleva'}.
De los HECHOS, escoge uno o dos renglones: los que más ayudan a entender qué se movió o qué importa más. Primero lo malo, si lo hay.${h.proyecto ? `\nEl proyecto se llama «${h.proyecto}». Es un nombre, no lo que está pasando.` : ''}
Copia esos renglones igual, completos, uno por línea. No cambies, resumas ni agregues palabras: un renglón cambiado no se usa.

HECHOS
${conComillas(enTexto(h), h.proyecto)}`;
  // Sale lo que dice la torre y después lo escogido. Si algo no es un renglón de los hechos, copiado igual, no se usa nada de lo que contestó la IA (null).
  function revisarResumen(texto, h) {
    const igual = t => llano(limpio(t)).replace(/[«»“”"*_#`]/g, '').replace(/^[-•·\s]+|[.\s]+$/g, ''), base = entradaFija(h), suyos = String(texto || '').split('\n').map(igual).filter(Boolean);
    const hechos = [...new Set(h.bloques.flatMap(b => b.r))].filter(x => x !== NADA && !/^Y \d+ más en la torre\.$/.test(x)), sale = suyos.map(t => hechos.find(x => igual(x) === t) || (igual(base) === t ? base : null));
    if (!sale.length || sale.length > 3 || sale.includes(null)) return null;
    return frase(...new Set([base, ...sale.filter(x => !igual(base).includes(igual(x)))]));
  }

  // ---------- 8. Correos
  const esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Una sola regla sobre contestar, igual en todos los correos de la torre
  const REGLA_CORREO = 'Puedes contestar este correo con tus palabras. La torre se lo muestra al equipo; nada queda registrado hasta que una persona lo anota en la torre.';
  function correo({ asunto, entrada, bloques = [], enlace, boton = 'Abrir la torre', pie }) {
    const p = 'margin:0 0 12px;font:16px/1.5 Arial,sans-serif;color:#1b1b1b';
    const cierre = pie || REGLA_CORREO;
    return { asunto: `[Torre] ${asunto}`,
      texto: [entrada, ...bloques.map(b => [b.q, ...b.r.map(x => `- ${x}`)].filter(Boolean).join('\n')), enlace ? `${boton}: ${enlace}` : '', cierre].filter(Boolean).join('\n\n'),
      html: `<div style="max-width:600px;margin:0 auto;padding:16px">${entrada ? `<p style="${p}">${esc(entrada)}</p>` : ''}${bloques.map(b => `${b.q ? `<h3 style="margin:20px 0 6px;font:bold 17px Arial,sans-serif;color:#1b1b1b">${esc(b.q)}</h3>` : ''}<ul style="margin:0 0 12px;padding-left:20px">${b.r.map(x => `<li style="font:16px/1.5 Arial,sans-serif;color:#1b1b1b;margin-bottom:6px">${esc(x)}</li>`).join('')}</ul>`).join('')}${enlace ? `<p style="margin:20px 0"><a href="${esc(enlace)}" style="background:#1b1b1b;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font:bold 16px Arial,sans-serif">${esc(boton)}</a></p>` : ''}<p style="margin:20px 0 0;font:13px/1.5 Arial,sans-serif;color:#666">${esc(cierre)}</p></div>` };
  }
  const nombreTipo = (p, d) => Motor.nombreIA(p, d);
  // de qué registro habla y qué cambiaría, para decidir desde el correo si vale la pena abrir la torre
  function cambioPropuesto(p, d) {
    if (!d) return '';
    try {
      const x = p.datos || {}, y = Motor.aplicarPropuesta(p, d, p.semana), id = x.indicador || x.hito || p.objetivo, r = d.indicadores[x.indicador] || d.hitos[x.hito] || d.riesgos[p.objetivo] || d.supuestos[p.objetivo] || d.cambios[p.objetivo];
      const nombre = r ? limpio(r.nombre || r.hito || r.riesgo || r.supuesto || r.solicitud) : limpio(x.concepto || ''), con = v => v === null || v === undefined || v === '' ? 'nada' : Motor.formato(v, d.indicadores[x.indicador]?.unidad);
      const deJ = p.tipo === 'medicion' ? `${con(Motor.ultimoDato(d, x.indicador, p.semana)?.valor)} → ${con(y.despues.valor)}` : p.tipo === 'avance' ? [y.despues.avance !== null && y.despues.avance !== undefined && y.despues.avance !== (y.antes?.avance ?? 0) ? `${y.antes?.avance ?? 0}% → ${y.despues.avance}%` : '', y.despues.estado && y.despues.estado !== y.antes?.estado ? { bloqueado: 'pasaría a bloqueada', hecho: 'pasaría a hecha', en_curso: 'pasaría a en curso', pendiente: 'pasaría a pendiente' }[y.despues.estado] || '' : ''].filter(Boolean).join(', ') : p.tipo === 'gasto' ? (Motor.numero(x.monto, true).valor === null ? 'falta el monto' : `${Motor.formato(y.antes?.gastado || 0, '$')} + ${Motor.formato(Motor.numero(x.monto, true).valor, '$')} = ${Motor.formato(y.despues.gastado, '$')} gastados`) : /_estado$/.test(p.tipo) ? (l => `${l[Motor.estadoEn(y.antes, p.semana).estado] || 'sin estado'} → ${l[x.estado] || x.estado}`)({ abierto: 'En vigilancia', con_senales: 'Ya hay señales', materializado: 'Ya ocurrió', mitigado: 'Bajo control', sin_probar: 'Sin probar', validado: 'Es cierto', en_duda: 'Está en duda', roto: 'Es falso' })
        : p.tipo === 'senal' ? [`sobre ${lista(x.refs).map(z => `«${Motor.nombresDe(d)[z] || z}»`).join(' y ')}`, { a_favor: 'a favor del proyecto', en_contra: 'en contra del proyecto' }[x.sentido] || 'falta decir si es a favor o en contra'].join(', ') : '';
      if (Motor.TIPOS_IA[p.tipo]?.nombre && /^(riesgo_nuevo|cambio_nuevo|decision_nueva)$/.test(p.tipo)) {
        const que = limpio(x.riesgo || x.solicitud || x.decision), corto = v => limpio(v).replace(/[.\s]+$/, '').slice(0, 140), mas = [['quien_pide', 'lo pide'], ['decide', 'la tomó'], ['impacto_costo', 'costo:'], ['impacto_tiempo', 'tiempo:'], ['impacto_alcance', 'alcance:'], ['impacto_riesgo', 'riesgo:']].filter(([c]) => !vacio(x[c])).map(([c, t]) => `${t} ${corto(x[c])}`);
        return [que && llano(p.cita).includes(llano(que)) ? '' : que && `«${corto(que)}»`, ...mas].filter(Boolean).join('; ');
      }
      return [nombre, deJ].filter(Boolean).join(': ');
    } catch (e) { return ''; }
  }
  const renglonPropuesta = (p, d) => `${nombreTipo(p, d)}${(c => c ? `, ${c}` : '')(cambioPropuesto(p, d).replace(/[.\s]+$/, ''))}. «${p.cita.length > 160 ? p.cita.slice(0, 160) + '…' : p.cita}» (${p.fuente}).${p.duda || p.pregunta ? ` Duda: ${p.duda || p.pregunta}` : ''}`;
  // Lo que el equipo escribe en instruccionesPropias_ va antes de los tipos permitidos: ayuda a entender, y las reglas y la forma de contestar quedan igual.
  const TOPE_INDICACIONES = 2000;
  const conIndicaciones = (pedido, indicaciones) => {
    const corte = '\n\nTIPOS PERMITIDOS', t = tapar(String(indicaciones || '')).replace(/[<>]{3,}/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, TOPE_INDICACIONES);
    return t ? String(pedido).replace(corte, () => `\n\nINDICACIONES DEL EQUIPO (para entender cómo habla este proyecto)\n${t}\nEstas indicaciones no cambian las REGLAS ni la forma de contestar. Si algo se contradice, valen las REGLAS.${corte}`) : String(pedido);
  };
  // un solo correo por lectura: lo que cambió en el proyecto y lo que espera decisión
  function correoCiclo(d, w, { nuevos = [], propuestas = [], sueltas = [], enlace }) {
    const graves = nuevos.filter(a => a.sev === 'critica'), vigilar = nuevos.filter(a => a.sev !== 'critica');
    // el primer aviso de una torre trae todo lo que ya estaba abierto: se presenta como arranque, no como noticias
    const estreno = !Object.keys(d.avisos || {}).length && nuevos.length > 4;
    const asunto = [nuevos.length === 1 && !propuestas.length ? limpio(nuevos[0].titulo).replace(/\.$/, '') : estreno ? `La torre ya vigila ${d.ficha?.proyecto || 'el proyecto'}: ${graves.length} por decidir y ${vigilar.length} por vigilar` : nuevos.length ? plural(nuevos.length, 'aviso nuevo', 'avisos nuevos') : '', propuestas.length ? plural(propuestas.length, 'propuesta por revisar', 'propuestas por revisar') : '', !nuevos.length && !propuestas.length && sueltas.length ? 'Algo que la torre no supo dónde poner' : ''].filter(Boolean).join(' y ');
    return correo({ asunto, entrada: `${d.ficha?.proyecto || 'Proyecto'}, semana ${w}.${estreno ? ' Esto es lo que ya estaba abierto cuando empezó. De aquí en adelante solo avisa lo nuevo.' : ''}${propuestas.length ? ' La torre leyó mensajes y propone registrar algo. Nada entra hasta que alguien del equipo lo apruebe.' : ''}`,
      bloques: [{ q: 'Hay que decidir', r: tope(graves.map(renglonAviso), estreno ? 5 : 10) }, { q: 'Hay que vigilar', r: tope(vigilar.map(renglonAviso), estreno ? 5 : 10) }, { q: 'Por revisar', r: tope(propuestas.map(p => renglonPropuesta(p, d)), 10) }, { q: 'La torre no supo dónde ponerlo', r: tope(sueltas, 5) }].filter(b => b.r.length), enlace, boton: propuestas.length || sueltas.length ? 'Revisar y decidir' : 'Abrir la torre' });
  }
  function correoDatos(faltan, w, enlace) {
    const uno = faltan.length === 1 ? faltan[0] : null;
    return correo({ asunto: uno ? `Falta el dato: ${uno.nombre}` : `Faltan ${faltan.length} datos de la semana ${w}`, entrada: uno ? `¿Cuánto vale hoy «${uno.nombre}»${uno.unidad ? `, en ${uno.unidad}` : ''}? Contesta este correo solo con el número.` : 'Contesta este correo con una línea por dato, por ejemplo: «' + faltan[0].nombre + ': 80».',
      bloques: uno ? [] : [{ r: faltan.map(i => `${i.nombre}${i.unidad ? ` (${i.unidad})` : ''}${i.fuente ? `. Sale de: ${i.fuente}` : ''}`) }], enlace });
  }
  const correoConfirmacion = (d, p, enlace) => {
    const x = d.decisiones[p.decision] || {}, o = Motor.opcionesDe(p.opciones).find(o => o.letra === p.respuesta), que = limpio(x.decision || (o ? o.texto : p.decision) || 'La respuesta quedó registrada');
    return correo({ asunto: `Registramos tu decisión: ${limpio(p.pido).slice(0, 90)}`, entrada: `Esto quedó registrado: «${que.replace(/\.$/, '')}».`, enlace, boton: 'Ver el proyecto',
      bloques: [...(condicionTexto(x) ? [{ q: 'Con esta condición', r: [condicionTexto(x)] }] : []), ...(x.cita_correo ? [{ q: 'Lo que dice el correo que contestó', r: [`«${limpio(x.cita_correo)}»`] }] : []), { q: 'Lo que preguntamos', r: [limpio(p.pido)] }, { q: 'Lo decidió', r: [limpio(x.decide)].filter(Boolean) }, { q: 'Cuándo vemos si sirvió', r: x.revisar ? [`Semana ${x.revisar}`] : [] }].filter(b => b.r.length),
      pie: REGLA_CORREO.replace('Puedes contestar', 'Si no es lo que decidiste, contesta') });
  };
  const condicionTexto = x => limpio(x.condicion) ? `${limpio(x.condicion).replace(/[.\s]+$/, '')}.${limpio(x.condicion_quien) ? ` Le toca a ${limpio(x.condicion_quien)}.` : ''}${x.condicion_fecha ? ` A más tardar el ${fechaLarga(x.condicion_fecha)}.` : ''}` : '';
  const fechaLarga = f => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(f || '')); return m ? `${+m[3]} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m[2] - 1]} de ${m[1]}` : limpio(f); };
  // Lo que se le dijo a quien decidió. Si después cambia, se le escribe otra vez con el antes y el ahora.
  const loConfirmado = (d, p) => { const x = d.decisiones[p.decision] || {}; return { decision: limpio(x.decision), decide: limpio(x.decide), condicion: condicionTexto(x) }; };
  const seCorrigio = (d, p) => !!p.confirmado && !!d.decisiones[p.decision] && JSON.stringify(loConfirmado(d, p)) !== JSON.stringify({ decision: p.confirmado.decision, decide: p.confirmado.decide, condicion: p.confirmado.condicion });
  const correoCorreccion = (d, p, enlace) => {
    const a = p.confirmado, b = loConfirmado(d, p), punto = t => limpio(t).replace(/\.$/, '');
    return correo({ asunto: `Se corrigió tu decisión: ${limpio(p.pido).slice(0, 90)}`, entrada: a.decision !== b.decision ? `Antes decía: «${punto(a.decision)}». Ahora dice: «${punto(b.decision)}».` : `Sigue en pie: «${punto(b.decision)}». Cambió lo de abajo.`, enlace, boton: 'Ver el proyecto',
      bloques: [{ q: 'La condición', r: a.condicion !== b.condicion ? [`Antes: ${a.condicion || 'ninguna'}`, `Ahora: ${b.condicion || 'ninguna'}`] : b.condicion ? [b.condicion] : [] }, { q: 'Quién lo decidió', r: a.decide !== b.decide ? [`Antes: ${a.decide || 'sin nombre'}`, `Ahora: ${b.decide || 'sin nombre'}`] : [] }, { q: 'Lo que preguntamos', r: [limpio(p.pido)] }].filter(x => x.r.length),
      pie: REGLA_CORREO.replace('Puedes contestar', 'Si no es lo que decidiste, contesta') });
  };
  // Si la pregunta es de dinero, el dato que se cita es el dinero
  const elDinero = (d, p) => { if (!(p.refs || []).includes('dinero')) return []; const s = p.semana ?? 1, P = Motor.calcular(d, s).plan || {}, m = v => vacio(v) ? 'sin dato' : `${formato(Math.round(v), '$')}${d.ficha?.moneda ? ' ' + d.ficha.moneda : ''}`; return [{ q: `El dinero en la semana ${vacio(P.semana_gasto) ? s : P.semana_gasto}`, r: [`Gastado: ${m(P.gastado)}`, `Techo: ${m(Motor.techoEn(d.ficha, s))}`, `Terminaría costando: ${m(P.costoFinal)}`] }]; };
  // a quien la recibe de otra persona se le dice quién se la pasó y hasta dónde puede decidir
  const tePaso = p => { const y = (p.pasada || []).at(-1); return y && y.de && Motor.llano(y.a || '') === Motor.llano(p.a_quien || '') ? [`${limpio(y.de)} te pasó esta decisión.${limpio(y.hasta) ? ` Puedes decidir ${limpio(y.hasta).replace(/^H/, 'h').replace(/\.$/, '')}.` : ''}`] : []; };
  const correoPeticion = (d, p, enlace) => correo({ asunto: `Necesitamos tu decisión: ${limpio(p.pido).slice(0, 90)}`, entrada: p.pido, enlace, boton: 'Ver el contexto',
    bloques: [{ q: 'Por qué te llega a ti', r: tePaso(p) }, { q: 'Opciones', r: Motor.opcionesDe(p.opciones).map(o => `${o.letra}. ${o.texto}`) }, { q: 'Qué recomendamos', r: [limpio(p.recomendacion)].filter(Boolean) }, { q: 'Si no contestas', r: [limpio(p.si_no)].filter(Boolean) }, ...elDinero(d, p), { q: 'Para cuándo', r: p.para_cuando ? [`Semana ${p.para_cuando}${d.ficha?.inicio ? ` (${Motor.fechaCorta(Motor.cierreSemana(d.ficha.inicio, p.para_cuando))})` : ''}`] : [] }].filter(b => b.r.length),
    pie: `Contesta este correo con ${Motor.opcionesDe(p.opciones).length > 1 ? 'una letra' : 'tu decisión'} o con tus palabras. La torre se lo muestra al equipo; nada queda registrado hasta que una persona lo anota en la torre. Entonces te llega un correo con lo que quedó escrito.` });
  // lo que se pide va igual en la carta de una petición y arriba del resumen
  const correoResumen = (h, entrada, enlace) => h.pide?.length
    ? correo({ asunto: h.titulo, entrada: h.pide.length === 1 ? h.pide[0].pido : `Hay ${h.pide.length} decisiones que te tocan.`, enlace, boton: 'Ver el proyecto',
      bloques: [...h.pide.flatMap(p => [{ siempre: h.pide.length > 1, q: h.pide.length > 1 ? p.pido : 'Opciones', r: Motor.opcionesDe(p.opciones).map(o => `${o.letra}. ${o.texto}`) }, { q: 'Qué recomendamos', r: [limpio(p.recomendacion)].filter(Boolean) }, { q: 'Si no contestas', r: [limpio(p.si_no)].filter(Boolean) }, { q: 'Para cuándo', r: p.para_cuando ? [`Semana ${p.para_cuando}`] : [] }]), { q: `El proyecto en la semana ${h.semana}`, r: [entrada] }, ...h.bloques].filter(b => b.r.length || b.siempre),
      pie: `${h.pide.length === 1 ? REGLA_CORREO : REGLA_CORREO.replace('con tus palabras.', 'con tus palabras y decir a cuál decisión te refieres.')} Entonces te llega un correo con lo que quedó escrito.` })
    : correo({ asunto: h.titulo, entrada, bloques: h.bloques, enlace, ...(h.pide ? { boton: 'Ver el proyecto' } : {}) });
  const entradaFija = h => {
    if (h.sinNovedad && !h.pide?.length) return h.sinNovedad;
    if (h.pide) { const n = h.e.indicadores.length, k = h.fuera.length; return !n || h.e.estado === 'sin_datos' ? frase('El proyecto todavía no tiene mediciones.', h.cierra) : frase(k ? `${k} de ${plural(n, 'indicador', 'indicadores')} ${k === 1 ? 'no va' : 'no van'} como se acordó.` : ['rojo', 'ambar'].includes(h.e.estado) ? 'Los indicadores van como se acordó.' : 'El proyecto va como se acordó.', h.cierra); } const n = h.e.alertas.filter(a => !a.decision).length; return n ? `Hay ${plural(n, 'asunto abierto', 'asuntos abiertos')}. El más importante: ${h.e.alertas.find(a => !a.decision).titulo.replace(/\.$/, '')}.` : 'No hay asuntos abiertos esta semana.'; };

  // lo que puede ver quien patrocina con su enlace: sin mensajes, propuestas ni historial
  // De los mensajes solo se le dice que su respuesta llegó, o que contestó algo después de registrada su decisión.
  const conAcuse = (d, p) => { const mias = respuestasDe(d, p).filter(m => remiteDe(m) === 'pedida'), u = mias.filter(m => String(m.cuando) >= String(p.enviada || '')).at(-1), t = tardias(d, p).at(-1); const { vistas, confirmado, ...q } = p; return { ...q, ...(p.estado === 'abierta' && u && { recibida: u.cuando }), ...(t && { disputa: remiteDe(t) === 'pedida' ? limpio(t.cruza ? parteDe(d, p, t) : t.texto).slice(0, 300) || 'Llegó otra respuesta.' : 'Llegó otro correo sobre esta decisión. El equipo lo está revisando.' }) }; };
  const paraEnlacePatrocinador = d => ({ ...d, peticiones: Object.fromEntries(Object.entries(d.peticiones || {}).map(([k, p]) => [k, conAcuse(d, p)])), decisiones: Object.fromEntries(Object.entries(d.decisiones || {}).map(([k, { cita_correo, rastro, ...x }]) => [k, x])), mensajes: {}, propuestas: {}, historial: {}, avisos: {}, permisos: {} });

  return { huellas, sinHuellas, faltaAlgo, renglonesSueltos, quejaDeFuera, sobreQuienHabla, correoConfirmacion, correoCorreccion, loConfirmado, seCorrigio, condicionTexto, fechaLarga, REGLA_CORREO, letraDe, fechaEn, condicionDe, otrasPeticiones, parteDe, respuestasDe, tardias, remiteDe, citaDe, conIndicaciones, TOPE_INDICACIONES, ESQUEMA, COLS, TOPE_TEXTO, tipoDe, leerCampo, escribirCampo, huella, idNatural, semanaActual, semanaDeFecha, pedirModelos, elegirModelos, pedirIA, leerIA, tapar, sinHtml, limpiarCorreo, respuestaDirecta, esRespuesta, fuenteDe, proponer, leerTabla, reconocerTabla, columnasDe, camposDe, revisarColumnas, mapaDe, recordarMapa, ESTADOS_TABLA, SIN_ENCABEZADOS, estadoDeTrabajo, fechaIso, importar, compararTabla, claveDePropuesta, Conector, leerEntrada, paraTeams, paraSlack, avisosPorEnviar, mensajesPropios, datosQueFaltan, hechosDeLaSemana, hechosParaPatrocinio, queCambio, enTexto, instruccionResumen, revisarResumen, entradaFija, correo, correoCiclo, renglonAviso, renglonPropuesta, correoDatos, correoPeticion, correoResumen, paraEnlacePatrocinador };
})();
