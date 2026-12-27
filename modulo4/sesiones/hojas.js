// Hace las hojas de sala: una imagen vertical por actividad, para leer en el teléfono.
// Uso: node hojas.js <hojas.json>   (lo llama armar.py)
const { chromium } = require('playwright'), fs = require('fs');
const esc = t => String(t ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const lista = l => `<ol>${(l || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
const pagina = h => `<!doctype html><meta charset=utf8><style>
*{box-sizing:border-box;margin:0}body{width:540px;font:19px/1.38 "Inter","Liberation Sans",Arial,sans-serif;color:#111;background:#F1F1FC}
header{background:#03F;color:#fff;padding:26px 28px 24px}header small{font-size:15px;opacity:.9}h1{font-size:33px;line-height:1.12;margin-top:6px}
header p{margin-top:10px;font-size:18px}section{background:#fff;margin:14px;border-radius:16px;padding:20px 22px}
h2{font-size:23px;line-height:1.2;color:#0A1045;display:flex;justify-content:space-between;gap:12px}h2 span{color:#03F;white-space:nowrap}
h3{font-size:16px;color:#03F;margin:14px 0 4px}ol{padding-left:24px}li{margin:5px 0}.eq{background:#E4FFF5;border-radius:12px;padding:1px 14px 10px;margin-top:12px}
.eq h3{color:#0A1045}.listo{margin-top:14px;font-weight:700}.men{border:2px solid #03F}.men p{white-space:pre-wrap;font-size:17px;margin-top:8px}
footer{padding:6px 28px 26px;font-size:17px;color:#0A1045}</style>
<header><small>Sesión ${h.sesion} · hoja de sala</small><h1>${esc(h.titulo)}</h1><p>${esc(h.dura)} minutos en total</p></header>
${h.partes.map(p => p.prompt ? `<section class=men><h2>Mensaje para Claude</h2>${p.titulo ? `<h3>${esc(p.titulo)}</h3>` : ''}<p>${esc(p.prompt)}</p></section>` :
`<section><h2>${esc(p.ronda)}. ${esc(p.titulo)}<span>${esc(p.dura)} min</span></h2><h3>${esc(p.pantalla_titulo || 'Piloto, comparte pantalla')}</h3>${lista(p.pantalla)}
<div class=eq><h3>${esc(p.equipo_titulo || 'El resto, al mismo tiempo')}</h3>${lista(p.equipo)}</div><p class=listo>Listo cuando: ${esc(p.listo)}</p></section>`).join('')}
<footer><b>¿Atorados?</b> 1) Esta hoja. 2) Pregúntale a Claude «¿qué me falta?». 3) Pide ayuda en Zoom.<br>Dos minutos atorados y pasan a la carpeta de rescate.</footer>`;
(async () => {
  const n = await chromium.launch(), p = await n.newPage({ viewport: { width: 540, height: 900 }, deviceScaleFactor: 2 });
  for (const h of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) { await p.setContent(pagina(h)); await p.screenshot({ path: h.archivo, fullPage: true }); }
  await n.close();
})().catch(e => { console.error(e.message); process.exit(1); });
