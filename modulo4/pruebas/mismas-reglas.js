// Compara la torre del curso con la de rescate: con los datos de Faro deben decir lo mismo.
// Abre las dos páginas, pulsa los botones que pulsaría una persona y lee lo que se ve en pantalla.
// Uso: node pruebas/mismas-reglas.js [semanas] [--ver]
//   semanas separadas por coma; de fábrica 4,6,7,8,12.   --ver escribe también las frases de cada torre.
const path = require('path'), os = require('os'), fs = require('fs'), { chromium } = require('playwright');
const TORRES = { curso: path.join(__dirname, '../torre/torre.html'), rescate: path.join(__dirname, '../rescate/torre.html') };
const args = process.argv.slice(2), VER = args.includes('--ver'), SEMANAS = (args.find(a => /^\d/.test(a)) || '4,6,7,8,12').split(',').map(Number);
const PREGUNTAS = ['¿Vamos bien?', '¿Qué viene?', '¿Qué cambia?', '¿Quién decide?'];

const vista = async (p, v) => { await p.evaluate(v => { location.hash = '#' + v; }, v); await p.waitForTimeout(150); };
const pulsar = async (p, nombre) => { await p.getByRole('button', { name: nombre }).first().click(); await p.waitForTimeout(400); };
async function abrir(nav, cual, dir) {
  const p = await (await nav.newContext({ viewport: { width: 1366, height: 650 } })).newPage(); p.setDefaultTimeout(5000); p.errores = []; p.on('pageerror', e => p.errores.push(e.message));
  const copia = path.join(dir, cual + '.html'); fs.copyFileSync(TORRES[cual], copia); await p.goto('file://' + copia); await p.waitForTimeout(300);
  if (cual === 'curso') { await pulsar(p, 'Ver Faro en la semana 7'); if (await p.locator('#p-nombre').count()) await p.fill('#p-nombre', 'Ana'); await pulsar(p, /^Traer$/); }
  else { await vista(p, 'datos'); await pulsar(p, 'Ver el ejemplo de Faro'); await pulsar(p, /^Sí, (traerlo|reemplazar)$/); }
  return p;
}
async function irASemana(p, n) {
  await vista(p, 'inicio');
  for (let i = 0; i < 60; i++) { const w = await p.evaluate(() => Number(document.body.dataset.semana)); if (w === n) return; await p.getByRole('button', { name: w < n ? 'Semana siguiente' : 'Semana anterior' }).click(); await p.waitForTimeout(60); }
  throw new Error('No llegué a la semana ' + n);
}
// Lo que se ve. El color sale de la marca pintada, no de un dato escondido.
const leer = p => p.evaluate(() => {
  const limpio = e => (e?.innerText || '').replace(/\s+/g, ' ').trim(), color = e => ['verde', 'ambar', 'rojo'].find(c => e?.querySelector('.marca')?.classList.contains(c)) || 'gris';
  const marcaDe = e => ['verde', 'ambar', 'rojo'].find(c => e?.classList.contains(c)) || 'gris';
  return { estado: marcaDe(document.querySelector('.respuesta .marca')), h1: marcaDe(document.querySelector('.patrocinador h1 .marca')), titulo: limpio(document.querySelector('.patrocinador h1')), cuatro: [...document.querySelectorAll('.cuatro > *, .respuestas > div')].map(e => ({ color: color(e), frase: limpio(e.querySelector('strong, b')), detalle: limpio(e.querySelector('p')) })), pide: [...document.querySelectorAll('.patrocinador .pide h2')].map(limpio), vigila: document.querySelectorAll('.vigilar > li, .alertas > li').length, abajo: Math.round(Math.max(0, ...[...document.querySelectorAll('.cuatro > *, .respuestas > div')].map(e => e.getBoundingClientRect().bottom + scrollY))) };
});
async function mirar(p, n) {
  await irASemana(p, n); const i = await leer(p); await vista(p, 'patrocinador'); const s = await leer(p);
  const quien = i.cuatro[3] ? `${i.cuatro[3].frase} ${i.cuatro[3].detalle}` : "", m = quien.match(/(\d+) asuntos? críticos? siguen? sin petición/);
  return { estado: i.estado, colores: i.cuatro.map(x => x.color), frases: i.cuatro.map(x => x.frase), detalles: i.cuatro.map(x => x.detalle), sinPeticion: m ? Number(m[1]) : 0, patrocinador: { estado: s.h1, titulo: s.titulo, pide: s.pide.join(' | '), vigila: s.vigila, colores: s.cuatro.map(x => x.color) }, abajo: [i.abajo, s.abajo] };
}
module.exports = { TORRES, abrir, irASemana, vista, mirar };

if (require.main === module) (async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mismas-')), nav = await chromium.launch(); let bien = 0, fallas = 0;
  const igual = (que, a, b) => { const si = JSON.stringify(a) === JSON.stringify(b); si ? bien++ : fallas++; if (!si) console.log(`FALLA ${que}\n        curso:   ${JSON.stringify(a)}\n        rescate: ${JSON.stringify(b)}`); return si; };
  try {
    const c = await abrir(nav, 'curso', dir), r = await abrir(nav, 'rescate', dir);
    for (const n of SEMANAS) {
      const a = await mirar(c, n), b = await mirar(r, n), antes = fallas;
      igual(`Semana ${n}: el color del proyecto`, a.estado, b.estado);
      igual(`Semana ${n}: el color de las cuatro preguntas`, a.colores, b.colores);
      igual(`Semana ${n}: asuntos críticos sin petición`, a.sinPeticion, b.sinPeticion);
      igual(`Semana ${n}: las cuatro frases del Inicio`, a.frases, b.frases);
      igual(`Semana ${n}: la palabra del estado`, a.patrocinador.titulo, b.patrocinador.titulo);
      igual(`Semana ${n}: el color que ve el patrocinador`, a.patrocinador.estado, b.patrocinador.estado);
      igual(`Semana ${n}: la frase del patrocinador`, a.patrocinador.pide, b.patrocinador.pide);
      igual(`Semana ${n}: cuántos asuntos lee el patrocinador en la lista`, a.patrocinador.vigila, b.patrocinador.vigila);
      igual(`Semana ${n}: el patrocinador ve los mismos cuatro colores que el Inicio`, [a.patrocinador.colores, b.patrocinador.colores], [a.colores, b.colores]);
      if (fallas === antes) console.log(`bien   Semana ${n}: ${a.estado}, ${a.sinPeticion} críticos sin petición, «${a.patrocinador.pide}»`);
      if (VER) for (const [t, x] of [['curso', a], ['rescate', b]]) console.log(`       ${t} ${JSON.stringify(x, null, 1).replace(/\n\s*/g, ' ')}`);
    }
    igual('Ninguna torre da errores al abrirse', c.errores, []); igual('Ninguna torre da errores al abrirse (rescate)', r.errores, []);
  } catch (e) { fallas++; console.log('FALLA ' + e.message); }
  await nav.close(); fs.rmSync(dir, { recursive: true, force: true });
  console.log(`${bien} bien · ${fallas} fallas`); process.exit(fallas ? 1 : 0);
})();
