// «¿Quién decide?» con respuestas de verdad: la de alguien más, la que trae una condición y la que llega tarde.
module.exports = async ({ que, f, g, op, abrir, foto, jefe, c, main, texto, espera, correos, llega }) => {
  const btn = (n, r = main) => r.getByRole('button', { name: n }), valor = n => c.locator(`[name=${n}]`).inputValue(), guarda = async () => { await btn('Guardar', c).click(); await g.waitForTimeout(500); };
  const jefa = { de: 'Dirección <director@ejemplo.mx>' }, lee = async () => { await op('pasar', { minutos: 11 }); await g.reload(); await main.locator('h1, h2').first().waitFor(); await f.locator('nav a', { hasText: 'decide' }).click(); };
  await btn('Pedir una decisión').nth(1).click(); await c.locator('[name=pido]').fill('¿Contratamos los avisos?'); await c.locator('[name=opciones]').fill('Seguir igual\nContratar el desarrollo y subir el techo a $560,000'); await c.locator('[name=recomendacion]').fill('La segunda'); await guarda();
  await btn(/^Enviar/).last().click(); await g.waitForTimeout(1200); const carta = (await correos()).filter(x => /Contratamos los avisos/.test(x.asunto)).at(-1), re = 'Re: ' + (carta || {}).asunto; que('la petición de los avisos sale', carta);

  // ---------- contesta alguien más
  await llega(re, 'Dice que la A.', { de: 'Asistente <asistente@otra.mx>' }); await lee(); que('se dice que contestó otra persona', await espera(/Dice que la A/, main, 25000) && /Asistente/.test(await texto())); que('y no se ofrece registrar su letra', !await btn('Registrar: A').count());
  await btn('Registrar la respuesta').first().click(); que('quién decide queda en blanco', await valor('decide') === '', await valor('decide')); await btn('Cancelar', c).click();

  // ---------- contesta quien decide, con una condición
  await llega(re, 'Va la B, pero solo si TI entrega antes la cotización firmada, a más tardar el 8 de enero de 2027.', jefa); await lee(); await espera(/Va la B/, main, 25000);
  { const [j, fj] = await abrir(jefe); await fj.locator('main h1, main h2').first().waitFor(); que('su página dice que llegó su respuesta', /Recibimos tu respuesta/.test(await texto(fj.locator('body')))); await j.close(); }
  await btn('Registrar: B').click(); que('trae la condición y su fecha', /cotización firmada/.test(await valor('condicion')) && await valor('condicion_fecha') === '2027-01-08', `${await valor('condicion')} | ${await valor('condicion_fecha')}`); if (!await valor('revisar')) await c.locator('[name=revisar]').fill('9'); await guarda();
  que('la decisión queda «Con condición»', await espera(/Con condición.{0,20}.*cotización firmada/)); que('y avisa que falta registrar el techo nuevo', /mueve el techo; falta registrar el cambio/.test(await texto())); await op('pasar', { minutos: 11 });

  // ---------- se arrepiente después
  await llega(re, 'Perdón, me arrepiento: mejor la A.', jefa); await lee(); que('la respuesta tardía se ve en disputa', await espera(/En disputa/, main, 25000) && /me arrepiento/.test(await texto())); await foto(g, '9b-disputa');
  { const [j, fj] = await abrir(jefe, 390); await fj.locator('main h1, main h2').first().waitFor(); que('también en la página de quien decide', /En disputa/.test(await texto(fj.locator('body')))); que('que no se desborda en el teléfono', await fj.locator('html').evaluate(x => x.scrollWidth <= x.clientWidth + 1)); await foto(j, '9c-disputa-telefono'); await j.close(); }
  await btn(/^Corregir la decisión/).click(); que('al corregir recuerda la condición anterior', /tiene esta condición: «.*cotización firmada.*Si ya no aplica, bórrala/.test(await texto(c)), await texto(c)); await c.locator('[name=decision]').fill('Seguir igual'); await c.locator('[name=condicion]').fill(''); await guarda();
  que('corregida, deja de estar en disputa', await espera(/Seguir igual/) && !/En disputa/.test(await texto()), await texto()); await op('pasar', { minutos: 11 }); const z = (await correos()).filter(x => /corrigió/.test(x.asunto)).at(-1); que('le llega lo que decía antes y lo que dice ahora', z && /director@/.test(z.para) && /Contratar el desarrollo/.test(z.texto) && /Seguir igual/.test(z.texto) && !/cotización firmada.*Con esta condición|Con esta condición.*cotización/s.test(z.texto), z && z.texto);
};
