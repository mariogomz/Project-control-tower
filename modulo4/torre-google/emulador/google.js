// Un Google de práctica: ejecuta el Codigo.gs de verdad con servicios imitados. No es Google: ver LEEME.md.
const vm = require('vm'), { execFileSync } = require('child_process'), crypto = require('crypto');
const MES = 30 * 864e5;
const partesFecha = (d, zona) => { const o = {}; for (const p of new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }).formatToParts(d)) o[p.type] = p.value; return o; };
const DIAS = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
const formatear = (d, zona, f) => { const p = partesFecha(d, zona); return f.replace(/'([^']*)'|yyyy|MM|dd|HH|H|mm|ss|u/g, (m, q) => q !== undefined ? q : ({ yyyy: p.year, MM: p.month, dd: p.day, HH: p.hour, H: String(Number(p.hour)), mm: p.minute, ss: p.second, u: String(DIAS[p.weekday]) })[m]); };
class Pausa extends Error { }

const hechos = new Map(), compilar = (n, t) => { const k = n + '\n' + t; if (!hechos.has(k)) hechos.set(k, new vm.Script(t, { filename: n })); return hechos.get(k); };
class Mundo {
  constructor({ archivos = {}, cuenta = 'torre.practica@gmail.com', zona = 'America/Mexico_City', ahora = Date.now(), red = null } = {}) {
    this.e = { archivos: { ...archivos }, versiones: [], cuenta, zona, ahora, props: {}, libros: {}, activo: 'libro1', hilos: [], enviados: [], relojes: [], bitacora: [], n: 1, cuota: 100 };
    this.semilla = cuenta; this.red = red; this.libro('libro1', 'Torre de control', ['Hoja 1']); this.cuentaDe = { llamadas: 0 };
  }
  libro(id, nombre, hojas) { this.e.libros[id] = { id, nombre, hojas: hojas.map((n, i) => ({ gid: i ? 1000 + this.e.n++ : 0, nombre: n, max: [1000, 26], celdas: [], formatos: {}, oculta: false })) }; return this.e.libros[id]; }
  implementar() { this.e.versiones.push({ ...this.e.archivos }); return this.e.versiones.length; }
  url(v) { return 'https://script.google.com/macros/s/PRACTICA/' + (v || 'exec'); }
  // Un correo que llega. `para` por omisión es la dirección de la torre.
  llega({ de, para, asunto = '', texto = '', hilo, adjuntos = 0, cuando }) {
    para = para || this.e.cuenta.replace('@', '+torre@');
    let h = this.e.hilos.find(x => x.id === hilo);
    if (!h) { h = { id: 'h' + this.e.n++, etiquetas: [], mensajes: [] }; this.e.hilos.unshift(h); }
    const m = { id: 'm' + this.e.n++, de, para, asunto, texto, cuando: cuando || this.e.ahora, adjuntos }; h.mensajes.push(m); return h.id;
  }
  pasar(minutos) { // corre los relojes que tocan
    const hecho = [];
    for (let i = 0; i < minutos; i++) {
      this.e.ahora += 60000; const d = new Date(this.e.ahora), p = partesFecha(d, this.e.zona);
      for (const r of [...this.e.relojes]) {
        const toca = r.cada ? this.e.ahora - r.ultimo >= r.cada * 60000 : DIAS[p.weekday] === r.dia && Number(p.hour) === r.hora && Number(p.minute) === r.minuto;
        if (!toca) continue; r.ultimo = this.e.ahora;
        try { this.correr(r.fn, [{}], { origen: 'reloj' }); hecho.push(r.fn); } catch (x) { hecho.push(`${r.fn} falló: ${x.message}`); this.e.bitacora.push({ cuando: this.e.ahora, fn: r.fn, error: x.message }); }
      }
    }
    return hecho;
  }
  // origen: hoja (menú) | web | reloj. Web usa la versión publicada; lo demás, lo guardado en el editor.
  correr(fn, args = [], { origen = 'hoja', version, respuestas } = {}) {
    const fuente = origen === 'web' && version !== 'dev' ? this.e.versiones.at(-1) : this.e.archivos;
    if (!fuente) throw new Error('La página no está publicada.');
    const gs = Object.keys(fuente).filter(n => n.endsWith('.gs')).sort();
    const antes = this.cuentaDe = { llamadas: 0, red: 0, celdas: 0 }, foto = respuestas ? structuredClone(this.e) : null, t0 = process.hrtime.bigint();
    const ctx = vm.createContext(this.servicios(origen, fuente, respuestas)); let sale;
    try {
      for (const n of gs) compilar(n, fuente[n]).runInContext(ctx);
      if (typeof ctx[fn] !== 'function') throw new Error(`Script function not found: ${fn}`);
      ctx.__a = JSON.stringify(args); sale = vm.runInContext(`${fn}(...JSON.parse(__a))`, ctx, { timeout: 360000 });
    } catch (x) { if (x instanceof Pausa) { this.e = foto; throw x; } throw x; }
    antes.ms = Number(process.hrtime.bigint() - t0) / 1e6;
    return sale;
  }
  servicios(origen, fuente, respuestas) {
    const M = this, C = this.cuentaDe, cuenta = () => { C.llamadas++; };
    const RealDate = Date; class Fecha extends RealDate { constructor(...a) { if (a.length) super(...a); else super(M.e.ahora); } static now() { return M.e.ahora; } }
    const exige = (c, m) => { if (!c) throw new Error(m); };
    const alaCelda = (v, f) => {
      exige(v !== undefined, 'Emulador: se escribió undefined en una celda');
      if (v === null) return ''; if (typeof v !== 'string') { exige(typeof v !== 'object' || v instanceof RealDate, 'Emulador: se escribió un objeto en una celda'); return v; }
      exige(v.length <= 50000, 'Your input contains more than the maximum of 50000 characters in a single cell.');
      if (v[0] === '=') return '#ERROR!'; if (v[0] === "'") return v.slice(1); if (f === '@') return v;
      if (/^\s*-?\d+(\.\d+)?\s*$/.test(v)) return Number(v); if (/^\d{4}-\d\d-\d\d$/.test(v)) return new RealDate(v + 'T06:00:00Z'); if (/^(true|false)$/i.test(v)) return /^t/i.test(v);
      return v;
    };
    const Rango = (h, f, c, nf, nc) => {
      exige(f >= 1 && c >= 1 && nf >= 1 && nc >= 1, 'The number of rows in the range must be at least 1.');
      exige(f + nf - 1 <= h.max[0] && c + nc - 1 <= h.max[1], 'The coordinates of the range are outside the dimensions of the sheet.');
      const r = {
        getValues: () => { cuenta(); C.celdas += nf * nc; return Array.from({ length: nf }, (_, i) => Array.from({ length: nc }, (_, j) => { const v = h.celdas[f - 1 + i]?.[c - 1 + j]; return v === undefined ? '' : v instanceof RealDate ? new Fecha(v.getTime()) : v; })); },
        getDisplayValues: () => r.getValues().map(x => x.map(v => v instanceof RealDate ? formatear(v, M.e.zona, 'yyyy-MM-dd') : typeof v === 'boolean' ? String(v).toUpperCase() : String(v))),
        setValues: v => { cuenta(); C.celdas += nf * nc; exige(v.length === nf && v.every(x => x.length === nc), `The number of columns in the data does not match the number of columns in the range (${v.length}x${v[0]?.length} en ${nf}x${nc}).`);
          v.forEach((x, i) => x.forEach((y, j) => { const F = f - 1 + i, K = c - 1 + j; (h.celdas[F] ||= [])[K] = alaCelda(y, h.formatos[K] || ''); })); return r; },
        setValue: v => r.setValues(Array.from({ length: nf }, () => Array(nc).fill(v))), getValue: () => r.getValues()[0][0],
        setNumberFormat: x => { cuenta(); for (let j = 0; j < nc; j++) h.formatos[c - 1 + j] = x; return r; },
        clearContent: () => { cuenta(); for (let i = 0; i < nf; i++) for (let j = 0; j < nc; j++) if (h.celdas[f - 1 + i]) h.celdas[f - 1 + i][c - 1 + j] = ''; return r; },
        setFontWeight: () => r, setFontSize: () => r, setWrap: () => r, setBackground: () => r, setFontColor: () => r,
      }; return r;
    };
    const lleno = v => v !== '' && v !== undefined && v !== null;
    const Hoja = (l, h) => {
      const ultFila = () => { for (let i = h.celdas.length; i > 0; i--) if (h.celdas[i - 1]?.some(lleno)) return i; return 0; }, ultCol = () => Math.max(0, ...h.celdas.map(f => { if (!f) return 0; for (let j = f.length; j > 0; j--) if (lleno(f[j - 1])) return j; return 0; }));
      const s = {
        getName: () => h.nombre, setName: n => { exige(!l.hojas.some(x => x !== h && x.nombre === n), `A sheet with the name "${n}" already exists.`); h.nombre = n; return s; }, getSheetId: () => h.gid,
        getLastRow: () => (cuenta(), ultFila()), getLastColumn: () => (cuenta(), ultCol()), getMaxRows: () => h.max[0], getMaxColumns: () => h.max[1],
        getRange: (f, c, nf = 1, nc = 1) => { exige(typeof f === 'number', 'Emulador: getRange solo con números'); return Rango(h, f, c, nf, nc); }, getDataRange: () => Rango(h, 1, 1, Math.max(1, ultFila()), Math.max(1, ultCol())),
        deleteRow: n => s.deleteRows(n, 1), deleteRows: (n, k) => { cuenta(); exige(n >= 1 && n + k - 1 <= h.max[0], 'Those rows are out of bounds.'); exige(h.max[0] - k > (h.fijas || 0), 'Sorry, it is not possible to delete all non-frozen rows.'); h.celdas.length = Math.max(h.celdas.length, 0); h.celdas.splice(n - 1, k); h.max[0] -= k; },
        insertRowsAfter: (n, k) => { cuenta(); while (h.celdas.length < n) h.celdas.push([]); h.celdas.splice(n, 0, ...Array.from({ length: k }, () => [])); h.max[0] += k; return s; }, insertColumnsAfter: (n, k) => { cuenta(); exige(n === h.max[1], 'Emulador: columnas solo al final'); h.max[1] += k; return s; },
        appendRow: v => { const n = ultFila() + 1; if (n > h.max[0]) h.max[0]++; if (v.length > h.max[1]) h.max[1] = v.length; Rango(h, n, 1, 1, v.length).setValues([v]); return s; },
        setFrozenRows: n => { h.fijas = n; }, setColumnWidth: () => s, hideSheet: () => { h.oculta = true; return s; }, clear: () => { h.celdas = []; return s; },
      }; return s;
    };
    const Libro = l => ({
      getId: () => l.id, getName: () => l.nombre, getSpreadsheetTimeZone: () => M.e.zona, getUrl: () => 'https://docs.google.com/spreadsheets/d/' + l.id, getSheets: () => l.hojas.map(h => Hoja(l, h)),
      getSheetByName: n => { cuenta(); const h = l.hojas.find(x => x.nombre === n); return h ? Hoja(l, h) : null; },
      insertSheet: (n, i) => { cuenta(); exige(!l.hojas.some(x => x.nombre === n), `A sheet with the name "${n}" already exists. Please enter another name.`); const h = { gid: 1000 + M.e.n++, nombre: n, max: [1000, 26], celdas: [], formatos: {}, oculta: false }; l.hojas.splice(i ?? l.hojas.length, 0, h); return Hoja(l, h); },
    });
    let turno = 0;
    const responder = (tipo, titulo, texto, botones) => { if (origen !== 'hoja') throw new Error('Cannot call SpreadsheetApp.getUi() from this context.'); if (this.pausada) throw new Pausa('pausa');
      const soloAvisa = tipo === 'html' || tipo === 'alert' && botones !== 'YES_NO';
      if (respuestas && !soloAvisa) { if (turno < respuestas.length) return respuestas[turno++]; this.pausada = true; this.pregunta = { tipo, titulo, texto, botones }; throw new Pausa('pausa'); }
      (this.dichos ||= []).push({ tipo, titulo, texto }); const r = tipo === 'alert' && botones !== 'YES_NO' ? 'OK' : (this.contestar || []).shift(); return r === undefined ? null : r; };
    this.pausada = false;
    const menu = nombre => { const m = { nombre, items: [], addItem: (t, f) => { m.items.push({ t, f }); return m; }, addSeparator: () => { m.items.push({ raya: true }); return m; }, addSubMenu: x => { m.items.push({ t: x.nombre, sub: x.items }); return m; }, addToUi: () => { M.menu = { nombre, items: m.items }; } }; return m; };
    const ui = { ButtonSet: { OK: 'OK', OK_CANCEL: 'OK_CANCEL', YES_NO: 'YES_NO' }, Button: { OK: 'ok', YES: 'yes', NO: 'no', CANCEL: 'cancel', CLOSE: 'close' }, createMenu: menu,
      alert: (a, b, c) => { const r = responder('alert', b === undefined ? '' : a, b === undefined ? a : b, c || 'OK'); return c === 'YES_NO' ? (r ? 'yes' : 'no') : 'ok'; },
      prompt: (a, b, c) => { const r = responder('prompt', a, b, c); return { getSelectedButton: () => r === null || r === undefined ? 'cancel' : 'ok', getResponseText: () => String(r ?? '') }; },
      showModalDialog: (h, t) => { responder('html', t, h.getContent(), 'OK'); } };
    const Html = c => { const o = { contenido: String(c), titulo: '', getContent: () => o.contenido, setTitle: t => { o.titulo = t; return o; }, addMetaTag: (n) => { exige(['viewport', 'apple-mobile-web-app-capable', 'mobile-web-app-capable', 'google-site-verification'].includes(n), 'The specified meta tag is not allowed in this context.'); return o; }, setXFrameOptionsMode: m => { o.marco = m; return o; }, setWidth: () => o, setHeight: () => o }; return o; };
    const props = { getProperty: k => (cuenta(), k in M.e.props ? M.e.props[k] : null), getProperties: () => (cuenta(), { ...M.e.props }), setProperty: (k, v) => { cuenta(); v = String(v); exige(Buffer.byteLength(v) <= 9216, 'Argument too large: value'); M.e.props[k] = v; exige(Buffer.byteLength(JSON.stringify(M.e.props)) < 500000, 'You have exceeded the property storage quota.'); return props; }, deleteProperty: k => { cuenta(); delete M.e.props[k]; return props; } };
    const Mensaje = m => ({ getId: () => m.id, getFrom: () => m.de, getTo: () => m.para, getSubject: () => m.asunto, getPlainBody: () => m.texto.replace(/\n/g, '\r\n'), getDate: () => new Fecha(m.cuando), isDraft: () => !!m.borrador, getAttachments: () => Array(m.adjuntos || 0).fill({}) });
    const reloj = fn => { const r = { fn, ultimo: M.e.ahora }; const listo = { create: () => { cuenta(); exige(M.e.relojes.length < 20, 'This script has too many triggers.'); r.id = 't' + M.e.n++; M.e.relojes.push(r); return r; } };
      const t = { timeBased: () => t, everyMinutes: n => { exige([1, 5, 10, 15, 30].includes(n), 'minutes must be 1, 5, 10, 15 or 30'); r.cada = n; return listo; }, everyHours: n => { r.cada = n * 60; return listo; }, onWeekDay: d => { exige(d, 'dia'); r.dia = d; return t; }, atHour: h => { r.hora = h; r.minuto = (M.e.n * 7) % 60; return listo; } }; return t; };
    return {
      Date: Fecha, console: { log: (...a) => M.e.bitacora.push({ cuando: M.e.ahora, log: a.join(' ') }), warn: (...a) => M.e.bitacora.push({ cuando: M.e.ahora, log: a.join(' ') }), error: (...a) => M.e.bitacora.push({ cuando: M.e.ahora, log: a.join(' ') }) },
      SpreadsheetApp: { getActiveSpreadsheet: () => (cuenta(), Libro(M.e.libros[M.e.activo])), openById: id => { cuenta(); exige(M.e.libros[id], 'Unexpected error while getting the method or property openById on object SpreadsheetApp.'); return Libro(M.e.libros[id]); }, openByUrl: u => { cuenta(); const l = Object.values(M.e.libros).find(x => u.includes('/d/' + x.id)); exige(l, 'You do not have permission to access the requested document.'); return Libro(l); }, flush: cuenta, getUi: () => { if (origen !== 'hoja') throw new Error('Cannot call SpreadsheetApp.getUi() from this context.'); return ui; } },
      GmailApp: { getMessageById: id => { cuenta(); const m = M.e.hilos.flatMap(h => h.mensajes).find(x => x.id === id); return m ? Mensaje(m) : null; }, search: (q, a = 0, n = 500) => { cuenta(); const dias = Number((q.match(/newer_than:(\d+)d/) || [])[1] || 9999), dir = [...q.matchAll(/(?:to|deliveredto):([^\s)]+)/g)].map(x => x[1].toLowerCase()), eti = [...q.matchAll(/label:([^\s)]+)/g)].map(x => x[1]);
        return M.e.hilos.filter(h => h.mensajes.some(m => M.e.ahora - m.cuando < dias * 864e5) && (!(dir.length + eti.length) || h.etiquetas.some(x => eti.includes(x)) || h.mensajes.some(m => dir.some(d => m.para.toLowerCase().includes(d))))).slice(a, a + n).map(h => ({ getId: () => h.id, getMessageCount: () => h.mensajes.length, getMessages: () => (cuenta(), h.mensajes.map(Mensaje)) })); } },
      MailApp: { getRemainingDailyQuota: () => M.e.cuota, sendEmail: o => { cuenta(); const para = String(o.to).split(','); exige(o.to && para.every(x => /^\S+@\S+\.\S+$/.test(x.trim())), `Invalid email: ${o.to}`); exige(M.e.cuota >= para.length, 'Service invoked too many times for one day: email.'); M.e.cuota -= para.length; M.e.enviados.push({ cuando: M.e.ahora, para: o.to, asunto: o.subject, texto: o.body, html: o.htmlBody, responderA: o.replyTo });
        if (para.some(x => x.trim() === M.e.cuenta)) M.llega({ de: `Torre de control <${M.e.cuenta}>`, para: M.e.cuenta, asunto: o.subject, texto: o.body }); } },
      UrlFetchApp: { fetch: (url, p = {}) => { cuenta(); C.red++; exige(/^https?:\/\//.test(url), 'Invalid argument: ' + url); for (const k of Object.keys(p)) exige(['method', 'headers', 'contentType', 'payload', 'muteHttpExceptions', 'followRedirects', 'validateHttpsCertificates', 'escaping', 'timeoutSeconds'].includes(k), 'Attribute provided with invalid value: ' + k); if (p.headers) for (const [k, v] of Object.entries(p.headers)) exige(typeof v === 'string' && !/[\r\n]/.test(v), 'Attribute provided with invalid value: Header:' + k);
        const r = (M.red && M.red(url, p, M)) || { estado: 599, cuerpo: 'Emulador: sin red' }; if (r.falla) throw new Error(r.falla); if (r.estado >= 400 && !p.muteHttpExceptions) throw new Error(`Request failed for ${url} returned code ${r.estado}.`);
        return { getResponseCode: () => r.estado, getContentText: () => typeof r.cuerpo === 'string' ? r.cuerpo : JSON.stringify(r.cuerpo), getHeaders: () => ({}) }; } },
      PropertiesService: { getScriptProperties: () => props },
      ScriptApp: { getService: () => ({ getUrl: () => M.e.versiones.length ? M.url(origen === 'web' ? 'exec' : 'dev') : null }), getProjectTriggers: () => (cuenta(), M.e.relojes.map(r => ({ getHandlerFunction: () => r.fn, getUniqueId: () => r.id, _r: r }))), deleteTrigger: t => { cuenta(); M.e.relojes = M.e.relojes.filter(r => r !== t._r); }, newTrigger: reloj, WeekDay: { MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3, THURSDAY: 4, FRIDAY: 5, SATURDAY: 6, SUNDAY: 7 } },
      HtmlService: { createHtmlOutput: Html, createHtmlOutputFromFile: n => { exige(fuente[n + '.html'] !== undefined, `No HTML file named ${n} was found.`); return Html(fuente[n + '.html']); }, XFrameOptionsMode: { ALLOWALL: 'ALLOWALL', DEFAULT: 'DEFAULT' } },
      ContentService: { MimeType: { JSON: 'application/json', TEXT: 'text/plain' }, createTextOutput: t => { const o = { contenido: t, setMimeType: m => { o.tipo = m; return o; }, getContent: () => t }; return o; } },
      LockService: { getScriptLock: () => ({ waitLock: () => { cuenta(); if (M.ocupado) throw new Error('Lock timeout: another process was holding the lock for too long.'); }, tryLock: () => !M.ocupado, releaseLock: () => { }, hasLock: () => true }) },
      Utilities: { formatDate: (d, z, f) => formatear(d, z, f), getUuid: () => { const h = crypto.createHash('sha256').update(M.semilla + ':' + M.e.ahora + ':' + (M.e.n++)).digest('hex'); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32); }, sleep: ms => { M.e.ahora += ms; }, base64Encode: s => Buffer.from(s, 'utf8').toString('base64') },
      Session: { getEffectiveUser: () => ({ getEmail: () => M.e.cuenta }), getActiveUser: () => ({ getEmail: () => origen === 'web' ? '' : M.e.cuenta }), getScriptTimeZone: () => M.e.zona },
    };
  }
}
// Una llamada de verdad a la red, sin esperar (Apps Script es así: de una en una).
function redReal(url, p, cabeceras = {}) {
  const a = ['-sS', '-m', String(p.timeoutSeconds || 90), '-w', '\n%{http_code}', '-X', (p.method || 'get').toUpperCase(), url];
  for (const [k, v] of Object.entries({ 'Content-Type': p.contentType || 'application/json', ...p.headers, ...cabeceras })) a.push('-H', `${k}: ${v}`);
  if (p.payload) a.push('--data-binary', '@-');
  try { const s = execFileSync('curl', a, { input: p.payload || '', maxBuffer: 5e7 }).toString(), i = s.lastIndexOf('\n'); return { estado: Number(s.slice(i + 1)), cuerpo: s.slice(0, i) }; } catch (e) { return { falla: 'Address unavailable: ' + url }; }
}
module.exports = { Mundo, Pausa, redReal, formatear };
