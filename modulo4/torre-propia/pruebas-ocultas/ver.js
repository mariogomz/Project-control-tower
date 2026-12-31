// Abre la revisión y la página de una carpeta por doble clic (file://) y guarda fotos.
// Uso: node pruebas-ocultas/ver.js <carpeta> <carpeta de fotos>
const { chromium } = require('playwright'), ruta = require('path'), fs = require('fs'), [, , dir, fotos] = process.argv;
(async () => {
  fs.mkdirSync(fotos, { recursive: true }); const b = await chromium.launch(), u = f => 'file://' + ruta.resolve(dir, f);
  const r = await b.newPage(), mal = []; r.on('pageerror', e => mal.push('revisar: ' + e.message)); await r.goto(u('prueba/revisar.html')); await r.waitForFunction(() => /bien/.test(document.title), null, { timeout: 300000 }).catch(() => { }); console.log('revisar.html:', await r.title());
  for (const [w, h] of [[1366, 768], [390, 844]]) for (const quien of ['practica-equipo', 'practica-patrocinador']) {
    const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), n = `${w}-${quien.split('-')[1]}`; p.on('pageerror', e => mal.push(n + ': ' + e.message)); p.on('console', m => m.type() === 'error' && mal.push(n + ' consola: ' + m.text().slice(0, 200)));
    await p.goto(u('Pagina.html') + '?clave=' + quien); await p.waitForTimeout(6000); await p.screenshot({ path: `${fotos}/${n}.png`, fullPage: true });
    console.log(n, 'se sale a lo ancho:', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), '· letras:', (await p.evaluate(() => document.body.innerText.length)), '· botones:', await p.locator('button:visible').count()); await c.close();
  }
  console.log(mal.length ? mal.join('\n') : 'sin errores'); await b.close();
})();
