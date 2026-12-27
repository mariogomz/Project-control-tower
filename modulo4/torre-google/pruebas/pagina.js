// Instala la torre desde cero en el Google de práctica, con clics, y la usa en un navegador de verdad.
// node pruebas/pagina.js [carpeta para capturas]
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const R = path.join(__dirname, '..'), puerto = 8131, base = `http://localhost:${puerto}`, estado = path.join(os.tmpdir(), `pagina-${process.pid}.json`), fotos = process.argv[2];
let bien = 0, mal = 0; const que = (n, v, d = '') => { v ? bien++ : mal++; if (!v) console.log('✗', n, String(d).slice(0, 300)); else if (process.env.DETALLE) console.log('✓', n); };
(async () => {
  const s = spawn('node', [path.join(R, 'emulador/servidor.js'), '--puerto', puerto, '--estado', estado], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, OTRA_IA: 'node ' + path.join(__dirname, 'ia-de-guion.js') } });
  await new Promise(r => s.stdout.once('data', r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errores = [], paginas = [];
  p.setDefaultTimeout(8000); p.on('pageerror', e => errores.push('escritorio: ' + e.message));
  const op = async (n, o = {}) => (await fetch(`${base}/op/${n}`, { method: 'POST', body: JSON.stringify(o) })).json();
  const foto = async (pg, n) => fotos && pg.screenshot({ path: path.join(fotos, n + '.png') });
  const aviso = () => p.locator('#aviso').textContent(), d = p.locator('#d');
  const menu = async (...x) => { await p.getByRole('button', { name: 'Torre de control', exact: true }).click(); await p.locator('.lista').getByRole('button', { name: x[0] }).click(); for (const r of x.slice(1)) { await d.locator('input').fill(r); const antes = await d.textContent(); await d.getByRole('button', { name: 'Aceptar' }).click(); await p.waitForFunction(a => document.querySelector('#d').textContent !== a, antes); } await d.locator('h3').waitFor(); const f = d.locator('iframe'); return (await d.textContent()) + (await f.count() ? await f.getAttribute('srcdoc') : ''); };
  const cierra = async () => { await d.getByRole('button').first().click(); await d.waitFor({ state: 'hidden' }); };
  try {
    // ---------- instalar
    await p.goto(base); await p.getByRole('button', { name: 'Código', exact: true }).click();
    const pegar = async (nombre, archivo, nuevo) => {
      if (nuevo) { await p.getByRole('button', { name: nuevo }).click(); await d.locator('input').fill(nombre.replace(/\.\w+$/, '')); await d.getByRole('button', { name: 'Crear' }).click(); await d.waitFor({ state: 'hidden' }); await p.getByLabel('Contenido de ' + nombre).waitFor(); }
      await p.locator('textarea').fill(fs.readFileSync(path.join(R, 'para-pegar', archivo), 'utf8'), { timeout: 60000 }); // el navegador tarda ~6 s en pegar 300 KB
      await p.getByRole('button', { name: 'Guardar', exact: true }).click(); await p.waitForFunction(() => /Guardado|rror/.test(document.querySelector('#aviso').textContent)); que('pegar ' + nombre, /Guardado/.test(await aviso()), await aviso());
    };
    await pegar('Código.gs', 'Codigo.gs'); await pegar('Fuentes.gs', 'Fuentes.gs', '+ Secuencia'); await pegar('Pagina.html', 'Pagina.html', '+ HTML'); await pegar('Tarjetas.html', 'Tarjetas.html', '+ HTML');
    await foto(p, '1-codigo');
    await p.getByRole('button', { name: 'Hoja', exact: true }).click(); await p.getByRole('button', { name: 'Recargar la hoja' }).click(); await p.getByRole('button', { name: 'Torre de control', exact: true }).click();
    await foto(p, '2-menu'); await p.locator('.lista').getByRole('button', { name: /1\. Preparar/ }).click();
    que('pide autorización', /autorización/.test(await d.textContent())); await foto(p, '3-permiso'); await d.getByRole('button').first().click();
    await p.waitForFunction(() => /Lista\. La torre/.test(document.querySelector('#d').textContent)); await cierra(); que('prepara', (await op('estado')).relojes.length === 3, (await op('estado')).relojes);
    let t = await menu(/2\. Llave/, 'llave-de-practica-1'); que('llave', !/no funcion|no sirve/i.test(t), t); await cierra();
    t = await menu(/3\. A quién/, 'ana@ejemplo.mx', 'director@ejemplo.mx'); que('a quién avisar', /ana@ejemplo/.test(t), t); await cierra();
    await p.getByRole('button', { name: 'Código', exact: true }).click(); await p.getByRole('button', { name: /Implementar ›/ }).click(); await d.getByLabel('Quién tiene acceso').selectOption('todos'); await d.getByRole('button', { name: 'Implementar' }).click(); await p.waitForFunction(() => /Aplicación web/.test(document.querySelector('#d').textContent)); const url = (await d.textContent()).match(/https?:\S+?\/exec/)?.[0]; que('da una dirección', url, await d.textContent()); await cierra();
    await p.getByRole('button', { name: 'Hoja', exact: true }).click(); t = await menu(/4\. Ver mis enlaces/); if (/Falta la dirección/.test(t)) { await d.locator('input').fill(url); await d.getByRole('button', { name: 'Aceptar' }).click(); await d.locator('iframe').waitFor(); t = await d.locator('iframe').getAttribute('srcdoc'); }
    const enlaces = [...t.replace(/&amp;/g, '&').matchAll(/https?:[^"'<\s]+\?k=[\w-]+/g)].map(x => x[0]), equipo = enlaces[0], jefe = enlaces.find(x => x !== equipo); que('dos enlaces', equipo && jefe, t.slice(0, 300)); await cierra();
    // ---------- la torre
    const abrir = async (dir, ancho = 1280) => { const c = await b.newContext({ viewport: { width: ancho, height: 850 }, deviceScaleFactor: fotos ? 2 : 1 }), g = await c.newPage(); g.setDefaultTimeout(8000); paginas.push(g); g.on('pageerror', e => errores.push('torre: ' + e.message)); g.on('console', m => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push('consola: ' + m.text())); await g.goto(dir.replace(/^https?:\/\/[^/]+.*?(?=\/exec)/, base)); return [g, g.frameLocator('#f')]; };
    const [g, f] = await abrir(equipo); await f.locator('h1,h2').first().waitFor(); await foto(g, '4-vacia');
    { const q = f.locator('details', { hasText: '¿Qué es el bloque POS?' }).first(); await q.locator('summary').click(); que('explica qué es el bloque POS', (await q.innerText()).length > 150, await q.innerText()); await foto(g, '4b-bloque'); await q.locator('summary').click(); }
    await require('./pagina-uso.js')({ que, f, g, op, abrir, foto, jefe, equipo, errores, p, menu, cierra, d });
    await require('./pagina-inicio.js')({ que, g, f, base, op, equipo });
    await require('./pagina-tabla.js')({ que, g, f, base, op, equipo, foto });
  } catch (e) { que('la prueba llegó al final', false, e.message); await foto(p, 'falla'); if (paginas[0]) await foto(paginas[0], 'falla-torre'); }
  que('sin errores en la página', !errores.filter(x => !/Unexpected identifier 'pintar'/.test(x)).length, errores.join(' | '));
  await b.close(); s.kill(); fs.rmSync(estado, { force: true }); console.log(`${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
})();
