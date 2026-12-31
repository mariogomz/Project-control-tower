// Un Google de práctica: corre tu Codigo.gs de verdad con una hoja, un correo y un reloj imitados.
// Funciona en el navegador, sin internet y sin instalar nada. No es Google: al final se prueba allá.
(function (G) {
  const enNode = typeof module !== 'undefined' && module.exports;
  const partesFecha = (d, zona) => { const o = {}; for (const p of new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }).formatToParts(d)) o[p.type] = p.value; return o; };
  const DIAS = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  const formatear = (d, zona, f) => { const p = partesFecha(d, zona); return f.replace(/'([^']*)'|yyyy|MM|dd|HH|H|mm|ss|u/g, (m, q) => q !== undefined ? q : ({ yyyy: p.year, MM: p.month, dd: p.day, HH: p.hour, H: String(Number(p.hour)), mm: p.minute, ss: p.second, u: String(DIAS[p.weekday]) })[m]); };
  const bytes = s => new TextEncoder().encode(s).length;
  const revuelto = s => { let sale = ''; for (let k = 0; k < 5; k++) { let h = 2166136261 ^ (k * 7919); for (const c of s + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; sale += (h >>> 0).toString(16).padStart(8, '0'); } return sale; };
  const nada = (nombres, vuelve) => Object.fromEntries(nombres.map(n => [n, vuelve]));
  const conocido = (de, o) => new Proxy(o, { get: (t, k) => { if (k in t || typeof k === 'symbol' || ['then', 'toJSON', 'constructor', 'inspect', 'nodeType'].includes(k)) return t[k]; throw new Error(`El Google de práctica no conoce ${de}.${k}. Usa otra forma, o confirma que existe en Google.`); } });

  // Cada llamada empieza de cero, como en Google: lo que se guarda en una variable no sobrevive.
  const correrEnNode = (M, servicios, fn, args) => {
    const vm = require('vm'), ctx = vm.createContext(servicios);
    for (const n of ['Codigo.gs', 'Ejemplo.gs', 'Proyecto.gs']) if (M.archivos[n] !== undefined) vm.runInContext(M.archivos[n], ctx, { filename: n });
    if (typeof ctx[fn] !== 'function') throw new Error(`Script function not found: ${fn}`);
    ctx.__a = JSON.stringify(args); return vm.runInContext(`${fn}(...JSON.parse(__a))`, ctx, { timeout: (G.Practica && G.Practica.paciencia) || 60000 });
  };
  const correrEnNavegador = async (M, servicios, fn, args) => {
    const marco = document.createElement('iframe'); marco.style.display = 'none'; (document.body || document.documentElement).appendChild(marco);
    try {
      const w = marco.contentWindow, d = w.document; let roto = null;
      w.onerror = m => { roto = m; return false; };
      for (const n of ['Codigo.gs', 'Ejemplo.gs', 'Proyecto.gs']) await new Promise((si, no) => { const s = d.createElement('script'); s.src = new URL(n, M.base).href; s.onload = si; s.onerror = () => n === 'Proyecto.gs' ? si() : no(new Error('No se pudo abrir ' + n)); if (n === 'Codigo.gs') for (const k of Object.keys(servicios)) w[k] = servicios[k]; d.head.appendChild(s); });
      if (typeof w[fn] !== 'function') throw new Error(roto ? `Codigo.gs no se pudo leer: ${roto}` : `Script function not found: ${fn}`);
      for (const k of ['fetch', 'XMLHttpRequest', 'setTimeout', 'setInterval', 'URL', 'URLSearchParams', 'TextEncoder', 'localStorage', 'btoa', 'atob']) try { Object.defineProperty(w, k, { value: undefined }); } catch (x) { }
      w.__a = JSON.stringify(args); return w.eval(`${fn}(...JSON.parse(__a))`);
    } finally { marco.remove(); }
  };

  class Mundo {
    // archivos: texto de los .gs (solo en Node). base: dirección de la carpeta (solo en el navegador). html: las páginas por nombre.
    constructor({ archivos = {}, base = '', html = {}, cuenta = 'torre.practica@gmail.com', zona = 'America/Mexico_City', ahora = Date.now(), red = null } = {}) {
      this.archivos = archivos; this.base = base; this.red = red; this.ocupado = false; this.dichos = []; this.contestar = []; this.menu = null;
      this.html = { Pagina: '<!DOCTYPE html><html><head><meta name="clave" content="PON_LA_CLAVE"></head><body></body></html>', ...html };
      this.e = { cuenta, zona, ahora, props: {}, libros: {}, activo: 'libro1', hilos: [], enviados: [], relojes: [], bitacora: [], n: 1, cuota: 100 };
      this.e.libros.libro1 = { id: 'libro1', nombre: 'Torre de control', hojas: [{ gid: 0, nombre: 'Hoja 1', max: [1000, 26], celdas: [], formatos: {}, oculta: false }] };
      this.cuentaDe = { llamadas: 0, red: 0, celdas: 0 };
    }
    url(v) { return 'https://script.google.com/macros/s/PRACTICA/' + (v || 'exec'); }
    llega({ de, para, asunto = '', texto = '', hilo, adjuntos = 0, cuando }) {
      let h = this.e.hilos.find(x => x.id === hilo);
      if (!h) { h = { id: 'h' + this.e.n++, etiquetas: [], mensajes: [] }; this.e.hilos.unshift(h); }
      h.mensajes.push({ id: 'm' + this.e.n++, de, para: para || this.e.cuenta.replace('@', '+torre@'), asunto, texto, cuando: cuando || this.e.ahora, adjuntos }); return h.id;
    }
    async pasar(minutos) { // corre los relojes que tocan
      const hecho = [];
      for (let i = 0; i < minutos; i++) {
        this.e.ahora += 60000; const p = partesFecha(new Date(this.e.ahora), this.e.zona);
        for (const r of [...this.e.relojes]) {
          const toca = r.cada ? this.e.ahora - r.ultimo >= r.cada * 60000 : (!r.dia || DIAS[p.weekday] === r.dia) && Number(p.hour) === r.hora && Number(p.minute) === r.minuto;
          if (!toca) continue; r.ultimo = this.e.ahora;
          try { await this.correr(r.fn, [{}], 'reloj'); hecho.push(r.fn); } catch (x) { hecho.push(`${r.fn} falló: ${x.message}`); this.e.bitacora.push({ cuando: this.e.ahora, fn: r.fn, error: x.message }); }
        }
      }
      return hecho;
    }
    // origen: hoja (el menú), web (la página) o reloj.
    async correr(fn, args = [], origen = 'hoja') {
      this.cuentaDe = { llamadas: 0, red: 0, celdas: 0 };
      return (enNode ? correrEnNode : correrEnNavegador)(this, this.servicios(origen), fn, args);
    }
    // Lo que hay en una pestaña, como lista de registros.
    tabla(nombre) { const h = this.e.libros.libro1.hojas.find(x => x.nombre === nombre); if (!h || !h.celdas[0]) return []; return h.celdas.slice(1).filter(f => f && f.some(v => v !== '' && v != null)).map(f => Object.fromEntries(h.celdas[0].map((k, i) => [k, f[i] instanceof Date ? formatear(f[i], this.e.zona, 'yyyy-MM-dd') : f[i] === undefined || f[i] === null ? '' : f[i]]))); }
    servicios(origen) {
      const M = this, C = this.cuentaDe, cuenta = () => { C.llamadas++; };
      const RealDate = Date; class Fecha extends RealDate { constructor(...a) { if (a.length) super(...a); else super(M.e.ahora); } static now() { return M.e.ahora; } }
      const exige = (c, m) => { if (!c) throw new Error(m); };
      const alaCelda = (v, f) => {
        exige(v !== undefined, 'Google de práctica: se escribió undefined en una celda');
        if (v === null) return ''; if (typeof v !== 'string') { exige(typeof v !== 'object' || v instanceof RealDate, 'Google de práctica: se escribió un objeto en una celda'); return v; }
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
          getRow: () => f, getColumn: () => c, getNumRows: () => nf, getNumColumns: () => nc, getValue: () => r.getValues()[0][0], clear: () => r.clearContent(), setNumberFormats: x => { x[0].forEach((y, j) => { h.formatos[c - 1 + j] = y; }); return r; },
          ...nada(['setFontWeight', 'setFontSize', 'setFontColor', 'setFontFamily', 'setFontStyle', 'setBackground', 'setWrap', 'setWrapStrategy', 'setHorizontalAlignment', 'setVerticalAlignment', 'setBorder', 'setNote'], () => r),
        }; return conocido('Range', r);
      };
      const lleno = v => v !== '' && v !== undefined && v !== null;
      const Hoja = (l, h) => {
        const ultFila = () => { for (let i = h.celdas.length; i > 0; i--) if (h.celdas[i - 1]?.some(lleno)) return i; return 0; }, ultCol = () => Math.max(0, ...h.celdas.map(f => { if (!f) return 0; for (let j = f.length; j > 0; j--) if (lleno(f[j - 1])) return j; return 0; }));
        const s = {
          getName: () => h.nombre, setName: n => { exige(!l.hojas.some(x => x !== h && x.nombre === n), `A sheet with the name "${n}" already exists.`); h.nombre = n; return s; }, getSheetId: () => h.gid,
          getLastRow: () => (cuenta(), ultFila()), getLastColumn: () => (cuenta(), ultCol()), getMaxRows: () => h.max[0], getMaxColumns: () => h.max[1],
          getRange: (f, c, nf = 1, nc = 1) => { if (typeof f === 'string') { const [y, z = y] = f.split(':').map(x => x.match(/^([A-Z]+)(\d*)$/i)), k = x => [...x.toUpperCase()].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0); exige(y && z, 'Range not found'); const a = Number(y[2] || 1), b = Number(z[2] || h.max[0]); return Rango(h, a, k(y[1]), b - a + 1, k(z[1]) - k(y[1]) + 1); } return Rango(h, f, c, nf, nc); }, getDataRange: () => Rango(h, 1, 1, Math.max(1, ultFila()), Math.max(1, ultCol())),
          deleteRow: n => s.deleteRows(n, 1), deleteRows: (n, k) => { cuenta(); exige(n >= 1 && n + k - 1 <= h.max[0], 'Those rows are out of bounds.'); exige(h.max[0] - k > (h.fijas || 0), 'Sorry, it is not possible to delete all non-frozen rows.'); h.celdas.length = Math.max(h.celdas.length, 0); h.celdas.splice(n - 1, k); h.max[0] -= k; },
          insertRowsAfter: (n, k) => { cuenta(); while (h.celdas.length < n) h.celdas.push([]); h.celdas.splice(n, 0, ...Array.from({ length: k }, () => [])); h.max[0] += k; return s; }, insertColumnsAfter: (n, k) => { cuenta(); exige(n === h.max[1], 'Google de práctica: columnas solo al final'); h.max[1] += k; return s; },
          appendRow: v => { const n = ultFila() + 1; if (n > h.max[0]) h.max[0]++; if (v.length > h.max[1]) h.max[1] = v.length; Rango(h, n, 1, 1, v.length).setValues([v]); return s; },
          setFrozenRows: n => { h.fijas = n; }, setColumnWidth: () => s, hideSheet: () => { h.oculta = true; return s; }, showSheet: () => { h.oculta = false; return s; }, clear: () => { h.celdas = []; return s; }, clearContents: () => { h.celdas = []; return s; }, getIndex: () => l.hojas.indexOf(h) + 1,
          ...nada(['setColumnWidths', 'setRowHeight', 'setRowHeights', 'autoResizeColumn', 'autoResizeColumns', 'setTabColor', 'setFrozenColumns', 'activate'], () => s),
        }; return conocido('Sheet', s);
      };
      const Libro = l => conocido('Spreadsheet', {
        getId: () => l.id, getName: () => l.nombre, getSpreadsheetTimeZone: () => M.e.zona, getUrl: () => 'https://docs.google.com/spreadsheets/d/' + l.id, getNumSheets: () => l.hojas.length, getSheets: () => l.hojas.map(h => Hoja(l, h)),
        getSheetByName: n => { cuenta(); const h = l.hojas.find(x => x.nombre === n); return h ? Hoja(l, h) : null; },
        insertSheet: (n, i) => { cuenta(); exige(!l.hojas.some(x => x.nombre === n), `A sheet with the name "${n}" already exists. Please enter another name.`); const h = { gid: 1000 + M.e.n++, nombre: n, max: [1000, 26], celdas: [], formatos: {}, oculta: false }; l.hojas.splice(typeof i === 'number' ? i : l.hojas.length, 0, h); return Hoja(l, h); },
        deleteSheet: s => { exige(l.hojas.length > 1, 'You can\'t remove all the sheets in a document.'); l.hojas = l.hojas.filter(h => h.nombre !== s.getName()); }, getActiveSheet: () => Hoja(l, l.hojas[0]), ...nada(['setActiveSheet', 'toast', 'setSpreadsheetTimeZone', 'moveActiveSheet'], () => {}),
      });
      const responder = (tipo, titulo, texto, botones) => {
        if (origen !== 'hoja') throw new Error('Cannot call SpreadsheetApp.getUi() from this context.');
        M.dichos.push({ tipo, titulo, texto }); if (tipo === 'html' || tipo === 'alert' && botones !== 'YES_NO') return 'OK';
        if (M.alPreguntar) return M.alPreguntar(tipo, titulo, texto, botones);
        const r = M.contestar.shift(); return r === undefined ? null : r;
      };
      const menu = nombre => { const m = { nombre, items: [], addItem: (t, f) => { m.items.push({ t, f }); return m; }, addSeparator: () => { m.items.push({ raya: true }); return m; }, addSubMenu: x => { m.items.push({ t: x.nombre, sub: x.items }); return m; }, addToUi: () => { M.menu = { nombre, items: m.items }; } }; return m; };
      const ui = { ButtonSet: { OK: 'OK', OK_CANCEL: 'OK_CANCEL', YES_NO: 'YES_NO' }, Button: { OK: 'ok', YES: 'yes', NO: 'no', CANCEL: 'cancel', CLOSE: 'close' }, createMenu: menu,
        alert: (a, b, c) => { const r = responder('alert', b === undefined ? '' : a, b === undefined ? a : b, c || 'OK'); return c === 'YES_NO' ? (r ? 'yes' : 'no') : 'ok'; },
        prompt: (a, b, c) => { const r = responder('prompt', a, b, c); return { getSelectedButton: () => r === null || r === undefined ? 'cancel' : 'ok', getResponseText: () => String(r ?? '') }; },
        showModalDialog: (h, t) => { responder('html', t, h.getContent(), 'OK'); } };
      const Html = c => { const o = { contenido: String(c), titulo: '', getContent: () => o.contenido, setTitle: t => { o.titulo = t; return o; }, addMetaTag: (n) => { exige(['viewport', 'apple-mobile-web-app-capable', 'mobile-web-app-capable', 'google-site-verification'].includes(n), 'The specified meta tag is not allowed in this context.'); return o; }, setXFrameOptionsMode: m => { o.marco = m; return o; }, setWidth: () => o, setHeight: () => o }; return o; };
      const props = { getProperty: k => (cuenta(), k in M.e.props ? M.e.props[k] : null), getProperties: () => (cuenta(), { ...M.e.props }), setProperty: (k, v) => { cuenta(); v = String(v); exige(bytes(v) <= 9216, 'Argument too large: value'); M.e.props[k] = v; exige(bytes(JSON.stringify(M.e.props)) < 500000, 'You have exceeded the property storage quota.'); return props; }, setProperties: o => { for (const k in o) props.setProperty(k, o[k]); return props; }, deleteProperty: k => { cuenta(); delete M.e.props[k]; return props; } };
      const Mensaje = m => ({ getId: () => m.id, getFrom: () => m.de, getTo: () => m.para, getSubject: () => m.asunto, getPlainBody: () => m.texto.replace(/\n/g, '\r\n'), getDate: () => new Fecha(m.cuando), isDraft: () => !!m.borrador, getCc: () => m.copia || '', getReplyTo: () => m.de, isInTrash: () => false, isInChats: () => false, isInSpam: () => false, isInInbox: () => !m.borrador, getAttachments: () => Array(m.adjuntos || 0).fill({}) });
      const reloj = fn => {
        const r = { fn, ultimo: M.e.ahora };
        const t = conocido('Trigger', { timeBased: () => t, everyMinutes: n => { exige([1, 5, 10, 15, 30].includes(n), 'minutes must be 1, 5, 10, 15 or 30'); r.cada = n; return t; }, everyHours: n => { r.cada = n * 60; return t; }, everyDays: () => t, everyWeeks: () => t, inTimezone: () => t,
          onWeekDay: d => { exige(d, 'Google de práctica: ese día no existe'); r.dia = d; return t; }, atHour: h => { r.hora = h; r.minuto = 7; return t; }, nearMinute: m => { r.minuto = m; return t; },
          create: () => { cuenta(); exige(M.e.relojes.length < 20, 'This script has too many triggers.'); exige(r.cada || r.hora !== undefined, 'Google de práctica: al reloj le falta la hora'); r.id = 't' + M.e.n++; M.e.relojes.push(r); return r; } });
        return t;
      };
    const servicios = {
        Date: Fecha, console: { log: (...a) => M.e.bitacora.push({ cuando: M.e.ahora, log: a.join(' ') }), warn: (...a) => M.e.bitacora.push({ cuando: M.e.ahora, log: a.join(' ') }), error: (...a) => M.e.bitacora.push({ cuando: M.e.ahora, log: a.join(' ') }) },
        SpreadsheetApp: { getActiveSpreadsheet: () => (cuenta(), Libro(M.e.libros[M.e.activo])), openById: id => { cuenta(); exige(M.e.libros[id], 'Unexpected error while getting the method or property openById on object SpreadsheetApp.'); return Libro(M.e.libros[id]); }, openByUrl: u => { cuenta(); const l = Object.values(M.e.libros).find(x => u.includes('/d/' + x.id)); exige(l, 'You do not have permission to access the requested document.'); return Libro(l); }, flush: cuenta, getUi: () => { if (origen !== 'hoja') throw new Error('Cannot call SpreadsheetApp.getUi() from this context.'); return ui; } },
        GmailApp: { sendEmail: (...a) => servicios.MailApp.sendEmail(...a), getMessageById: id => { cuenta(); const m = M.e.hilos.flatMap(h => h.mensajes).find(x => x.id === id); return m ? Mensaje(m) : null; }, getMessagesForThreads: hs => hs.map(h => h.getMessages()), search: (q, a = 0, n = 500) => { cuenta(); const dias = Number((q.match(/newer_than:(\d+)d/) || [])[1] || 9999), desde = Number((q.match(/after:(\d{9,})/) || [])[1] || 0) * 1000, de = [...q.matchAll(/from:([^\s)}]+)/g)].map(x => x[1].toLowerCase()), dir = [...q.matchAll(/(?:to|deliveredto):([^\s)]+)/g)].map(x => x[1].toLowerCase()), eti = [...q.matchAll(/label:([^\s)}]+)/g)].map(x => x[1]);
          if (/(^|\s)in:(spam|trash)/.test(q)) return []; return M.e.hilos.filter(h => h.mensajes.some(m => M.e.ahora - m.cuando < dias * 864e5 && m.cuando >= desde) && (!(dir.length + eti.length + de.length) || h.mensajes.some(m => de.some(d => m.de.toLowerCase().includes(d))) || h.etiquetas.some(x => eti.includes(x)) || h.mensajes.some(m => dir.some(d => m.para.toLowerCase().includes(d))))).slice(a, a + n).map(h => ({ getId: () => h.id, getMessageCount: () => h.mensajes.length, getLastMessageDate: () => new Fecha(h.mensajes.at(-1).cuando), getLabels: () => h.etiquetas.map(x => ({ getName: () => x })), isInSpam: () => false, isInInbox: () => true, getMessages: () => (cuenta(), h.mensajes.map(Mensaje)) })); } },
        MailApp: { getRemainingDailyQuota: () => M.e.cuota, sendEmail: (o, asunto, texto, mas) => { cuenta(); if (typeof o === 'string') o = { to: o, subject: asunto, body: texto, ...mas }; const para = String(o.to).split(','); exige(o.to && para.every(x => /^\S+@\S+\.\S+$/.test(x.trim())), `Invalid email: ${o.to}`); exige(M.e.cuota >= para.length, 'Service invoked too many times for one day: email.'); M.e.cuota -= para.length; M.e.enviados.push({ cuando: M.e.ahora, para: o.to, asunto: o.subject, texto: o.body, html: o.htmlBody, responderA: o.replyTo });
          if (para.some(x => x.trim() === M.e.cuenta)) M.llega({ de: `Torre de control <${M.e.cuenta}>`, para: M.e.cuenta, asunto: o.subject, texto: o.body }); } },
        UrlFetchApp: { fetchAll: ps => ps.map(({ url, ...p }) => servicios.UrlFetchApp.fetch(url, p)), fetch: (url, p = {}) => { cuenta(); C.red++; exige(/^https?:\/\//.test(url), 'Invalid argument: ' + url); for (const k of Object.keys(p)) exige(['method', 'headers', 'contentType', 'payload', 'muteHttpExceptions', 'followRedirects', 'validateHttpsCertificates', 'escaping', 'timeoutSeconds'].includes(k), 'Attribute provided with invalid value: ' + k); if (p.headers) for (const [k, v] of Object.entries(p.headers)) exige(typeof v === 'string' && !/[\r\n]/.test(v), 'Attribute provided with invalid value: Header:' + k);
          const r = (M.red && M.red(url, p, M)) || { estado: 599, cuerpo: 'Google de práctica: sin red' }; if (r.falla) throw new Error(r.falla); if (r.estado >= 400 && !p.muteHttpExceptions) throw new Error(`Request failed for ${url} returned code ${r.estado}.`);
          return { getResponseCode: () => r.estado, getContentText: () => typeof r.cuerpo === 'string' ? r.cuerpo : JSON.stringify(r.cuerpo), getHeaders: () => ({}) }; } },
        PropertiesService: { getScriptProperties: () => props },
        ScriptApp: { getService: () => ({ getUrl: () => M.url('dev') }), getProjectTriggers: () => (cuenta(), M.e.relojes.map(r => ({ getHandlerFunction: () => r.fn, getUniqueId: () => r.id, _r: r }))), deleteTrigger: t => { cuenta(); M.e.relojes = M.e.relojes.filter(r => r !== t._r); }, newTrigger: reloj, WeekDay: { MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3, THURSDAY: 4, FRIDAY: 5, SATURDAY: 6, SUNDAY: 7 } },
        HtmlService: { createHtmlOutput: Html, createHtmlOutputFromFile: n => { exige(M.html[n] !== undefined, `No HTML file named ${n} was found.`); return Html(M.html[n]); }, XFrameOptionsMode: { ALLOWALL: 'ALLOWALL', DEFAULT: 'DEFAULT' } },
        ContentService: { MimeType: { JSON: 'application/json', TEXT: 'text/plain' }, createTextOutput: t => { const o = { contenido: t, setMimeType: m => { o.tipo = m; return o; }, getContent: () => t }; return o; } },
        LockService: { getDocumentLock: () => servicios.LockService.getScriptLock(), getUserLock: () => servicios.LockService.getScriptLock(), getScriptLock: () => ({ waitLock: () => { cuenta(); if (M.ocupado) throw new Error('Lock timeout: another process was holding the lock for too long.'); }, tryLock: () => !M.ocupado, hasLock: () => !M.ocupado, releaseLock: () => { } }) },
        Utilities: { formatDate: (d, z, f) => formatear(d, z, f), getUuid: () => revuelto(M.e.cuenta + ':' + M.e.ahora + ':' + M.e.n++).replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*$/, '$1-$2-4$3-a$4-$5'), sleep: ms => { M.e.ahora += ms; }, base64Encode: s => btoa(unescape(encodeURIComponent(s))) },
        CacheService: (() => { const c = { get: k => { const x = (M.e.cache || {})[k]; return x && x.hasta > M.e.ahora ? x.v : null; }, put: (k, v, s = 600) => { (M.e.cache = M.e.cache || {})[k] = { v: String(v), hasta: M.e.ahora + s * 1000 }; }, remove: k => { delete (M.e.cache || {})[k]; } }; return { getScriptCache: () => c, getUserCache: () => c, getDocumentCache: () => c }; })(),
        Session: { getTemporaryActiveUserKey: () => 'x', getEffectiveUser: () => ({ getEmail: () => M.e.cuenta }), getActiveUser: () => ({ getEmail: () => origen === 'web' ? '' : M.e.cuenta }), getScriptTimeZone: () => M.e.zona },
      };
      for (const k of Object.keys(servicios)) if (k !== 'Date' && k !== 'console') servicios[k] = conocido(k, servicios[k]);
      return servicios;
    }
  }
  G.Practica = Object.assign(G.Practica || {}, { Mundo, formatear });
  if (enNode) module.exports = G.Practica;
})(typeof globalThis !== 'undefined' ? globalThis : window);
