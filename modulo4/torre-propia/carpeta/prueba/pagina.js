// Deja usar Pagina.html en tu computadora, sin Google: tu Codigo.gs corre aquí con el Google de práctica.
// La página lo carga sola cuando no está publicada. Abajo sale una barra para hacer llegar mensajes y pasar el tiempo.
(function () {
  const base = new URL('.', document.currentScript.src).href, raiz = new URL('..', base).href;
  const trae = src => new Promise((si, no) => { const s = document.createElement('script'); s.src = src; s.onload = si; s.onerror = () => no(new Error('No se pudo abrir ' + src)); document.head.appendChild(s); });
  const CLAVES = { CLAVE_EQUIPO: 'practica-equipo', CLAVE_PATROCINADOR: 'practica-patrocinador' }, ENLACE = 'https://script.google.com/macros/s/PRACTICA/exec';
  const clave = new URLSearchParams(location.search).get('clave') ?? CLAVES.CLAVE_EQUIPO;
  const ponClave = () => { const m = document.querySelector('meta[name="clave"]'); if (m) m.content = clave; return m; };
  if (!ponClave()) { const o = new MutationObserver(() => ponClave() && o.disconnect()); o.observe(document.documentElement, { childList: true, subtree: true }); }
  const CAJA = 'torre-de-practica:' + location.pathname;
  const guarda = M => { try { sessionStorage.setItem(CAJA, JSON.stringify(M.e, function (k, v) { return this[k] instanceof Date ? { __fecha: +this[k] } : v; })); } catch (x) { } };
  const saca = () => { try { return JSON.parse(sessionStorage.getItem(CAJA), (k, v) => v && v.__fecha !== undefined ? new Date(v.__fecha) : v); } catch (x) { return null; } };
  let M, ia, nota = () => { };
  const lista = (async () => {
    await trae(base + 'google-de-practica.js'); await trae(base + 'ia-de-practica.js'); await trae(raiz + 'Ejemplo.gs'); await trae(raiz + 'Proyecto.gs');
    const P = window.Practica, mensajes = (0, eval)('DIEZ_MENSAJES'); window.__mensajes = mensajes;
    ia = new P.IA(mensajes); ia.llave = window.name.startsWith('llave:') ? window.name.slice(6) : null; ia.modo = sessionStorage.getItem(CAJA + ':ia');
    M = new P.Mundo({ base: raiz, red: (u, p, m) => ia.red(u, p, m) }); M.alPreguntar = (tipo, titulo, texto) => tipo === 'prompt' ? prompt(texto || titulo) : confirm([titulo, texto].filter(Boolean).join('\n')) ? 'YES' : 'NO';
    const antes = saca(); if (antes) M.e = antes; else await nueva(true);
    return M;
  })();
  async function nueva(ejemplo) {
    M.e = new window.Practica.Mundo().e; Object.assign(M.e.props, CLAVES); const r = [ 'LLAVE-DE-PRACTICA', ENLACE ], a = M.alPreguntar; M.alPreguntar = tipo => tipo === 'prompt' ? r.shift() : 'YES';
    try { await M.correr('preparar'); await M.correr('ponerLlave'); await M.correr('ponerEnlace'); if (ejemplo) await M.correr('cargarEjemplo'); } finally { M.alPreguntar = a; }
    guarda(M);
  }
  let fila = lista.catch(x => nota(x.message, true));
  const enFila = f => (fila = fila.then(f, f));
  const corre = (cfg, fn, args) => enFila(async () => {
    try { await lista; const r = await M.correr(fn, args.map(a => a === undefined ? null : a), 'web'); guarda(M); await new Promise(s => setTimeout(s, 250)); const t = r === undefined ? null : JSON.stringify(r); cfg.bien && cfg.bien(t === null || r instanceof Object && /"\d{4}-\d\d-\d\dT[\d:.]+Z"/.test(t) ? null : JSON.parse(t), cfg.usa); barra.cuenta(); }
    catch (x) { nota(`${fn}: ${x.message}`, true); console.error(x); if (cfg.mal) cfg.mal(new Error(x.message), cfg.usa); }
  });
  const corredor = cfg => new Proxy({}, { get: (_, k) => k === 'withSuccessHandler' ? f => corredor({ ...cfg, bien: f }) : k === 'withFailureHandler' ? f => corredor({ ...cfg, mal: f }) : k === 'withUserObject' ? o => corredor({ ...cfg, usa: o }) : (...a) => { corre(cfg, String(k), a); } });
  window.google = { script: { run: corredor({}), host: { close() { }, setHeight() { }, setWidth() { }, origin: '' }, history: { push() { }, replace() { }, setChangeHandler() { } }, url: { getLocation: f => f({ parameter: { clave }, parameters: { clave: [clave] }, hash: location.hash.slice(1) }) } } };

  const barra = { cuenta() { } };
  document.addEventListener('DOMContentLoaded', () => {
    const caja = document.createElement('div'), s = caja.attachShadow({ mode: 'open' }), e = clave === CLAVES.CLAVE_EQUIPO; caja.id = 'barra-de-practica'; caja.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;max-width:calc(100vw - 16px)';
    s.innerHTML = `<style>*{box-sizing:border-box;font:13px/1.4 system-ui,sans-serif}details{background:#222;color:#fff;border-radius:10px;padding:6px 10px;max-width:560px}summary{cursor:pointer}p{margin:6px 0}button,select,textarea{font:inherit;color:#111;background:#fff;border:0;border-radius:6px;padding:6px 9px;margin:3px 4px 3px 0;max-width:100%}button{cursor:pointer}textarea{width:100%;height:70px}#c{max-height:40vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}a{color:#9cf}.mal{color:#ffb4a8}</style><details><summary>Google de práctica <span id="n"></span></summary><p><select id="m"></select><button id="llega">Que llegue</button></p><p id="p" hidden><textarea id="t" placeholder="Escribe el mensaje que llega"></textarea></p><p><button data-min="5">Pasan 5 minutos</button><button data-min="1440">Pasa un día</button><button id="correos">Correos que mandó la torre</button></p><p><button id="papel">${e ? 'Ver como patrocinador' : 'Ver como equipo'}</button><button id="ej">Empezar con el ejemplo</button><button id="cero">Empezar con la hoja vacía</button><button id="llave">Usar mi llave de IA</button><button id="mudo">Que la IA falle</button></p><p id="c"></p></details>`;
    const $ = i => s.getElementById(i), dice = t => { $('c').textContent = t; }; document.body.appendChild(caja);
    nota = (t, mal) => { $('c').className = mal ? 'mal' : ''; dice(t); if (mal) s.querySelector('details').open = true; };
    const ir = c => { location.search = '?clave=' + encodeURIComponent(c); }, hace = f => () => enFila(async () => { try { dice('Un momento…'); await lista; await f(); } catch (x) { nota(x.message, true); } });
    lista.then(() => { $('m').innerHTML = '<option value="">Un mensaje que yo escribo</option>'; window.__mensajes.forEach(m => { const o = document.createElement('option'); o.value = m.id; o.textContent = `${m.id} · ${m.texto.replace(/\s+/g, ' ').slice(0, 48)}…`; $('m').appendChild(o); }); $('m').value = 'm1'; $('mudo').textContent = ia.modo ? 'Que la IA vuelva' : 'Que la IA falle'; barra.cuenta(); });
    $('m').onchange = () => { $('p').hidden = !!$('m').value; };
    $('llega').onclick = hace(() => { const m = window.__mensajes.find(x => x.id === $('m').value) || { de: 'Dirección de Siniestros <siniestros@faro.example>', texto: $('t').value }; M.llega({ asunto: 'Avance', ...m }); guarda(M); dice('Llegó a la bandeja. La torre lo lee en su próxima vuelta: «Pasan 5 minutos».'); });
    s.querySelectorAll('[data-min]').forEach(b => { b.onclick = hace(async () => { const h = await M.pasar(Number(b.dataset.min)); guarda(M); const mal = h.find(x => / falló: /.test(x)); if (mal) return nota(mal, true); location.reload(); }); });
    $('correos').onclick = hace(() => { $('c').className = ''; $('c').textContent = M.e.enviados.length ? '' : 'Todavía ninguno.'; [...M.e.enviados].reverse().forEach(c => { const d = document.createElement('div'); d.textContent = `— Para ${c.para}\n${c.asunto}\n${c.texto || ''}\n`; const k = ((c.texto || '') + (c.html || '')).match(/exec\?clave=([\w-]+)/); if (k) { const a = document.createElement('a'); a.href = '?clave=' + k[1]; a.textContent = 'Abrir el enlace de este correo\n\n'; d.appendChild(a); } $('c').appendChild(d); }); });
    $('papel').onclick = () => ir(e ? CLAVES.CLAVE_PATROCINADOR : CLAVES.CLAVE_EQUIPO);
    $('ej').onclick = hace(async () => { await nueva(true); location.reload(); }); $('cero').onclick = hace(async () => { await nueva(false); location.reload(); });
    $('llave').onclick = () => { const k = prompt('Pega tu llave. Se queda en esta ventana y no se guarda en ningún archivo.'); if (k) { window.name = 'llave:' + k.trim(); location.reload(); } };
    $('mudo').onclick = hace(() => { ia.modo = ia.modo ? null : 'caida'; ia.modo ? sessionStorage.setItem(CAJA + ':ia', ia.modo) : sessionStorage.removeItem(CAJA + ':ia'); $('mudo').textContent = ia.modo ? 'Que la IA vuelva' : 'Que la IA falle'; barra.cuenta(); });
    barra.cuenta = () => { $('n').textContent = M ? `· ${ia.modo ? 'la IA no contesta' : ia.llave ? 'IA de verdad' : 'IA de práctica'} · ${M.e.enviados.length} correos` : ''; };
  });
})();
