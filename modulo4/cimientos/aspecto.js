// Saca de la torre terminada una muestra fija de sus pantallas. Uso: node modulo4/cimientos/aspecto.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), clic = n => p.getByRole('button', { name: n, exact: true }).first().click();
  await p.goto('file://' + path.join(R, 'torre/torre.html'));
  await clic('Ver Faro en la semana 7'); if (await p.locator('#p-nombre').count()) await p.fill('#p-nombre', 'Ana'); await clic('Traer'); await p.waitForTimeout(400);
  const texto = 'Despacho Ríos: en la semana 7 cerramos 41% de los siniestros dentro de los 10 días. Perdimos a dos ajustadores.';
  const partes = [];
  const ver = async (v, quita = '') => {
    await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(150);
    const h = await p.evaluate(quita => {
      const m = document.querySelector('#vista').cloneNode(true);
      m.querySelectorAll('ul,ol,tbody,.tarjetas').forEach(l => { if (!l.closest('.tres')) [...l.children].slice(l.matches('.pasos') ? 9 : 2).forEach(x => x.remove()); });
      m.querySelectorAll('.via .hito').forEach((x, i) => i % 3 || x.remove()); m.querySelectorAll('.via').forEach(x => x.setAttribute('aria-label', 'Semana 7 de 12. Lista de entregas.'));
      if (quita) m.querySelectorAll(quita).forEach(x => x.remove());
      return m.innerHTML;
    }, quita);
    partes.push(`<!-- ===== #${v} ===== -->\n<main class="ancho muestra">${h.replace(/(\d+\.\d{2})\d+/g, '$1').replace(/></g, '>\n<')}</main>`);
  };
  for (const v of ['inicio', 'indicadores', 'riesgos', 'cambios', 'decidir']) await ver(v, v === 'riesgos' ? 'section:nth-of-type(n+2)' : '');
  await p.evaluate(() => { location.hash = 'mensajes'; }); await p.waitForTimeout(150);
  await p.fill('#m-fuente', 'Correo del despacho'); await p.fill('#m-texto', texto);
  await p.fill('#m-resp', JSON.stringify([{ tipo: 'senal', objetivo: null, datos: { refs: ['R1'], texto: 'El despacho perdió a dos ajustadores' }, cita: 'Perdimos a dos ajustadores', motivo: 'Es la señal del riesgo del despacho.', pregunta: '' }]));
  await clic('Revisar propuestas'); await p.waitForTimeout(400); await ver('mensajes', '.tres');
  await ver('patrocinador');
  const barra = await p.evaluate(() => document.querySelector('#barra').outerHTML + document.querySelector('#menu').outerHTML);
  const css = fs.readFileSync(path.join(R, 'torre/partes/estilo.css'), 'utf8').replace(/--teal/g, '--acento');
  const doc = `<!DOCTYPE html>
<html lang="es-419"><head><meta charset="utf-8"><title>Cómo se ve una torre terminada</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&display=swap">
<style>
${css}
.muestra{padding-top:40px;padding-bottom:64px;display:grid;gap:48px;border-bottom:8px solid var(--alt)}.muestra>*{min-width:0}
</style></head><body>
<!-- Muestra fija del caso Faro en la semana 7. Los botones no hacen nada. Sirve para copiar la forma, no los datos. -->
${barra}
${partes.join('\n')}
</body></html>
`;
  fs.writeFileSync(path.join(R, 'arranque/referencia/aspecto.html'), doc);
  console.log(`aspecto.html · ${Math.round(doc.length / 1024)} KB · ${partes.map(x => x.length)}`);
  await p.goto('file://' + path.join(R, 'arranque/referencia/aspecto.html')); await p.screenshot({ path: process.argv[2] || '/tmp/aspecto.png', fullPage: true }); await b.close();
})();
