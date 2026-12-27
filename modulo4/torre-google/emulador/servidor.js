// Google de práctica en el navegador. No es Google: imita la hoja, el correo, el editor y la página publicada para poder ensayar.
// node emulador/servidor.js --puerto 8101 --estado /ruta/estado.json [--ia otra|gemini] [--listo] [--ejemplo]
const fs = require('fs'), path = require('path'), http = require('http'), { Mundo, Pausa } = require('./google.js'), { crearRed } = require('./red.js');
const arg = (n, o) => { const i = process.argv.indexOf('--' + n); return i < 0 ? o : (process.argv[i + 1] || '').startsWith('--') || !process.argv[i + 1] ? true : process.argv[i + 1]; };
const puerto = Number(arg('puerto', 8101)), donde = arg('estado', ''), AQUI = `http://localhost:${puerto}/exec`, PEGAR = path.join(__dirname, '../para-pegar');
const red = crearRed({ ia: arg('ia', 'otra') });
const m = new Mundo({ archivos: { 'Código.gs': 'function myFunction() {\n  \n}\n' }, ahora: Date.now(), red });
if (donde && fs.existsSync(donde)) { const g = JSON.parse(fs.readFileSync(donde, 'utf8')); m.e = g.e; Object.assign(red, g.red); }
else if (arg('listo') || arg('ejemplo')) {
  m.e.archivos = Object.fromEntries(fs.readdirSync(PEGAR).map(n => [n, fs.readFileSync(path.join(PEGAR, n), 'utf8')])); m.e.autorizado = true; m.e.acceso = 'todos';
  m.correr('menuPreparar'); m.contestar = ['llave-de-practica-1']; m.correr('menuLlave'); m.implementar(); web('doGet', [{ parameter: {} }]);
  if (arg('ejemplo')) web('api', [JSON.stringify({ k: m.e.props.CLAVE_EQUIPO, que: 'reemplazar', quien: 'Quien prepara', accion: 'Cargó el ejemplo', datos: JSON.parse(fs.readFileSync(path.join(__dirname, '../../torre/ejemplo-faro.json'), 'utf8')).datos })]);
}
function web(f, a, version) { return m.correr(f, a, { origen: 'web', version }); }
const guardar = () => { if (donde) fs.writeFileSync(donde, JSON.stringify({ e: m.e, red: { jira: red.jira, slack: red.slack, publicado: red.publicado } })); };
const fuera = t => t.split(m.url()).join(AQUI).split(m.url('dev')).join(AQUI.replace(/exec$/, 'dev')), dentro = t => t.split(AQUI).join(m.url());
const cascara = q => `<!DOCTYPE html><html lang="es"><meta charset="utf-8"><title>Torre</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%}body{display:flex;flex-direction:column}#a{font:12px Arial;background:#f1f3f4;color:#444;padding:6px 10px}iframe{border:0;flex:1;width:100%}</style><div id="a">Un usuario de Google Apps Script creó esta aplicación <span style="float:right">Google de práctica</span></div><iframe id="f" sandbox="allow-same-origin allow-forms allow-scripts allow-popups allow-downloads allow-modals allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" src="${q}"></iframe><script>
addEventListener('message',e=>{const d=e.data||{};if(d.titulo)document.title=d.titulo;if(d.historia){const u='?'+new URLSearchParams(d.params||{})+(d.hash?'#'+d.hash:'');history[d.historia+'State'](d.estado,'',u)}});
addEventListener('popstate',e=>f.contentWindow.postMessage({volver:{state:e.state,location:{hash:location.hash.slice(1),parameter:Object.fromEntries(new URLSearchParams(location.search))}}},'*'));</script>`;
const puente = (version, titulo) => `<script>(()=>{const P=parent;P.postMessage({titulo:${JSON.stringify(titulo || 'Torre')}},'*');const corre=(bien,mal)=>new Proxy({},{get:(_,n)=>n==='withSuccessHandler'?f=>corre(f,mal):n==='withFailureHandler'?f=>corre(bien,f):n==='withUserObject'?()=>corre(bien,mal):(...a)=>{fetch('/correr',{method:'POST',body:JSON.stringify({fn:n,args:a,version:${JSON.stringify(version || '')}})}).then(r=>r.json()).then(r=>r.error?(mal||console.error)(new Error(r.error)):bien&&bien(r.valor),()=>(mal||console.error)(new Error('NetworkError: falló la conexión')))}});
let cambia=()=>{};addEventListener('message',e=>{if(e.data&&e.data.volver)cambia(e.data.volver)});const h=t=>(estado,params,hash)=>P.postMessage({historia:t,estado,params,hash},'*');
window.google={script:{run:corre(),history:{push:h('push'),replace:h('replace'),setChangeHandler:f=>{cambia=f}},url:{getLocation:f=>f({hash:P.location.hash.slice(1),parameter:Object.fromEntries(new URLSearchParams(P.location.search))})},host:{close(){},origin:location.origin}}}})();</script>`;
const evento = u => ({ parameter: Object.fromEntries(u.searchParams), parameters: {}, queryString: u.search.slice(1), contextPath: '' });
const negado = t => `<!DOCTYPE html><meta charset="utf-8"><body style="font:16px Arial;margin:3rem"><h1 style="font-size:22px">${t}</h1><p>Google de práctica.</p>`;
const errorHoja = x => ({ dialogos: [{ tipo: 'alert', titulo: 'Error de Apps Script', texto: x.message }] });
const OPS = {
  estado: () => { const l = m.e.libros[m.e.activo]; return { ahora: m.e.ahora, cuenta: m.e.cuenta, menu: m.e.menu || null, autorizado: !!m.e.autorizado, version: m.e.versiones.length, acceso: m.e.acceso || '', url: m.e.versiones.length ? m.url() : '', cuota: m.e.cuota, relojes: m.e.relojes.map(r => r.fn), fallas: m.e.bitacora.slice(-5), publicado: red.publicado.slice(-20), jira: red.jira, slack: red.slack.slice(0, 20),
    archivos: Object.keys(m.e.archivos).map(n => ({ n, largo: m.e.archivos[n].length })), libros: Object.values(m.e.libros).map(l => ({ id: l.id, nombre: l.nombre, hojas: l.hojas.map(h => ({ gid: h.gid, nombre: h.nombre, oculta: h.oculta })) })),
    recibidos: m.e.hilos.map(h => ({ id: h.id, etiquetas: h.etiquetas, mensajes: h.mensajes })), enviados: m.e.enviados.map(({ html, htmlBody, ...x }) => x) }; },
  enviado: o => { const x = m.e.enviados[o.n]; return { html: x.html || x.htmlBody || '' }; },
  pestana: o => { const l = m.e.libros[o.libro], h = l.hojas.find(h => h.gid === o.gid); return { nombre: h.nombre, celdas: h.celdas.slice(0, 300) }; },
  celda: o => { const h = m.e.libros[o.libro].hojas.find(h => h.gid === o.gid); while (h.celdas.length <= o.f) h.celdas.push([]); const r = h.celdas[o.f]; while (r.length <= o.c) r.push(''); r[o.c] = o.v; try { if (m.e.menu && o.libro === m.e.activo) m.correr('onEdit', [{}], { origen: 'hoja' }); } catch (e) { /* un disparador simple que falla no avisa */ } return {}; },
  pegarTabla: o => { const h = m.e.libros[o.libro].hojas.find(h => h.gid === o.gid); h.celdas = o.texto.split(/\r?\n/).filter(Boolean).map(l => l.split('\t')); return {}; },
  libroNuevo: o => { const id = 'hoja' + (m.e.n++) + 'Practica'; m.libro(id, o.nombre || 'Hoja sin título', ['Hoja 1']); return { id, url: `https://docs.google.com/spreadsheets/d/${id}/edit` }; },
  recargarHoja: () => { try { m.menu = null; m.correr('onOpen'); m.e.menu = m.menu; } catch (x) { m.e.menu = null; } return { menu: m.e.menu }; },
  autorizar: () => { m.e.autorizado = true; return {}; },
  menu: o => { try { m.pregunta = null; m.dichos = []; m.correr(o.fn, [], { respuestas: o.respuestas || [] }); return { dialogos: m.dichos }; } catch (x) { return m.pregunta ? { pregunta: m.pregunta } : errorHoja(x); } },
  leerArchivo: o => ({ texto: m.e.archivos[o.n] }),
  guardarArchivo: o => { const base = o.n.replace(/\.(gs|html)$/, ''), otro = Object.keys(m.e.archivos).find(x => x !== o.n && x.replace(/\.(gs|html)$/, '') === base); if (otro) throw new Error('Ya existe un archivo con ese nombre en el proyecto.'); if (o.n.endsWith('.gs')) try { new (require('vm').Script)(o.texto, { filename: o.n }); } catch (x) { throw new Error(`Error de sintaxis: ${x.message} (${(x.stack || '').split('\n')[0]})`); } m.e.archivos[o.n] = o.texto; return {}; },
  borrarArchivo: o => { delete m.e.archivos[o.n]; return {}; },
  implementar: o => { if (!m.e.autorizado) throw new Error('Falta autorizar el proyecto.'); m.e.acceso = o.acceso; m.implementar(); return { url: m.url(), version: m.e.versiones.length }; },
  correo: o => { let hilo = o.hilo; m.llega({ de: o.de, para: o.para, asunto: o.asunto, texto: o.texto, hilo }); return {}; },
  etiqueta: o => { const h = m.e.hilos.find(x => x.id === o.hilo); h.etiquetas.push(o.nombre); return {}; },
  pasar: o => ({ hecho: m.pasar(Math.min(o.minutos, 10080)).filter(x => x !== 'ciclo') }),
  jira: o => { red.jira.length = 0; red.jira.push(...o.tareas.map((t, i) => ({ key: t.clave || 'TAR-' + (i + 1), fields: { summary: t.titulo, status: { name: t.estado, statusCategory: { key: t.categoria || 'indeterminate' } }, assignee: t.responsable ? { displayName: t.responsable } : null, duedate: t.fecha || null } }))); return {}; },
  slack: o => { red.slack.unshift({ type: 'message', user: o.quien || 'U1', text: o.texto, ts: String(m.e.ahora / 1000) }); return {}; },
};
http.createServer((q, s) => {
  let b = ''; q.on('data', c => b += c).on('end', () => {
    const u = new URL(q.url, 'http://x'), va = (c, t, e = 200, mas = {}) => { s.writeHead(e, { 'content-type': c + '; charset=utf-8', ...mas }); s.end(t); }, json = o => va('application/json', fuera(JSON.stringify(o)));
    try {
      if (u.pathname === '/') return va('text/html', fs.readFileSync(path.join(__dirname, 'escritorio.html'), 'utf8'));
      if (/^\/(exec|dev)$/.test(u.pathname)) {
        const dev = u.pathname === '/dev'; if (!dev && !m.e.versiones.length) return va('text/html', negado('La página que solicitaste no existe'), 404); if (!dev && m.e.acceso !== 'todos') return va('text/html', negado('Necesitas acceso. Pide acceso o cambia a una cuenta que lo tenga.'), 403);
        if (q.method === 'POST') { const r = web('doPost', [{ ...evento(u), postData: { contents: dentro(b), type: q.headers['content-type'] || 'text/plain', length: b.length } }]); guardar(); return va('application/json', fuera(r.contenido)); }
        return va('text/html', cascara(`/contenido?${dev ? 'dev_=1&' : ''}${u.searchParams}`.replace(/"/g, '&quot;')));
      }
      if (u.pathname === '/contenido') { const dev = u.searchParams.get('dev_') ? 'dev' : ''; u.searchParams.delete('dev_'); const r = web('doGet', [evento(u)], dev); guardar(); const t = fuera(r.contenido); return va('text/html', /<head>/.test(t) ? t.replace('<head>', () => '<head>' + puente(dev, r.titulo)) : puente(dev, r.titulo) + t); }
      if (u.pathname === '/correr') { const o = JSON.parse(dentro(b)); if (/_$/.test(o.fn)) return json({ error: `Script function not found: ${o.fn}` }); try { const valor = web(o.fn, o.args, o.version); guardar(); return json({ valor }); } catch (x) { return json({ error: x.message }); } }
      if (u.pathname.startsWith('/op/')) { const f = OPS[u.pathname.slice(4)]; if (!f) return va('text/plain', 'no', 404); try { const r = f(b ? JSON.parse(dentro(b)) : {}); guardar(); return json(r); } catch (x) { return json({ error: x.message }); } }
      va('text/plain', 'no', 404);
    } catch (x) { va('text/html', negado('Error de Apps Script: ' + String(x.message).replace(/</g, '&lt;')), 500); }
  });
}).listen(puerto, () => console.log(`Google de práctica: http://localhost:${puerto}/${m.e.props.CLAVE_EQUIPO ? `\nTorre, equipo: ${AQUI}?k=${m.e.props.CLAVE_EQUIPO}\nTorre, patrocinador: ${AQUI}?k=${m.e.props.CLAVE_PATROCINADOR}` : ''}`));
