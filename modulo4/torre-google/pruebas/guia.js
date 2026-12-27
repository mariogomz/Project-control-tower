// La guía de instalación: cada botón copia el archivo completo, abierta con doble clic y sin servidor.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), R = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1000, height: 1200 }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage();
  let bien = 0, mal = 0; const ok = (n, v, d = '') => { if (v) bien++; else { mal++; console.log('✗', n, String(d).slice(0, 200)); } };
  p.on('pageerror', e => ok('sin errores', false, e.message));
  await p.goto('file://' + path.join(R, 'instalar.html'));
  const leer = () => p.evaluate(() => navigator.clipboard.readText());
  for (const n of ['Codigo.gs', 'Fuentes.gs', 'Pagina.html', 'Tarjetas.html', 'DATOS-PARA-TU-IA.md']) {
    await p.locator(`[data-copia="${n}"]`).click(); await p.waitForFunction(x => document.querySelector(`[data-copia="${x}"]`).textContent.startsWith('Copiado'), n);
    const de = fs.readFileSync(path.join(R, n.endsWith('.md') ? n : 'para-pegar/' + n), 'utf8');
    ok(`copia ${n} completo`, (await leer()) === de);
  }
  await p.locator('[data-cita]').click(); await p.waitForTimeout(100); ok('copia el correo de prueba', (await leer()).startsWith('El abandono de llamadas'), await leer());
  await p.locator('a[href="#sistemas"]').click(); ok('abre la hoja para sistemas', await p.locator('#sistemas h1').isVisible());
  for (const n of ['Codigo.gs', 'Fuentes.gs', 'Pagina.html', 'Tarjetas.html']) {
    const t = fs.readFileSync(path.join(R, 'para-pegar/' + n), 'utf8').split('\n'), s = await p.locator(`[data-copia="${n}"]`).locator('xpath=ancestor::tr').innerText();
    ok(`${n}: primer renglón, último y número`, s.includes(t[0].trim().slice(0, 50)) && s.includes(t.filter(x => x.trim()).at(-1).trim().slice(0, 50)) && s.includes(`es ${t.length},`), s);
  }
  { const g = fs.readFileSync(path.join(R, 'INSTALAR.md'), 'utf8'), s = fs.readFileSync(path.join(R, 'PARA-SISTEMAS.md'), 'utf8'), lista = t => t.slice(t.indexOf('1. **Activadores')).split('\n').filter(x => /^\d\. /.test(x)).join('\n');
    ok('la guía y la hoja de sistemas dan la misma lista para retirarla', lista(g) === lista(s) && lista(s).split('\n').length === 9, lista(g));
    ok('las dos dicen qué queda al olvidar un mensaje', [g, s].every(t => /Olvidar (este|un) mensaje[^]*historial de versiones/.test(t))); }
  { const g = fs.readFileSync(path.join(R, 'INSTALAR.md'), 'utf8'), e = fs.readFileSync(path.join(R, 'EQUIVALENCIAS.md'), 'utf8'), v = await p.locator('main').innerText();
    ok('cuatro puestos para el equipo', ['Instala', 'Lleva la lista y el código', 'Prueba', 'Revisa y decide'].every(x => g.includes(`| **${x}** |`)) && v.includes('Quién hace qué'));
    const cambios = g.split(/^## /m).filter(x => x.includes('**Cambio de puestos.**')).map(x => x[0]).join();
    ok('los cambios de puesto están donde dice la guía', cambios === '3,5,7' && g.includes('antes de los pasos 3, 5 y 7'), cambios);
    await p.locator('a[href="#equivalencias"]').click(); ok('abre las equivalencias', await p.locator('#equivalencias h1').isVisible());
    const filas = e.split('\n').filter(x => x.startsWith('| **')); ok('cada pieza trae sus tres equivalencias', filas.length === 9 && filas.every(x => x.split('|').slice(2, 5).every(c => c.trim())), filas.length);
    ok('dice lo que falta comprobar', /por comprobar/.test(e) && /nadie las ha construido/.test(e)); }
  ok('sin marcas de formato sueltas', !/\*\*|`|^\|/m.test(await p.locator('body').innerText()));
  await p.setViewportSize({ width: 390, height: 800 }); ok('cabe en un teléfono', await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  if (process.argv[2]) { await p.setViewportSize({ width: 1000, height: 1200 }); await p.reload(); await p.screenshot({ path: process.argv[2], clip: { x: 0, y: 0, width: 1000, height: 2300 }, fullPage: true }); }
  await b.close(); console.log(`guia: ${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
})();
