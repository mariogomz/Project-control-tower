// Pegar una tabla con un proyecto propio: pesos iguales para todo el plan y tablas con columnas que la torre no conoce.
module.exports = async ({ que, g, f, base, op, equipo, foto = async () => {} }) => {
  const main = f.locator('main'), c = f.locator('#cajon'), texto = async (l = main) => (await l.innerText()).replace(/\s+/g, ' '), boton = (n, l = main) => l.getByRole('button', { name: n }).first();
  const espera = async (r, l = main, ms = 9000) => { const fin = Date.now() + ms; let t = ''; while (Date.now() < fin) { t = await texto(l).catch(() => ''); if (r.test(t)) return true; await new Promise(x => setTimeout(x, 120)); } console.log('   se veía:', t.slice(0, 900)); return false; };
  const ahora = (await op('estado')).ahora, dia = n => new Date(ahora + n * 864e5).toISOString().slice(0, 10), k = new URL(equipo).searchParams.get('k');
  const traer = async datos => { await fetch(`${base}/correr`, { method: 'POST', body: JSON.stringify({ fn: 'api', args: [JSON.stringify({ k, que: 'reemplazar', quien: 'Ana', accion: 'cargó su proyecto', datos })] }) }); await g.goto('about:blank'); await g.goto(equipo); await f.locator('nav a', { hasText: 'Datos' }).first().click(); await espera(/Pegar una tabla/); };
  const datos = () => f.locator('body').evaluate(() => JSON.parse(JSON.stringify({ ficha: d.ficha, hitos: d.hitos })));
  const guardar = async () => { await boton(/^Guardar \d/).click(); await g.waitForTimeout(400); if (await c.getByLabel(/^Tu nombre/).count()) { await c.getByLabel(/^Tu nombre/).fill('Ana'); await boton('Continuar', c).click(); } await f.locator('#pegar-tabla').evaluate(x => new Promise(r => { const t = setInterval(() => { if (!document.querySelector('#pegar-tabla')?.value) { clearInterval(t); r(); } }, 100); setTimeout(r, 6000); })); };
  const pegar = async t => { await f.locator('#pegar-tabla').fill(t); await boton('Revisar la tabla').click(); };
  const plan = { ficha: { proyecto: 'Ventas Norte', inicio: dia(-15), semanas: 10 }, indicadores: { I1: { id: 'I1', nombre: 'Ventas', unidad: '$', sentido: 'sube', meta: 90 } }, hitos: { H1: { id: 'H1', hito: 'Catálogo', semana_plan: 3 }, H2: { id: 'H2', hito: 'Contrato', semana_plan: 4 }, H3: { id: 'H3', hito: 'Visita', semana_plan: 5 } } };

  await traer(plan); que('sin pesos ofrece igualarlos', await espera(/Tus entregas no tienen peso/));
  await pegar('Tarea\tResponsable\nCatálogo\tLuis\nDemo\tMarta'); await espera(/2 entregas: 1 nueva y 1 que ya estaba/); await f.getByLabel(/pesen igual \(10\)/).check();
  que('dice que también pesan las que no vienen en la tabla', await espera(/2 entregas que ya estaban en tu plan también van a pesar 10/)); que('y las cuenta en el botón', await boton('Guardar 4 entregas').count() > 0, await texto()); await foto(g, 'tabla-pesos');
  await guardar(); let h = (await datos()).hitos; que('todas las entregas del plan pesan igual', Object.values(h).length === 4 && Object.values(h).every(x => x.peso === 10), JSON.stringify(h));

  // una fecha de antes del inicio se dice; no se vuelve la semana 1
  await traer(plan); await pegar(`Tarea\tResponsable\tFecha\nMaqueta\tLuis\t${dia(-200)}`); que('avisa de la fecha anterior al inicio', await espera(/de «Maqueta» es anterior al inicio del proyecto.*No se tomó/)); await foto(g, 'tabla-fecha-temprana');
  await guardar(); h = (await datos()).hitos; que('y la entrega queda sin semana', Object.values(h).filter(x => x.hito === 'Maqueta').length === 1 && Object.values(h).every(x => x.hito !== 'Maqueta' || !x.semana_plan), JSON.stringify(h));

  // la tabla de un vendedor: ningún título se llama como los conoce la torre
  const cab = 'Folio\tCliente\tOportunidad\tVendedor\tEtapa\tMonto MXN\tProbabilidad\tCierre esperado\tÚltimo contacto', renglon = (a, b, e, n) => `${a}\tHotel Sol\t${b}\tLuis\t${e}\t120,000\t60%\t${dia(n)}\t${dia(-3)}`, ventas = [cab, renglon('F-1', 'Renovación anual', 'Ganada', -2), renglon('F-2', 'Equipo nuevo', 'Negociación', 20)].join('\n');
  await traer({}); que('la torre vacía recibe', await espera(/Pegar una tabla/)); await traer(plan); await pegar(ventas);
  que('no reconoce y pregunta', await espera(/No se reconocen las columnas\. Di aquí abajo.*¿Qué es cada columna\?/)); const vale = n => f.getByLabel(`Qué es la columna ${n}`, { exact: true }).inputValue();
  que('propone por el nombre', [await vale('Oportunidad'), await vale('Vendedor'), await vale('Cierre esperado'), await vale('Etapa'), await vale('Monto MXN'), await vale('Folio')].join() === 'hito,dueno,fecha,estado,,clave_externa', await texto());
  que('mientras no se guarda nada', !await boton(/^Guardar \d/).count()); await f.locator('#columnas').evaluate(x => x.scrollIntoView()); await foto(g, 'tabla-columnas');
  await f.getByLabel('Qué es la columna Oportunidad', { exact: true }).selectOption(''); await boton('Usar estas columnas').click(); que('sin entrega no sigue', await espera(/Falta decir qué columna es: Entrega/));
  await f.getByLabel('Qué es la columna Oportunidad', { exact: true }).selectOption('hito'); await f.getByLabel('Qué es la columna Cliente', { exact: true }).selectOption('hito'); await boton('Usar estas columnas').click(); que('dos entregas no se puede', await espera(/Dos columnas dicen ser «Entrega»/));
  await f.getByLabel('Qué es la columna Cliente', { exact: true }).selectOption(''); await f.getByLabel('Qué quiere decir Ganada').selectOption('hecho'); await f.getByLabel('Qué quiere decir Negociación').selectOption('en_curso'); await boton('Usar estas columnas').click();
  que('luego la revisión de siempre', await espera(/2 entregas: 2 nuevas.*Oportunidad \(nombre\).*La torre recuerda estas columnas al guardar/)); que('con el estado traducido', /Renovación anual Luis .*100% Hecha/.test(await texto()), await texto()); await g.setViewportSize({ width: 390, height: 1600 }); que('no se desborda en el teléfono', await f.locator('html').evaluate(x => x.scrollWidth <= x.clientWidth + 1)); await foto(g, 'tabla-revision'); await g.setViewportSize({ width: 1280, height: 850 });
  await guardar(); let x = await datos(); que('entra al plan y recuerda las columnas', Object.values(x.hitos).length === 5 && x.ficha.columnas?.[0]?.cols?.oportunidad === 'hito' && x.ficha.columnas[0].estados?.ganada === 'hecho' && x.ficha.proyecto === 'Ventas Norte', JSON.stringify(x));
  await pegar([cab, renglon('F-3', 'Mantenimiento', 'Ganada', 10)].join('\n')); que('la siguiente ya no pregunta', await espera(/1 entrega: 1 nueva.*Son las que dijo tu equipo/)); que('sin preguntar', !await f.locator('#columnas').count());
  await boton('Cambiar columnas').click(); que('se puede cambiar cuando se quiera', await espera(/¿Qué es cada columna\?/) && await vale('Vendedor') === 'dueno' && await f.getByLabel('Qué quiere decir Ganada').inputValue() === 'hecho'); await boton('Dejarlas como estaban').click(); que('o dejarlo igual', await espera(/1 entrega: 1 nueva/) && !await f.locator('#columnas').count());

  // títulos que nadie usa y varias columnas de números chicos: se pregunta qué es cada una, no se leen como semanas
  await traer(plan); await pegar('Lo que nos puede pasar\tQué tan fácil pasa\tQué tan duro pega\nLos surtidores no van a la capacitación\t4\t4\nSe cae el sistema\t3\t4\nNo llega el equipo\t2\t5');
  que('riesgos con títulos raros: pregunta qué es cada columna', await espera(/¿Qué es cada columna\?/) && !/No existe el indicador/.test(await texto()) && await f.getByLabel('Qué es la columna Qué tan fácil pasa', { exact: true }).count() === 1, await texto()); await foto(g, 'tabla-riesgos');
  await pegar('Indicador\t1\t2\t3\nVentas\t10\t20\t30'); que('una columna por semana se sigue leyendo sola', await espera(/3 mediciones/), await texto()); que('y también se pueden cambiar sus columnas', await boton('Cambiar columnas').count() > 0, await texto());

  // la lista de un blog, en inglés, en una torre que todavía no tiene proyecto
  await traer({}); if (!await f.locator('#pegar-tabla').count()) await f.locator('nav a', { hasText: 'Datos' }).first().click();
  await pegar(`Article\tWriter\tPublish on\tStage\t% done\nTen tips\tAnn\t${dia(9)}\tDrafting\t40\nLaunch post\tBob\t${dia(16)}\tPublished\t100`); await espera(/¿Qué es cada columna\?/);
  que('propone con títulos en inglés', [await vale('Article'), await vale('Writer'), await vale('Publish on'), await vale('Stage'), await vale('% done')].join() === 'hito,dueno,fecha,estado,avance', await texto());
  await f.getByLabel('Qué quiere decir Drafting').selectOption('en_curso'); await f.getByLabel('Qué quiere decir Published').selectOption('hecho'); await boton('Usar estas columnas').click(); que('y las usa', await espera(/2 entregas: 2 nuevas/)); await foto(g, 'tabla-blog');
  await guardar(); x = await datos(); que('recuerda las columnas aunque no haya ficha', x.ficha?.columnas?.length === 1 && Object.values(x.hitos).length === 2, JSON.stringify(x)); await f.locator('nav a', { hasText: 'Inicio' }).first().click(); que('y la torre sigue pidiendo tu proyecto', await espera(/bloque POS/));

  // «Vuelve a intentarlo en 15 segundos» se quita solo
  await op('pasar', { minutos: 1 }).catch(() => {}); await f.locator('nav a', { hasText: 'Mensajes' }).first().click(); await boton(/^Leer ahora/).click(); await f.getByRole('button', { name: 'Leer ahora' }).and(f.locator(':enabled')).first().waitFor(); await boton('Leer ahora').click();
  que('leer dos veces seguidas pide esperar', await espera(/Vuelve a intentarlo en \d+ segundos/)); { const fin = Date.now() + 20000; while (Date.now() < fin && /Vuelve a intentarlo/.test(await texto())) await g.waitForTimeout(500); } que('y el aviso se quita solo', !/Vuelve a intentarlo/.test(await texto()), (await texto()).slice(0, 300));

  // la dirección sin clave: el botón solo aparece si este navegador ya guardó su enlace
  const c2 = await g.context().browser().newContext(), n = await c2.newPage(), u = new URL(equipo), v = n.frameLocator('#f'); await n.goto(u.origin + u.pathname); await v.getByText('Este navegador todavía no tiene tu enlace').waitFor();
  que('sin enlace guardado no hay botón que no hace nada', !await v.getByRole('link', { name: 'Abrir la torre' }).isVisible() && !await v.getByText('Abrir la torre', { exact: true }).isVisible());
  await n.goto(equipo); await v.locator('nav a').first().waitFor(); await n.goto(u.origin + u.pathname); const abre = v.getByRole('link', { name: 'Abrir la torre' }); await abre.waitFor({ timeout: 8000 }).catch(() => {}); que('con enlace guardado, sí', await abre.isVisible() && !await v.getByText('Ábrela una vez').isVisible());
  await abre.click().catch(() => {}); await v.locator('nav a').first().waitFor({ timeout: 8000 }).catch(() => {}); que('y abre la torre', await v.locator('nav a').count() > 3); await c2.close();
};
