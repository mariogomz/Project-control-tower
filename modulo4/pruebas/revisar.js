// Usa una torre como la usaría una persona y dice qué pasa y qué falla.
// node revisar.js <torre.html> [bloque.json] [--fotos carpeta]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const arg = process.argv.slice(2), iF = arg.indexOf('--fotos'), fotos = iF >= 0 ? arg.splice(iF, 2)[1] : null;
const [archivo, bloque] = arg, url = 'file://' + path.resolve(archivo);
const FARO = path.join(__dirname, '../arranque/datos/ejemplo-faro.json'), VISTAS = ['inicio', 'indicadores', 'riesgos', 'cambios', 'decidir', 'mensajes', 'datos', 'patrocinador'];
const ESPERA = { 1: ['verde'], 3: ['rojo', 'no_aplica no_aplica no_aplica rojo no_aplica'], 6: ['rojo', 'rojo rojo rojo rojo ambar'], 7: ['rojo', 'rojo rojo rojo rojo rojo'], 12: ['ambar', 'verde verde verde ambar verde'] };
const salida = [], dir = fs.mkdtempSync(require('os').tmpdir() + '/torre-');
(async () => {
  const fin = () => { const ok = salida.filter(s => s.bien).length; for (const s of salida) console.log(s.bien ? 'bien ' : 'FALLA', s.que, s.nota ? '· ' + s.nota : ''); console.log(`${ok} de ${salida.length}`); process.exit(ok === salida.length ? 0 : 1); };
  setTimeout(() => { salida.push({ que: 'La revisión termina en 50 segundos', bien: false, nota: 'se cortó: faltan casos' }); fin(); }, 50000);
  const nav = await chromium.launch();
  const abrir = async (ancho = 1280) => {
    const c = await nav.newContext({ viewport: { width: ancho, height: 900 }, acceptDownloads: true }), p = await c.newPage(); p.errores = []; p.setDefaultTimeout(2500);
    p.on('pageerror', e => p.errores.push(e.message)); p.on('console', m => m.type() === 'error' && !/net::|Failed to load/.test(m.text()) && p.errores.push(m.text()));
    p.on('dialog', d => d.accept('Ana')); await p.goto(url); await p.waitForTimeout(300); return p;
  };
  const ir = async (p, v) => { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(150); };
  const texto = p => p.evaluate(() => document.body.innerText);
  const boton = (p, re) => p.locator('button:visible,a:visible,summary:visible,label:visible,[role=button]:visible').filter({ hasText: re }).first();
  const clic = async (p, re) => { const b = boton(p, re); if (!await b.count()) throw new Error('No hay botón ' + re); await b.click(); await p.waitForTimeout(200); };
  const nombre = async p => { for (const s of ['#p-nombre', '[name=quien]', '[name=nombre_persona]', '[name=persona]', '[name=tu_nombre]']) { const c = p.locator(s + ':visible').first(); if (await c.count() && await c.evaluate(e => e.tagName !== 'SELECT' && !e.value)) await c.fill('Ana'); } };
  const llenar = async (p, x) => {
    for (const [k, v] of Object.entries(x)) {
      const c = p.locator(`[name="${k}"]:visible`).last(); if (!await c.count()) throw new Error('No hay campo ' + k);
      const t = await c.evaluate(e => e.tagName + ':' + e.type);
      if (t.startsWith('SELECT')) await c.selectOption(String(v)); else if (/radio|checkbox/.test(t)) await p.locator(`[name="${k}"][value="${v}"]`).first().check({ force: true }); else await c.fill(String(v));
    }
    await nombre(p);
  };
  const guardar = async p => { await p.locator('button:visible').filter({ hasText: /^\s*Guardar/ }).last().click(); await p.waitForTimeout(250); };
  const traer = async (p, f) => {
    await ir(p, 'datos'); await nombre(p); await p.locator('input[type=file]').first().setInputFiles(f); await p.waitForTimeout(400); await nombre(p);
    const b = p.locator('button:visible').filter({ hasText: /^\s*(s[ií],? |traer|reemplazar|confirmar|importar|usar)/i }); if (await b.count() && !/ejemplo/i.test(await b.last().innerText())) { await b.last().click().catch(() => {}); await p.waitForTimeout(400); }
  };
  const datos = p => p.evaluate(() => JSON.parse(JSON.stringify(Guardar.datos)));
  const semana = async (p, n) => {
    for (let i = 0; i < 60; i++) {
      const w = await p.evaluate(() => +document.body.dataset.semana); if (w === n) return;
      const s = p.locator('select:visible').filter({ has: p.locator(`option[value="${n}"]`) }).first();
      if (await s.count()) { await s.selectOption(String(n)); await p.waitForTimeout(100); continue; }
      const b = p.locator(w < n ? '[aria-label*="iguiente"]:visible,button:visible:has-text("iguiente"),button:visible:text-is("›"),button:visible:text-is("→")' : '[aria-label*="nterior"]:visible,button:visible:has-text("nterior"),button:visible:text-is("‹"),button:visible:text-is("←")').first();
      if (!await b.count()) throw new Error('No encuentro cómo cambiar de semana'); await b.click(); await p.waitForTimeout(80);
    }
    throw new Error('No llega a la semana ' + n);
  };
  const caso = async (que, f) => { try { const r = await Promise.race([f(), new Promise((_, no) => setTimeout(() => no(new Error('se tardó más de 15 segundos')), 15000))]); salida.push({ que, bien: r === true, nota: r === true ? '' : String(r) }); } catch (e) { salida.push({ que, bien: false, nota: e.message.split('\n')[0].slice(0, 180) }); } };
  const igual = (a, b) => a === b || `salió ${a}, esperaba ${b}`;

  await Promise.all([
    (async () => { const p = await abrir(); await caso('Las 30 cuentas de la revisión salen bien', async () => { await ir(p, 'revision'); await p.waitForTimeout(300); const r = await p.evaluate(() => Revision.correr().map(x => x.resultado)); const n = r.filter(x => x === 'bien').length; return n === r.length || `${n} de ${r.length}`; });
      await caso('Vacía: todas las pantallas abren sin errores', async () => { for (const v of VISTAS) { await ir(p, v); if ((await texto(p)).length < 80) return 'vacía sin explicación: ' + v; } return p.errores.length ? p.errores[0] : true; }); })(),
    (async () => { const p = await abrir(); await caso('Trae el ejemplo Faro desde un archivo', async () => { await traer(p, FARO); const d = await datos(p); return igual(Object.keys(d.mediciones || {}).length, 53); });
      for (const w of Object.keys(ESPERA)) await caso(`Faro semana ${w}: estado y colores`, async () => { const r = await p.evaluate(w => { const c = Torre.calcular(Guardar.datos, w); return [c.estado, ['I1', 'I2', 'I3', 'I4', 'I5'].map(i => c.indicadores[i].color).join(' ')]; }, +w); return ESPERA[w].every((x, i) => x === r[i]) || `salió ${r}`; });
      await caso('La pantalla de indicadores enseña los mismos colores en la semana 7', async () => { await ir(p, 'indicadores'); await semana(p, 7); return igual(await p.evaluate(() => ['I1', 'I2', 'I3', 'I4', 'I5'].map(i => document.querySelector(`#app [data-id=${i}][data-estado],main [data-id=${i}][data-estado]`)?.dataset.estado).join(' ')), ESPERA[7][1]); });
      await caso('Todas las pantallas con Faro, sin «undefined», «NaN» ni errores', async () => { for (const w of [7, 12]) for (const v of VISTAS) { await ir(p, v); await semana(p, w).catch(() => {}); if (fotos && w === 7) await p.screenshot({ path: path.join(fotos, v + '.png'), fullPage: true }); const m = (await texto(p)).match(/.{0,20}(undefined|NaN|\[object|null).{0,20}/); if (m) return `${v}: ${m[0]}`; } return p.errores.length ? p.errores[0] : true; });
      await caso('Sigue ahí al recargar', async () => { await p.reload(); await p.waitForTimeout(400); return igual(Object.keys((await datos(p)).mediciones || {}).length, 53); });
      await caso('Una petición abierta es lo primero que ve el patrocinador', async () => { await ir(p, 'decidir'); await semana(p, 7); await clic(p, /pedir (una )?decisi|nueva petici|agregar petici/i); await llenar(p, { pido: 'Autorizar 120 mil pesos', a_quien: 'Directora', para_cuando: 8, opciones: 'Autorizar\nEsperar', recomendacion: 'Autorizar' }); await guardar(p); await ir(p, 'patrocinador'); const t = await texto(p); return t.includes('Autorizar 120 mil pesos') || 'no aparece'; });
      await caso('Un cambio aprobado crea la versión siguiente del acta', async () => { const antes = (await datos(p)).ficha?.versiones?.length ?? 0; await ir(p, 'cambios'); await clic(p, /(agregar|registrar|nuevo|nueva) .*(cambio|solicitud)|^\s*\+? ?(cambio|solicitud)/i); await llenar(p, { solicitud: 'Sumar una clínica', quien_pide: 'Ventas' }); await guardar(p); const id = Object.entries((await datos(p)).cambios).find(([, c]) => c.solicitud === 'Sumar una clínica')?.[0]; if (!id) return 'no se guardó la solicitud';
        const f = p.locator(`[data-id="${id}"]`).first(); const b = f.locator('button').filter({ hasText: /resolver|decidir|aprobar|responder|resoluci/i }).first(); await b.click(); await p.waitForTimeout(250); const e = p.locator('[name=estado]:visible').last(); if (await e.count()) { const t = await e.evaluate(x => x.tagName); t === 'SELECT' ? await e.selectOption('aprobado') : await p.locator('[name=estado][value=aprobado]').first().check({ force: true }); }
        for (const [k, v] of Object.entries({ decide: 'Directora', por_que: 'Vale la pena', semana_decision: '7', techo: '600 mil' })) { const c = p.locator(`[name="${k}"]:visible`).last(); if (await c.count() && await c.evaluate(e => e.tagName !== 'SELECT')) await c.fill(v); } await nombre(p); const g = p.locator('button:visible').filter({ hasText: /^\s*(Guardar|Aprobar)/ }).last(); await g.click(); await p.waitForTimeout(300); return igual((await datos(p)).ficha?.versiones?.length ?? 0, antes + 1); }); })(),
    (async () => { const p = await abrir(); let id;
      await caso('Agrego un indicador, recargo y sigue ahí', async () => { await ir(p, 'indicadores'); await clic(p, /(agregar|nuevo|crear) .*indicador|^\s*\+? ?indicador/i); await llenar(p, { nombre: 'Faltas a cita <b>x</b>', unidad: '%', sentido: 'baja', meta: '15', ambar: '20', rojo: '25' }); await guardar(p); await p.reload(); await p.waitForTimeout(400); id = Object.keys((await datos(p)).indicadores || {})[0]; return !!id || 'no se guardó: ' + (await texto(p)).slice(0, 80); });
      await caso('Un dato que cruza el límite cambia el color y el estado', async () => { await ir(p, 'indicadores'); const f = p.locator(`[data-id="${id}"]`).first(), b = f.locator('button').filter({ hasText: /dato|medici|registrar/i }).first(); if (await b.count()) await b.click(); else await clic(p, /(registrar|agregar|nuevo) .*(dato|medici)|^\s*\+? ?dato/i); await p.waitForTimeout(250); const s = p.locator('[name=indicador]:visible').last(); if (await s.count() && await s.evaluate(e => e.tagName === 'SELECT')) await s.selectOption(id); const w = p.locator('[name=semana]:visible').last(); if (await w.count() && await w.evaluate(e => e.tagName !== 'SELECT')) await w.fill('1'); await llenar(p, { valor: '27,5', fuente: 'Agenda' }); await guardar(p); const d = await datos(p), m = Object.values(d.mediciones || {})[0]; if (!m) return 'no se guardó el dato'; const c = await p.evaluate(w => Torre.calcular(Guardar.datos, w).estado, m.semana); await ir(p, 'indicadores'); await semana(p, m.semana).catch(() => {}); return igual([m.valor, c, await p.locator(`[data-id="${id}"][data-estado]`).first().getAttribute('data-estado')].join(' '), '27.5 rojo rojo'); });
      await caso('Lo que escribe una persona no se vuelve código', async () => (await p.evaluate(() => [...document.querySelectorAll('b')].some(b => b.textContent === 'x'))) ? 'se interpretó como HTML' : true);
      await caso('Un formulario vacío explica qué falta y no guarda', async () => { await ir(p, 'riesgos'); await clic(p, /(agregar|nuevo|crear) .*riesgo|^\s*\+? ?riesgo/i); await guardar(p); const n = Object.keys((await datos(p)).riesgos || {}).length; return n === 0 && await p.locator('[name=riesgo]:visible').count() > 0 || `guardó ${n} vacío o cerró`; });
      await caso('Un riesgo sin señal temprana avisa que no se puede vigilar', async () => { await llenar(p, { riesgo: 'El proveedor no aprueba' }); await guardar(p); const r = Object.keys((await datos(p)).riesgos || {})[0]; if (!r) return 'no se guardó'; let t = ''; for (const v of ['inicio', 'riesgos']) { await ir(p, v); t += await texto(p); } return /sin señal|señal temprana|no se puede vigilar/i.test(t) || 'no avisa'; });
      await caso('Sin errores en la consola', async () => p.errores[0] || true); })(),
    (async () => { const p = await abrir(); await traer(p, FARO).catch(() => {});
      const correo = 'Esta semana recibieron aviso 41 de cada cien. Nada más.', prop = (cita, valor) => JSON.stringify([{ tipo: 'medicion', objetivo: '', datos: { indicador: 'I1', valor }, cita, motivo: 'Dato de la semana' }]);
      const pegar = async (json) => { await ir(p, 'mensajes'); await semana(p, 8).catch(() => {}); const v = p.locator('textarea:visible'); await v.first().fill(correo); await v.first().dispatchEvent('change'); for (const s of ['[name=fuente]', '#fuente']) { const c = p.locator(s + ':visible').first(); if (await c.count() && await c.evaluate(e => e.tagName !== 'SELECT')) await c.fill('Correo de prueba'); } await nombre(p); await clic(p, /copiar .*instrucci/i); await p.waitForTimeout(200); const r = p.locator('textarea:visible'); const n = await r.count(); let i = n - 1; for (let j = 0; j < n; j++) if (/respuesta/i.test((await r.nth(j).evaluate(e => [e.name, e.id, e.placeholder, e.labels?.[0]?.innerText].join(' '))))) i = j; await r.nth(i).fill(json); await clic(p, /revisar|leer (la )?respuesta|usar (la )?respuesta|ver propuestas|traer (la )?respuesta|continuar/i); };
      const num = async () => Object.values((await datos(p)).mediciones).filter(m => m.indicador === 'I1' && m.semana === 8).map(m => m.valor).join();
      await caso('Una propuesta con cita falsa no entra', async () => { const a = await num(); await pegar(prop('aviso 77 de cada cien', '77')); const x = Object.values((await datos(p)).propuestas || {}).filter(x => x.datos?.valor == 77 && x.estado === 'pendiente').length; return x === 0 && a === await num() || 'entró'; });
      await caso('Una propuesta buena se guarda solo cuando alguien la aprueba', async () => { const d = await datos(p); for (const [k, m] of Object.entries(d.mediciones)) if (m.indicador === 'I1' && m.semana >= 8) await p.evaluate(k => Guardar.borrar('mediciones', k, { quien: 'Prueba', accion: 'Preparar' }), k); await pegar(prop('recibieron aviso 41 de cada cien', '41')); if ((await num()) !== '') return 'se guardó sola'; await nombre(p); await clic(p, /aprobar|aceptar/i); await nombre(p); const g = p.locator('button:visible').filter({ hasText: /^\s*(Guardar|Aprobar|Confirmar)/ }); if ((await num()) === '' && await g.count()) await g.last().click(); await p.waitForTimeout(300); return igual(await num(), '41'); }); })(),
    (async () => { const p = await abrir(390); await caso('En el teléfono nada se sale de la pantalla', async () => { await traer(p, FARO); for (const v of VISTAS) { await ir(p, v); const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (fotos && v === 'inicio') await p.screenshot({ path: path.join(fotos, 'telefono.png') }); if (x > 2) return `${v}: ${x} px de más`; } return true; }); })(),
    bloque && (async () => { const p = await abrir(); await caso('Trae el bloque POS del equipo', async () => { await traer(p, bloque); const d = await datos(p), t = JSON.stringify(d); const f = d.ficha || {}; return (/Citas a tiempo/.test(f.proyecto) && Object.keys(d.indicadores || {}).length >= 2 && Object.keys(d.riesgos || {}).length >= 2 && !/POR CONFIRMAR/.test(t)) || `${f.proyecto} · ${Object.keys(d.indicadores || {}).length} indicadores · ${Object.keys(d.riesgos || {}).length} riesgos · ${/POR CONFIRMAR/.test(t) ? 'copió POR CONFIRMAR' : ''}`; }); })(),
    (async () => { const p = await abrir(); await traer(p, FARO).catch(() => {}); await caso('Descargo el respaldo y otra torre lo abre igual', async () => { await ir(p, 'datos'); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 3000 }), clic(p, /descargar/i)]); const f = path.join(dir, 'r.json'); await d.saveAs(f); const q = await abrir(); await traer(q, f); const s = x => JSON.stringify(Object.keys(x.mediciones || {}).sort()) + Object.keys(x.riesgos || {}).length; return s(await datos(q)) === s(await datos(p)) || 'no es igual'; }); })(),
  ].filter(Boolean));
  await nav.close();
  fin();
})();
