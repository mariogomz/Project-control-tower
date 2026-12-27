// Vuelve a tomar las imágenes de la torre del curso con el caso Faro, recortadas a lo que explica cada lámina.
//   node modulo4/sesiones/capturas.js            todas
//   node modulo4/sesiones/capturas.js riesgos    solo las que llevan esa palabra en el nombre
// Salen en sesiones/recursos/ (láminas) y sesiones/listo/reserva/ (por si falla una demostración).
// Los números son los de la torre: aquí solo se escoge qué parte se ve y se esconden botones que no se usan.
const path = require('path');
const { chromium } = require('playwright');
const TORRE = 'file://' + path.resolve(__dirname, '../torre/torre.html');
const REC = path.join(__dirname, 'recursos'), RES = path.join(__dirname, 'listo/reserva');

const base = '[role=status],.recado,.toast{visibility:hidden!important} #vista section{margin-top:0!important} #vista{gap:18px!important}';
const sinBotones = 'button,.fila:has(>button){display:none!important}';
// En la ficha de un indicador se quitan la gráfica y los botones: la lámina habla de meta, límites y fuente.
const ficha = n => `#vista h1,#vista section:nth-of-type(n+2),#vista section .cabeza,#vista section>p,tbody tr:not(:nth-child(${n})),tbody tr>:nth-child(6),tbody tr>:nth-child(8){display:none!important}`;

// nombre, semana, pantalla, ancho de la ventana, qué se esconde, desde y hasta qué elemento se recorta
const LAMINAS = [
  ['faro-s6-inicio', 6, 'inicio', 1001, '', '.pregunta', '.cuatro'],
  ['faro-s6-tarjetas', 6, 'inicio', 701, '.pregunta h1{display:none}', '.pregunta', '.cuatro'],
  ['faro-s7-inicio', 7, 'inicio', 701, '.pregunta h1{display:none}', '.pregunta', '.cuatro'],
  ['faro-s12-inicio', 12, 'inicio', 701, '.pregunta h1{display:none}', '.pregunta', '.cuatro'],
  ['faro-s6-indicadores', 6, 'indicadores', 600, ficha(1), '.pregunta', '#vista tbody tr:nth-child(1)'],
  ['faro-s12-indicadores', 12, 'indicadores', 600, ficha(4), '.pregunta', '#vista tbody tr:nth-child(4)'],
  ['faro-s7-riesgos', 7, 'riesgos', 640, sinBotones, '.tarjetas>li:nth-child(2)', '.tarjetas>li:nth-child(2)'],
  ['faro-s7-cambios', 7, 'cambios', 720, '#vista h1,#vista section:nth-of-type(1){display:none!important}', '.pregunta', '.versiones'],
  ['faro-s7-mensajes', 7, 'mensajes', 720, 'textarea{height:88px!important;min-height:0!important}', '#vista .dos', '#vista .dos'],
  ['faro-s6-decidir', 6, 'decidir', 720, '.alerta button,#vista section:nth-of-type(2)>p{display:none!important}', '#vista section:nth-of-type(1)', '.alerta:nth-child(1)'],
  ['faro-s7-decidir', 7, 'decidir', 720, sinBotones + '#vista h1,#vista section:nth-of-type(1),#vista section:nth-of-type(2){display:none!important}', '.pregunta', '#vista section:nth-of-type(3) li:nth-child(2)'],
  ['faro-s7-patrocinador', 7, 'patrocinador', 720, sinBotones, '.patrocinador', '.patrocinador>.pide >> nth=-1'],
];

async function abrir(navegador, semana, ancho) {
  const p = await (await navegador.newContext({ viewport: { width: ancho, height: 900 }, deviceScaleFactor: 3, colorScheme: 'light' })).newPage();
  p.setDefaultTimeout(8000);
  await p.goto(TORRE);
  await p.getByRole('button', { name: `Ver Faro en la semana ${semana}` }).first().click();
  if (await p.locator('#p-nombre').count()) await p.fill('#p-nombre', 'Ana');
  await p.getByRole('button', { name: 'Traer', exact: true }).click();
  await p.waitForTimeout(500);
  await p.addStyleTag({ content: base });
  return p;
}
const ir = async (p, v) => { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(500); };

async function recorta(p, desde, hasta, archivo, aire = 9) {
  await p.mouse.move(1, 1);
  const [a, b] = [await p.locator(desde).first().boundingBox(), await p.locator(hasta).first().boundingBox()];
  if (!a || !b) throw new Error(`No encontré ${desde} o ${hasta} para ${archivo}`);
  const y0 = await p.evaluate(() => scrollY), x = Math.max(0, Math.min(a.x, b.x) - aire), y = Math.max(0, a.y + y0 - aire);
  const clip = { x, y, width: Math.max(a.x + a.width, b.x + b.width) + aire - x, height: b.y + y0 + b.height + aire - y };
  await p.screenshot({ path: archivo, clip, fullPage: true });
  const letra = 16 * Math.min((archivo.includes('s6-inicio') ? 1123 : 739) / clip.width, 456 / clip.height);
  console.log(`${path.basename(archivo)}  ${Math.round(clip.width)} x ${Math.round(clip.height)}  la letra normal queda de ${letra.toFixed(1)} px en la lámina`);
}

(async () => {
  const solo = process.argv[2] || '', nav = await chromium.launch();
  try {
    for (const [n, semana, vista, ancho, css, desde, hasta] of LAMINAS.filter(l => l[0].includes(solo))) {
      const p = await abrir(nav, semana, ancho); await ir(p, vista);
      if (css) await p.addStyleTag({ content: css });
      await p.waitForTimeout(150);
      await recorta(p, desde, hasta, path.join(REC, n + '.png')); await p.context().close();
    }
    if ('M4-S5'.includes(solo)) {
      let p = await abrir(nav, 6, 760); await ir(p, 'decidir');
      await recorta(p, '#vista section:nth-of-type(1)', '.alerta:nth-child(1)', path.join(RES, 'M4-S5-corte.png'));
      await p.getByRole('button', { name: 'Pedir una decisión' }).first().click();
      const d = p.locator('dialog[open],[role=dialog]').first();
      await d.locator('#c-pido').fill('¿Autorizas, antes del viernes de la semana 7, cambiar el aviso para que diga fecha estimada y siguiente paso?');
      await d.getByLabel(/opciones/i).first().fill('No hacer nada: el pronóstico ya va en 500 mil y las llamadas casi no bajan.\nCambiar el aviso: 520 mil y avisos completos en la semana 11.\nParar aquí: se deja de gastar y los clientes siguen llamando.');
      await d.getByLabel(/recomiend|recomendaci/i).first().fill('Cambiar el aviso, porque con los primeros datos de la prueba las llamadas bajan 31%; con el aviso de hoy, 9%.');
      if (process.env.VER) await p.screenshot({ path: process.env.VER });
      await d.getByRole('button', { name: 'Guardar', exact: true }).click(); await p.waitForTimeout(600);
      await recorta(p, '#vista section:nth-of-type(1)', '#vista section:nth-of-type(1)', path.join(RES, 'M4-S5-peticion-guardada.png'));
      await ir(p, 'inicio');
      await recorta(p, '.pregunta', '.cuatro', path.join(RES, 'M4-S5-inicio-con-peticion.png'));
    }
  } finally { await nav.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
