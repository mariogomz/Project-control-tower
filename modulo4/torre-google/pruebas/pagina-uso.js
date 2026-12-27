// Lo que hace una persona con la torre ya instalada: con clics, en un navegador, de punta a punta.
const fs = require('fs'), path = require('path'), lee = n => fs.readFileSync(path.join(__dirname, '../para-pegar', n), 'utf8');
module.exports = async ({ que, f, g, op, abrir, foto, jefe, equipo, p, menu, cierra, d }) => {
  const c = f.locator('#cajon'), main = f.locator('main'), texto = async (l = main) => (await l.innerText()).replace(/\s+/g, ' ');
  const ve = async (v, donde = f) => { await donde.locator('nav a', { hasText: v }).click(); };
  const espera = async (r, l = main, ms = 9000) => { const fin = Date.now() + ms; let t = ''; while (Date.now() < fin) { t = await texto(l); if (r.test(t)) return true; await new Promise(x => setTimeout(x, 120)); } console.log('   se veía:', t.slice(0, 500)); return false; };
  const correos = async () => (await op('estado')).enviados || [];
  const TORRE = 'torre.practica+torre@gmail.com', llega = (asunto, t, mas = {}) => op('correo', { de: 'Marcos Ruiz <marcos@ejemplo.mx>', para: TORRE, asunto, texto: t, ...mas });

  // ---------- cargar el proyecto
  await f.getByRole('button', { name: 'Semana 6' }).first().click(); await c.locator('input').first().fill('Ana'); await c.getByRole('button', { name: 'Traer' }).click();
  que('Faro carga en la semana 6', await espera(/4 de 5 indicadores en rojo/)); await foto(g, '5-inicio');

  // ---------- un correo se vuelve propuesta y luego registro, sin abrir un chat
  await llega('Portal', 'Hola Ana. Seguimos parados: seguridad no libera el acceso.'); await op('pasar', { minutos: 6 });
  await ve('Mensajes'); que('la propuesta aparece sola', await espera(/Por decidir Actualizar una entrega.*seguridad no libera el acceso/, main, 25000)); await foto(g, '6-propuesta');
  await f.getByRole('button', { name: 'Aprobar', exact: true }).click(); que('se aprueba y queda quién', await espera(/La anotó Ana/));
  await g.waitForTimeout(1200); const [g2, f2] = await abrir(equipo); await f2.locator('main h1, main h2').first().waitFor(); await ve('Datos', f2); que('otra persona ve el cambio al abrir', /La anotó Ana/.test(await texto(f2.locator('main'))) || await (async () => { await ve('Mensajes', f2); return espera(/La anotó Ana/, f2.locator('main')); })());

  // ---------- un mensaje posterior desmiente al que espera
  await llega('Portal otra vez', 'Hola: esa entrega ya va en 60%.'); await op('pasar', { minutos: 6 }); await llega('Portal al final', 'Corrijo: esa entrega apenas va en 40%.'); await op('pasar', { minutos: 6 });
  await ve('Mensajes'); que('la propuesta avisa si algo más reciente dice otra cosa', await espera(/Un mensaje más reciente dice otra cosa.*apenas va en 40%/, main, 25000)); que('y dice si la semana del mensaje no es la que cerró', /Se guardará en la semana 6, que cerró/.test(await texto()));
  const limpia = async () => { while (await f.getByRole('button', { name: 'Rechazar' }).count()) { const n = await f.getByRole('button', { name: 'Rechazar' }).count(); await f.getByRole('button', { name: 'Rechazar' }).first().click(); await g.waitForTimeout(500); const x = c.locator('textarea, input').first(); if (await x.count() && await x.isVisible()) { await x.fill('Es de prueba'); await c.getByRole('button', { name: /Rechazar|Guardar/ }).last().click(); } for (let i = 0; i < 40 && await f.getByRole('button', { name: 'Rechazar' }).count() >= n; i++) await g.waitForTimeout(150); } }; await limpia();
  // dos señales que coinciden no se contradicen; una en contra, sí
  await llega('Aviso', 'Hola: bajaron las llamadas con el aviso.'); await op('pasar', { minutos: 6 }); await llega('Aviso otra vez', 'Hola: los clientes agradecen el aviso.'); await op('pasar', { minutos: 6 });
  await ve('Mensajes'); que('dos señales a favor no se dan por contradichas', await espera(/bajaron las llamadas con el aviso.*los clientes agradecen|los clientes agradecen.*bajaron las llamadas con el aviso/, main, 25000) && !/dice otra cosa/.test(await texto()), await texto()); que('y las dos se aprueban con un clic', await f.getByRole('button', { name: 'Aprobar', exact: true }).count() === 2, await texto());
  await llega('Aviso al final', 'Ojo: volvieron a subir las llamadas.'); await op('pasar', { minutos: 6 }); que('una señal en contra más reciente sí se avisa', await espera(/Un mensaje más reciente dice otra cosa.*volvieron a subir las llamadas/, main, 25000)); await limpia();
  que('los permisos dicen lo que de verdad pasa', /Puede proponerlo.*Antes pregunta al equipo.*Nunca lo hace/.test(await texto()));

  // ---------- un cambio que pide alguien que nadie registró, y olvidar un mensaje ya aprobado
  await llega('Techo', 'Hola: el techo sube a 900,000 pesos y sale del alcance el SLA.', { de: 'Director <director@faro-direccion.example>' }); await op('pasar', { minutos: 6 });
  await ve('Mensajes'); que('un título que no dice lo que piden se avisa', await espera(/Revísalo antes\. El título «Abandono de llamadas» no dice lo que piden/, main, 25000), await texto());
  await f.getByRole('button', { name: 'Revisar y aprobar' }).first().click(); await c.locator('[name=solicitud]').fill('Subir el techo a $900,000 y quitar el SLA'); await c.locator('[name=quien_pide]').fill('Director'); await c.getByRole('button', { name: 'Aprobar así' }).click(); await c.locator('.velo').waitFor({ state: 'detached' });
  await ve('¿Qué cambia?'); que('la marca del remitente viaja con el cambio', await espera(/Subir el techo a \$900,000.*Remitente sin verificar/)); await foto(g, '6b-sin-verificar');
  await f.getByRole('button', { name: /Ya verifiqué/ }).click(); que('y se quita cuando alguien lo verifica', await (async () => { for (let i = 0; i < 40; i++) { if (!/Remitente sin verificar/.test(await texto())) return true; await g.waitForTimeout(150); } })());
  await g.waitForTimeout(1200); const dichos = [], oye = x => { dichos.push(x.message()); x.accept(); }; g.on('dialog', oye);
  await ve('Mensajes'); await f.getByRole('button', { name: 'Olvidar: Techo' }).click(); que('olvidar avisa qué quedó', await espera(/Mensaje olvidado/, main, 15000)); g.off('dialog', oye);
  que('y pregunta por lo ya aprobado, con su nombre', dichos.length === 2 && /Solicitud de cambio: Subir el techo a \$900,000/.test(dichos[1]), dichos.join(' | '));
  await ve('¿Qué cambia?'); que('la solicitud se queda sin esas palabras', await espera(/Texto borrado/) && !/900,000/.test(await texto()), await texto());

  // ---------- pegar una tabla
  await ve('Datos'); const pega = async t => { await f.locator('#pegar-tabla').fill(t); await f.getByRole('button', { name: 'Revisar la tabla' }).click(); };
  que('con Faro puesto, avisa antes de mezclar', await espera(/Esta torre tiene el ejemplo Faro.*Empezar mi proyecto/));
  await pega('Semana\tPlaneado\tGastado\n1\t1000\t900\n2\t1000\t1200'); que('lo que contradice a la torre se dice y no se guarda solo', await espera(/nada que guardar.*contradice a la torre en 4 datos/)); await f.getByLabel(/Usar lo que dice la tabla/).check(); que('el dinero se ve antes de guardar', await espera(/Lo que va a entrar.*Semana 2 \$1,000 \$1,200/));
  await f.getByLabel(/Mi tabla trae el monto de cada semana/).check(); que('y se puede sumar semana por semana', await espera(/Semana 2 \$2,000 \$2,100/));
  await pega('Tarea\tResponsable\tEstado\nEntrega de prueba\tNora\tEn curso'); que('una entrega sin peso se dice antes de guardar', await espera(/no tiene peso.*Lo que va a entrar.*Entrega de prueba Nora/)); await foto(g, '6b-tabla');
  // En Faro casi todo pesa distinto: no se adivina. Con un plan sin pesos, «todas» son las del plan entero, no solo las de la tabla
  que('con pesos distintos en el plan no se ofrece igualarlos', !(await f.getByLabel(/pesen igual/).count()));
  await pega('Color\tForma\nrojo\tx'); que('una tabla que no se entiende dice qué hace falta', await espera(/No se reconocen las columnas\..*para supuestos, una columna Supuesto/)); await pega(''); await ve('Mensajes');

  // ---------- rechazar no cambia nada
  await llega('Tarifa', 'Ojo: el proveedor sube su tarifa en noviembre.'); await f.getByRole('button', { name: 'Leer ahora' }).click(); que('«Leer ahora» trae la propuesta', await espera(/Por decidir (Riesgo|Registrar|Agregar|Nuevo).*sube su tarifa/i));
  await f.getByRole('button', { name: 'Rechazar' }).click(); await g.waitForTimeout(400); if (await c.getByRole('button').first().isVisible()) { const x = c.locator('textarea, input').first(); if (await x.count()) await x.fill('Ya lo sabíamos'); await c.getByRole('button', { name: /Rechazar|Guardar/ }).last().click(); }
  que('rechazada, no queda pendiente', await espera(/No hay propuestas pendientes/)); await ve('viene'); que('ni entra como riesgo', !/sube su tarifa/.test(await texto()));

  // ---------- el dinero: se escribe este pago, la torre enseña la suma, y lo que regresa no se llama gasto
  const pesos = t => Number(t.replace(/[^\d]/g, ''));
  await llega('Licencias', 'Hola: ya pagamos 81,000 dólares de licencias.'); await op('pasar', { minutos: 6 }); await ve('Mensajes');
  que('un pago en otra moneda no enseña un total inventado', await espera(/Sumar un gasto: licencias.*en dólares.*Falta el monto/, main, 25000) && !/Quedaría.*Nada/.test(await texto()));
  await f.getByRole('button', { name: 'Revisar y aprobar' }).first().click(); await c.locator('[name=pago]').fill('81000'); const s = (await texto(c)).match(/Lo gastado queda en: (\$[\d,]+) \+ \$81,000 = (\$[\d,]+)\./) || ['', '', ''];
  que('antes de guardar se ve la suma', pesos(s[1]) > 0 && pesos(s[1]) + 81000 === pesos(s[2])); const llevaba = pesos(s[2]); await foto(g, '6-pago');
  await c.getByRole('button', { name: 'Aprobar así' }).click(); que('y el pago se suma, no reemplaza', await espera(new RegExp('Lo gastado hasta la semana 6: \\' + s[2]), f.locator('body')));
  await llega('Devolución', 'Hola: el proveedor nos regresa los 5,000 de la licencia.'); await op('pasar', { minutos: 6 });
  que('lo que regresa no se llama gasto ni se aprueba con un clic', await espera(/Dinero que regresa: licencias.*¿Este dinero sale o entra\?/, main, 25000) && !await f.getByRole('button', { name: 'Aprobar', exact: true }).count());
  await f.getByRole('button', { name: 'Revisar y aprobar' }).first().click(); await c.locator('[name=pago]').fill('5000'); await c.getByRole('button', { name: 'Aprobar así' }).click(); que('hay que decir si sale o entra', await espera(/Falta este dato/, c));
  await c.locator('[name=va]').selectOption('entra'); await c.getByRole('button', { name: 'Aprobar así' }).click(); que('si entra, no se guarda como gasto', await espera(/no se guarda como gasto/, c));
  await c.locator('[name=va]').selectOption('regresa'); await c.getByRole('button', { name: 'Aprobar así' }).click(); que('avisa que el total baja', await espera(/baja de \$[\d,]+ a \$[\d,]+/, c)); await c.getByRole('button', { name: 'Reemplazar' }).click();
  que('y lo resta', await espera(new RegExp('semana 6: \\$' + (llevaba - 5000).toLocaleString('en-US') + '\\.'), f.locator('body')));
  await ve('bien'); await f.getByRole('button', { name: 'Registrar gasto' }).first().click(); await c.locator('[name=pago]').fill('1000'); que('al registrar a mano también se suma este pago', await espera(/Lo gastado queda en: \$[\d,]+ \+ \$1,000 = /, c));
  await c.locator('[name=pago]').fill(''); await c.locator('[name=gastado]').fill('10'); await c.getByRole('button', { name: 'Guardar' }).click(); que('y avisa si el total baja', await espera(/baja de \$[\d,]+ a \$10\./, c)); await g.reload(); await f.locator('main h1, main h2').first().waitFor();

  // ---------- pedir una decisión, mandarla y leer la respuesta
  await ve('decide'); await f.getByRole('button', { name: 'Pedir una decisión' }).nth(1).click();
  await c.locator('[name=pido]').fill('¿Aprobamos dos semanas más con el despacho?'); await c.locator('[name=opciones]').fill('Seguir dos semanas, $40,000\nNo hacer nada: vence el plazo'); await c.locator('[name=recomendacion]').fill('Seguir y revisar el viernes'); await c.getByRole('button', { name: 'Guardar' }).click();
  que('la petición queda sin enviar', await espera(/¿Aprobamos dos semanas más.*Sin enviar|Sin enviar.*¿Aprobamos dos semanas más/)); await foto(g, '7-peticion');
  await f.getByRole('button', { name: /^Enviar/ }).first().click(); que('se manda', await espera(/Enviada/));
  const carta = (await correos()).find(x => /Necesitamos tu decisión/.test(x.asunto)); que('le llega a quien decide', carta && /director@ejemplo\.mx/.test(carta.para), JSON.stringify(await correos()).slice(0, 200));
  await llega('Re: ' + (carta || {}).asunto, 'Opción A, adelante.', { de: 'Dirección <director@ejemplo.mx>', hilo: carta && carta.hilo }); await op('pasar', { minutos: 6 }); await ve('decide');
  que('la respuesta llega a la petición', await espera(/Opción A, adelante/, main, 25000)); await foto(g, '8-respuesta');
  await f.getByRole('button', { name: 'Registrar: A' }).click(); await c.getByRole('button', { name: 'Guardar' }).waitFor(); que('trae la opción elegida ya escrita', /Seguir dos semanas/.test(await c.locator('textarea, input').evaluateAll(l => l.map(x => x.value).join('|')))); await c.locator('[name=revisar]').fill('8'); await c.getByRole('button', { name: 'Guardar' }).click(); que('la petición se cierra', await espera(/Ya te respondieron: A/));

  // ---------- el enlace de quien patrocina
  await f.getByRole('button', { name: 'Pedir una decisión' }).nth(1).click(); await c.locator('[name=pido]').fill('¿Quién paga la bodega?'); await c.locator('[name=opciones]').fill('Operaciones\nEl proyecto'); await c.locator('[name=recomendacion]').fill('Operaciones'); await c.getByRole('button', { name: 'Guardar' }).click(); await espera(/bodega/); await g.waitForTimeout(1200);
  const [gj, fj] = await abrir(jefe); await fj.locator('main h1, main h2').first().waitFor(); const tj = await texto(fj.locator('body')); await foto(gj, '9-patrocinador');
  que('ve la petición', /¿Quién paga la bodega/.test(tj), tj); que('sin botones para cambiar', !/Aprobar|Registrar|Conexiones|Pedir una decisión/.test(tj), tj);
  const [gt, ft] = await abrir(equipo, 390); await ft.locator('main h1, main h2').first().waitFor(); await foto(gt, '10-telefono'); que('en el teléfono no se desborda', await ft.locator('html').evaluate(x => x.scrollWidth <= x.clientWidth + 1));

  await require('./pagina-decidir.js')({ que, f, g, op, abrir, foto, jefe, c, main, texto, espera, correos, llega });

  // ---------- una tarjeta y una fuente propias
  await op('guardarArchivo', { n: 'Tarjetas.html', texto: lee('Tarjetas.html').replace('</script>', "TARJETAS.push({ vista: 'inicio', titulo: 'Costo por siniestro avisado', pintar: (d, r, w, h) => h('p', {}, 'Son $129 cada uno') });\nTARJETAS.push({ vista: 'inicio', titulo: 'Tarjeta rota', pintar() { throw new Error('ups'); } });\n</script>") });
  await op('guardarArchivo', { n: 'Fuentes.gs', texto: "function fuentesPropias_() { return [{ nombre: 'Notas', leer: () => [{ id: 'n1', texto: 'En la junta: el proveedor sube su tarifa otra vez.', de: 'Junta', asunto: 'Notas de la junta' }] }]; }" });
  await ve('Inicio'); await espera(/Lo que cambió|¿Vamos bien\?/); await g.waitForTimeout(500); await g.reload(); await f.locator('main h1, main h2').first().waitFor(); que('sin versión nueva, la tarjeta no sale', !/^¿Quién decide\?/.test(await texto()) && !/Costo por siniestro avisado/.test(await texto()));
  await op('implementar', { acceso: 'todos' }); await g.reload(); que('con versión nueva, sale', await espera(/Costo por siniestro avisado Son \$129/)); que('una tarjeta rota no tumba la torre', /¿Vamos bien\?/.test(await texto())); await foto(g, '11-tarjeta');
  await op('guardarArchivo', { n: 'Tarjetas.html', texto: lee('Tarjetas.html').replace('</script>', "TARJETAS.push({ vista: 'riezgos', titulo: 'Mal escrita', pintar: () => null });\nTARJETAS.push({ vista: 'patrocinador', titulo: 'Para dirección', pintar: (d, r, w, h) => h('p', {}, 'Va en la semana ' + w) });\n</script>") });
  await op('implementar', { acceso: 'todos' }); await g.reload(); que('una vista mal escrita se dice', await espera(/Mal escrita.*riezgos|riezgos.*Mal escrita/)); await foto(g, '11b-vista-mal');
  await gj.reload(); await fj.locator('main h1, main h2').first().waitFor(); await g.waitForTimeout(800); que('la tarjeta para el patrocinador sale en su página', /Para dirección/.test(await texto(fj.locator('body'))), await texto(fj.locator('body')));
  await op('guardarArchivo', { n: 'Tarjetas.html', texto: lee('Tarjetas.html').replace('</script>', "TARJETAS.push({ vista: 'inicio', titulo: 'Rota' pintar: () => null });\n</script>") });
  await op('implementar', { acceso: 'todos' }); await g.reload(); que('un error de escritura en Tarjetas se dice y la torre sigue', await espera(/Tarjetas\.html/) && /¿Vamos bien\?/.test(await texto()), await texto()); await foto(g, '11c-tarjetas-roto');
  await op('pasar', { minutos: 6 }); await ve('Mensajes'); que('la fuente propia entra sola', await espera(/Notas de la junta/, main, 25000));
  await ve('Conexiones'); que('y sale en Conexiones', await espera(/propia: Notas|Notas/)); await foto(g, '12-conexiones');
  await main.getByRole('button', { name: 'Ver lo que se le pide a la IA' }).click(); que('enseña el pedido a la IA', await espera(/TIPOS PERMITIDOS/) && /No lleva indicaciones tuyas/.test(await texto()), await texto()); await foto(g, '13-pedido');
  await main.locator('.tarjeta', { has: f.locator('pre.carta') }).getByRole('button', { name: 'Cerrar' }).click(); que('y se cierra', !/TIPOS PERMITIDOS/.test(await texto()));
};
