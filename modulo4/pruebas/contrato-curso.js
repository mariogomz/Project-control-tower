// Comprueba en un navegador los 10 puntos del Contrato de la torre (sesiones/DISENO.md) en la torre del curso.
// node pruebas/contrato-curso.js [--fotos carpeta]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const iF = process.argv.indexOf('--fotos'), fotos = iF > 0 ? process.argv[iF + 1] : null;
const url = 'file://' + path.join(__dirname, '../torre/torre.html');
const IMPACTOS = { impacto_alcance: 'Una sede más', impacto_tiempo: 'Dos semanas', impacto_costo: '60 mil pesos', impacto_riesgo: 'Menos pruebas', impacto_valor: 'Más personas avisadas' };
let bien = 0, mal = 0;
const caso = (que, ok, nota) => { ok ? bien++ : mal++; console.log((ok ? 'bien  ' : 'FALLA ') + que + (ok || nota === undefined ? '' : ' · ' + JSON.stringify(nota).slice(0, 400))); };
(async () => {
  const nav = await chromium.launch(), errores = [];
  const abrir = async (ancho = 1366, alto = 650) => {
    const c = await nav.newContext({ viewport: { width: ancho, height: alto }, acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(4000);
    await p.route(u => u.protocol.startsWith('http'), r => r.abort());
    p.on('pageerror', e => errores.push(e.message)); await p.goto(url); await p.waitForTimeout(200); return p;
  };
  const ir = async (p, v) => { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(120); };
  const texto = (p, s = '#vista') => p.locator(s).innerText();
  const foto = async (p, n, completa = false) => { if (fotos) { fs.mkdirSync(fotos, { recursive: true }); await p.screenshot({ path: `${fotos}/${n}.png`, fullPage: completa }); } };
  const clic = async (p, t, d = '#app') => { await p.locator(d).getByRole('button', { name: t }).first().click(); await p.waitForTimeout(150); };
  const llenar = async (p, x) => { for (const [k, v] of Object.entries(x)) { const c = p.locator(`#c-${k}`); await c.evaluate(e => e.tagName) === 'SELECT' ? await c.selectOption(String(v)) : await c.fill(String(v)); } if (await p.locator('#p-nombre').count()) await p.fill('#p-nombre', 'Ana'); };
  const guardar = async p => { await p.locator('#cajon .pie .fuerte').click(); await p.waitForTimeout(250); };
  const datos = p => p.evaluate(() => JSON.parse(JSON.stringify(Almacen.datos)));
  const semana = p => p.evaluate(() => document.body.dataset.semana);
  const faro = async (p, n) => { await ir(p, 'datos'); await clic(p, 'Ver Faro en la semana ' + n); if (await p.locator('#cajon form').count()) { await llenar(p, {}); await guardar(p); } await p.waitForTimeout(150); };
  const poner = (p, d) => p.evaluate(d => Almacen.reemplazar(d, { quien: 'Ana', accion: 'Cargó una prueba' }), d);

  const paso = async (que, hacer) => { try { await hacer(); } catch (e) { caso(que, false, e.message.split('\n').slice(0, 3).join(' ')); } };

  // Faro, semanas y recarga
  let p = await abrir();
  await paso('Faro y las semanas', async () => {
    await foto(p, 'vacia');
    caso('Torre vacía: ofrece Faro en 6, 7, 8 y 12', await p.getByRole('button', { name: /Ver Faro en la semana/ }).count() === 4);
    for (const n of [6, 7, 8, 12]) { await faro(p, n); caso(`10 · Faro abre en la semana ${n}`, await semana(p) === String(n), await semana(p)); }
    await ir(p, 'riesgos'); await clic(p, 'Ver Faro en la semana 7'); await ir(p, 'riesgos'); await p.reload(); await p.waitForTimeout(200);
    caso('Al recargar conserva la semana y la vista', await semana(p) === '7' && /riesgos/.test(p.url()), await semana(p));
  });
  // Las cuatro respuestas del patrocinador y el ancho de teléfono
  await paso('Vista del patrocinador', async () => {
    for (const n of [7, 8, 11, 12]) {
      await p.evaluate(n => ponSemana(n), n); await ir(p, 'patrocinador');
      const m = await p.evaluate(() => { scrollTo(0, 0); const xs = [...document.querySelectorAll('.respuestas>div')]; return { n: xs.length, abajo: Math.max(...xs.map(e => e.getBoundingClientRect().bottom)), corta: xs.some(e => [e, ...e.querySelectorAll('*')].some(q => q.scrollHeight > q.clientHeight + 2 && getComputedStyle(q).overflow !== 'visible')) }; });
      caso(`Patrocinador, semana ${n}: cuatro respuestas completas en una laptop`, m.n === 4 && m.abajo <= 650 && !m.corta, m); await foto(p, 'patrocinador-' + n);
    }
    await p.evaluate(() => ponSemana(1)); await ir(p, 'patrocinador'); caso('2 · Faro semana 1: todo gris, estado gris', /Todavía no se puede saber/.test(await texto(p, 'h1')), await texto(p, 'h1'));
    await ir(p, 'indicadores'); caso('2 · Dice por qué está gris', /los límites cuentan desde la semana/i.test(await texto(p)) && /falta el dato|límites cuentan/i.test(await texto(p)));
  });
  // Inicio, letreros y ficha
  await paso('Inicio', async () => {
    await p.evaluate(() => ponSemana(7)); await ir(p, 'inicio'); await foto(p, 'inicio-7', true);
    const v = await p.evaluate(() => ({ r: respuestas().decidir, n: Motor.porDecidir(d, r), abiertas: r.cambios.length })), t = await texto(p);
    caso('8 · ¿Quién decide? junta peticiones y críticos', t.includes(v.r.titulo), v.r);
    for (const n of [2, 6, 7, 8, 11, 12]) {
      await p.evaluate(n => ponSemana(n), n); await ir(p, 'inicio'); const fondo = await p.evaluate(() => { scrollTo(0, 0); return Math.max(...[...document.querySelectorAll('.cuatro>*')].map(e => e.getBoundingClientRect().bottom)); }); caso(`R11 · Inicio, semana ${n}: las cuatro preguntas se ven sin bajar`, fondo <= 650, fondo); const x = await p.evaluate(() => ({ hay: r.riesgos.some(q => ['con_senales', 'materializado'].includes(q.estado)) || r.cambios.some(c => c.abierto || c.semana === w || c.semana_decision === w) }));
      caso(`«Nada nuevo» no sale si hay algo, semana ${n}`, !(x.hay && /Nada nuevo/.test(await texto(p))));
    }
    let contra = []; for (let n = 1; n <= 12; n++) { await p.evaluate(n => ponSemana(n), n); if (await p.evaluate(() => r.senales.some(x => x.semana === w) && /sin señales|Nada da señales/.test(respuestas().riesgos.titulo))) contra.push(n); }
    caso('«Sin señales» no sale la semana en que llegó una', !contra.length, contra);
    await p.evaluate(() => ponSemana(7)); await ir(p, 'riesgos');
    const l = await p.evaluate(() => ({ dice: document.querySelector('.titulo').innerText, es: peorDe(r.riesgos.map(colorRiesgo)) })); caso('El letrero lleva el peor color de la sección', l.dice.includes({ rojo: 'En rojo', ambar: 'En ámbar', verde: 'En verde' }[l.es]), l);
    await p.evaluate(() => ponSemana(8)); await ir(p, 'datos'); caso('La ficha dice el techo vigente tras el cambio', /Techo vigente/.test(await texto(p)) && /520,000/.test(await texto(p))); await foto(p, 'datos-8', true);
  });
  // 1 y 3 · indicador y dato
  await paso('Indicador y dato', async () => {
    await p.evaluate(() => ponSemana(8)); await ir(p, 'indicadores'); await foto(p, 'indicadores-8', true);
    await clic(p, 'Agregar indicador'); const f = await texto(p, '#cajon');
    const pide = ['Ámbar desde', 'Rojo desde', 'Si se pone rojo pedimos que', 'Los límites cuentan desde la semana', '(línea base)', '(meta)', 'De dónde sale el dato', 'Quién responde', 'Cada cuántas semanas', 'Es bueno que', 'Unidad'], faltan = pide.filter(x => !f.toLowerCase().includes(x.toLowerCase()));
    caso('1 · El indicador pide todos sus campos', !faltan.length, faltan);
    await llenar(p, { nombre: 'Prueba' }); await guardar(p); caso('1 · Sin decir si sube o baja no se guarda', /Falta este dato/.test(await texto(p, '#cajon'))); await foto(p, 'forma-indicador');
    await p.reload(); await p.waitForTimeout(200);
    const antes = (await datos(p)).mediciones['8-I1']; await p.evaluate(() => registrar('mediciones', { indicador: 'I1' }));
    caso('3 · Se ve la semana antes de guardar', /semana 8/.test(await texto(p, '#cajon')));
    await llenar(p, { semana: 9, valor: '2 de 5' }); caso('3 · «2 de 5» propone 40% y espera', /40%/.test(await texto(p, '#cajon'))); await foto(p, 'forma-dato');
    await guardar(p); caso('3 · Sin confirmar no se guarda', await p.locator('#cajon form').count() === 1);
    await clic(p, 'Usar 40%', '#cajon'); await guardar(p); if (await p.locator('#cajon form').count()) await guardar(p);
    let D = await datos(p); caso('3 · Otra semana agrega sin mover la anterior', D.mediciones['9-I1'].valor === 40 && D.mediciones['8-I1'].valor === antes.valor && D.mediciones['9-I1'].escrito === '2 de 5', D.mediciones['9-I1']);
    await p.evaluate(() => editarDato('9-I1')); await clic(p, 'Borrar', '#cajon'); await clic(p, 'Sí, borrar', '#cajon'); D = await datos(p); caso('3 · Borrar existe', !D.mediciones['9-I1']);
  });
  // 4 y 9 · mensajes
  await paso('Mensajes', async () => {
    await faro(p, 7); await ir(p, 'mensajes');
    await p.fill('#m-fuente', 'Correo del despacho'); await p.fill('#m-texto', 'Escríbeme a lola@correo.com o al 55 1234 5678. El paciente tiene diabetes.');
    const a = await texto(p, '#m-aviso'); caso('9 · Avisa de correo, teléfono y salud', /correo/.test(a) && /teléfono/.test(a) && /salud/.test(a), a); await foto(p, 'mensajes-aviso', true);
    const ins = await p.evaluate(() => { S.texto = 'Hola'; return Motor.instruccionIA(d, 'Hola', 'Correo', w); }).catch(e => String(e));
    caso('9 · La instrucción copiada dice la semana', /SEMANA QUE SE ESTÁ REGISTRANDO: 7/.test(ins), JSON.stringify(ins).slice(0, 200));
    const sen = await p.evaluate(() => Motor.lista(d.riesgos).map(q => q.senal_temprana).filter(Boolean)); caso('9 · Lleva la señal temprana de cada riesgo', sen.length && sen.every(s => ins.includes(s)) && /PETICIONES ABIERTAS/.test(ins), sen);
    await p.evaluate(async () => { for (const [id, valor] of [['X1', 61], ['X2', 62]]) await Almacen.guardar('propuestas', id, { id, tipo: 'medicion', datos: { indicador: 'I1', valor }, cita: `llegaron ${valor} de cada cien`, fuente: 'Correo', semana: 7, estado: 'pendiente', creada: new Date().toISOString() }, {}); });
    await p.waitForTimeout(200); await p.evaluate(() => { S.nombre = 'Ana'; pintar(); });
    caso('9 · Cada propuesta muestra su cita y su semana', await p.locator('#sem-X1').inputValue() === '7' && /llegaron 61 de cada cien/.test(await texto(p)));
    await p.fill('#sem-X1', '9'); await p.locator('#sem-X1').press('Tab'); await p.waitForTimeout(200); caso('9 · La semana de la propuesta se puede cambiar', (await datos(p)).propuestas.X1.semana === 9); await foto(p, 'mensajes', true);
    const tarj = t => p.locator('#vista').locator('.tarjeta,article,li').filter({ hasText: t }).filter({ has: p.getByRole('button', { name: /^Rechazar/ }) }).last();
    await tarj('62 de cada').getByRole('button', { name: /^Rechazar/ }).click(); await p.waitForTimeout(150); await guardar(p); caso('4 · Rechazar pide el motivo', await p.locator('#cajon form').count() === 1 && (await datos(p)).propuestas.X2.estado === 'pendiente');
    await p.locator('#cajon textarea, #cajon input[type=text]').first().fill('El número es de otra oficina'); await guardar(p); caso('4 · Guarda el motivo', /otra oficina/.test((await datos(p)).propuestas.X2.por_que));
    await foto(p, 'mensajes-deshacer', true); await clic(p, 'Deshacer la última decisión'); caso('4 · Deshacer regresa la rechazada', (await datos(p)).propuestas.X2.estado === 'pendiente');
    const previo = (await datos(p)).mediciones['9-I1']?.valor; await tarj('61 de cada').or(p.locator('#vista .tarjeta,#vista article,#vista li').filter({ has: p.locator('#sem-X1') })).filter({ has: p.locator('#sem-X1') }).last().getByRole('button', { name: /^Aprobar/ }).click(); await p.waitForTimeout(300); if (await p.locator('#cajon form').count()) await guardar(p);
    caso('9 · Entra en la semana elegida', (await datos(p)).mediciones['9-I1']?.valor === 61, (await datos(p)).mediciones['9-I1']);
    await clic(p, 'Deshacer la última decisión'); const D = await datos(p); caso('4 · Deshacer regresa la aprobada y el dato', D.propuestas.X1.estado === 'pendiente' && D.mediciones['9-I1']?.valor === previo, [D.propuestas.X1.estado, D.mediciones['9-I1'], previo]);
  });
  // 5, 6 y 7 · cambio, petición y decisión
  await paso('Cambio, petición y decisión', async () => {
    await faro(p, 8); await p.evaluate(() => { S.nombre = 'Ana'; }); await ir(p, 'cambios'); await clic(p, 'Registrar solicitud'); caso('5 · Una solicitud nueva no trae quién decide', !(await p.locator('#c-decide').count()) || await p.locator('#c-decide').inputValue() === '');
    await llenar(p, { solicitud: 'Agregar una sede' }); await p.locator('#cajon').getByLabel('Quién lo pide').fill('Operación'); await guardar(p);
    const falla = await p.locator('#cajon form').count() ? await texto(p, '#cajon') : ''; const id = await p.evaluate(() => Motor.lista(d.cambios).find(c => c.solicitud === 'Agregar una sede')?.id); caso('Se registra el cambio', !!id, falla.slice(0, 300));
    await foto(p, 'cambios-8', true);
    await clic(p, 'Pedir una decisión de Agregar una sede'); caso('6 · Del cambio sale una petición en pregunta', /^¿.*\?$/.test(await p.locator('#c-pido').inputValue()));
    await p.locator('#c-pido').fill('Agregar una sede'); if (await p.locator('#c-recomendacion').count()) await p.locator('#c-recomendacion').fill('Aprobarlo'); await guardar(p);
    caso('6 · Sin pregunta no se guarda', await p.locator('#cajon form').count() === 1, await texto(p, '#cajon')); await p.locator('#c-pido').fill('¿Agregamos una sede?'); await foto(p, 'forma-peticion'); await guardar(p);
    await ir(p, 'decidir'); let t = await texto(p); caso('6 · Las opciones llevan letra', /A[.\s]+Aprobarlo/.test(t) && /B[.\s]+No aprobarlo/.test(t) && /Contesta con una letra/.test(t), t.slice(0, 500));
    caso('6 · Dice con qué dato y semana se escribió', /Escrita con este dato: .*semana 8/.test(t)); await foto(p, 'decidir-8', true);
    await p.evaluate(async () => { const q = Motor.lista(d.peticiones).find(q => q.estado === 'abierta'); await Almacen.guardar('peticiones', q.id, { ...q, dato: { ...q.dato, valor: q.dato.valor + 5 } }, { quien: 'Ana', accion: 'Prueba' }); }); await p.waitForTimeout(150);
    caso('6 · Avisa «El número cambió»', /El número cambió/.test(await texto(p)));
    await clic(p, /^Respondieron A/); t = await texto(p, '#cajon'); const ap = p.locator('#cajon .pie .fuerte');
    caso('5 · Aprobar está apagado y dice qué falta', await ap.isDisabled() && /impacto en alcance.*cabe en el margen del equipo.*quién lo decidió/s.test(t), t.slice(-300)); caso('5 · «Quién lo decidió» viene vacío', await p.locator('#c-decide').inputValue() === ''); await foto(p, 'forma-resolver');
    await llenar(p, { ...IMPACTOS, impacto_alcance: 'Por confirmar' }); await llenar(p, { cabe: 'si', decide: 'Lucía', por_que: 'Conviene', indicador: 'I1', revisar: 10 });
    caso('R6 · «Por confirmar» cuenta como vacío y dice cuál falta', await ap.isDisabled() && /falta: impacto en alcance\./.test(await p.locator('#falta').innerText()), await p.locator('#falta').innerText());
    await llenar(p, { impacto_alcance: 'No cambia' }); caso('R6 · «No cambia» sí vale', await ap.isEnabled(), await p.locator('#falta').innerText()); caso('R7 · Si cabe, no pide cómo queda el acta', !(await p.locator('#c-acta').isVisible()));
    const antesV = (await datos(p)).ficha.version, antesN = ((await datos(p)).ficha.versiones || []).length; await guardar(p); let C = await datos(p); caso('R7 · Si cabe, queda la decisión y el acta no cambia de versión', C.cambios[id].estado === 'aprobado' && C.cambios[id].cabe === 'si' && Object.values(C.decisiones).some(x => (x.refs || []).includes(id)) && C.ficha.version === antesV && (C.ficha.versiones || []).length === antesN, [C.cambios[id], C.ficha.version, antesV]);
    await ir(p, 'decidir'); await clic(p, 'Deshacer la última decisión'); await clic(p, /^Respondieron A/);
    await llenar(p, IMPACTOS); caso('5 · Con los impactos todavía falta el margen, quién y el acta', await ap.isDisabled());
    await llenar(p, { cabe: 'no' }); await llenar(p, { decide: 'Lucía', por_que: 'Conviene', acta: 'Una sede más', indicador: 'I1', revisar: 10 }); caso('5 · Completo, Aprobar se enciende', await ap.isEnabled(), await p.locator('#falta').innerText()); await guardar(p); if (await p.locator('#cajon form').count()) console.log(await texto(p, '#cajon'));
    let D = await datos(p), q = Object.values(D.peticiones).find(q => (q.refs || []).includes(id)); caso('6 · Una respuesta cierra petición y cambio', D.cambios[id].estado === 'aprobado' && q.estado === 'decidida' && q.respuesta === 'A' && D.cambios[id].acta === 'Una sede más', [D.cambios[id].estado, q]);
    await foto(p, 'decidir-despues', true);
    await p.evaluate(() => ponSemana(10)); await ir(p, 'inicio'); t = await texto(p); caso('7 · Al llegar la semana, Inicio pregunta «¿Sirvió?»', /¿Sirvió\?/.test(t) && /Agregar una sede/.test(t)); await foto(p, 'inicio-sirvio', true);
    await p.evaluate(() => ponSemana(8)); await ir(p, 'decidir'); await clic(p, 'Deshacer la última decisión'); D = await datos(p); q = D.peticiones[q.id];
    caso('4 · Deshacer regresa cambio, decisión, acta y petición juntos', D.cambios[id].estado === 'solicitado' && q.estado === 'abierta' && !Object.values(D.decisiones).some(x => (x.refs || []).includes(id)) && !(D.ficha.versiones || []).some(v => v.cambio === id), [D.cambios[id].estado, q.estado]);
    await p.evaluate(() => editar('decisiones', null, { valores: { semana: w } })); await llenar(p, { decision: 'Llamar', decide: 'Ana', por_que: 'x' }); await guardar(p); t = await texto(p, '#cajon'); caso('7 · La decisión pide indicador y semana de revisión', await p.locator('#cajon form').count() === 1 && (t.match(/Falta este dato/g) || []).length >= 2, t.slice(0, 300));
    await p.reload(); await p.waitForTimeout(200);
    await p.evaluate(() => { S.nombre = 'Ana'; }); await p.evaluate(async () => { await Almacen.crear('decisiones', { semana: 6, decision: 'Llamar a mano', decide: 'Ana', indicador: 'I1', revisar: 8, refs: [] }, { quien: 'Ana', accion: 'Agregó la decisión' }); }); await ir(p, 'inicio');
    const b = p.locator('.sirvio-pide').filter({ hasText: 'Llamar a mano' }).getByRole('button', { name: /^Sí/ }).last(); await b.click(); await p.waitForTimeout(150); await guardar(p); D = await datos(p); caso('7 · «¿Sirvió?» se contesta', Object.values(D.decisiones).some(x => x.decision === 'Llamar a mano' && x.sirvio === 'si'));
  });
  await paso('Límite movido', async () => {
    await faro(p, 8); await p.evaluate(() => { S.nombre = 'Ana'; }); const antes = (await datos(p)).indicadores.I1; await p.evaluate(() => editar('indicadores', 'I1')); await llenar(p, { rojo: 20 }); await guardar(p); await ir(p, 'inicio');
    const t = await texto(p); caso('R8 · Mover un límite se ve en Inicio y dice que no hay decisión', t.includes(`Se movió un límite: rojo de ${antes.rojo} a 20. Sin decisión registrada.`), t.slice(0, 900));
  });
  await paso('Cuentas de la torre', async () => { const x = await p.evaluate(() => Motor.autoprueba(EJEMPLO.datos).filter(x => !x.bien)); caso('Datos → Comprobar: todas las cuentas salen', !x.length, x); });
  // 10 · respaldo
  await paso('Respaldo', async () => {
    const D = await datos(p); D.ficha = { ...D.ficha, ejemplo: false, proyecto: 'Clínica Ñandú, fase 2' }; await poner(p, D); await p.waitForTimeout(150); await ir(p, 'datos');
    caso('10 · Faro está siempre', await p.getByRole('button', { name: /Ver Faro en la semana/ }).count() === 4); await clic(p, 'Ver Faro en la semana 7');
    caso('10 · Primero ofrece el respaldo', /respaldo/i.test(await texto(p, '#cajon')) && !(await datos(p)).ficha.ejemplo); await foto(p, 'faro-respaldo');
    const [x] = await Promise.all([p.waitForEvent('download'), p.locator('#cajon').getByRole('button', { name: 'Descargar respaldo' }).click()]); caso('10 · Nombre del respaldo', /^respaldo-clinica-nandu-fase-2-\d{4}-\d\d-\d\d\.json$/.test(x.suggestedFilename()), x.suggestedFilename());
    const b = JSON.parse(fs.readFileSync(await x.path(), 'utf8')); caso('10 · El respaldo es torre-1', b.formato === 'torre-1'); caso('R9 · El respaldo guarda la semana en pantalla', b.semana === await p.evaluate(() => w), b.semana);
  });
  // Datos viejos: sin ningún campo nuevo
  await paso('Datos viejos', async () => {
    const viejo = await p.evaluate(() => { const D = JSON.parse(JSON.stringify(EJEMPLO.datos)); for (const x of Object.values(D.decisiones)) { delete x.indicador; delete x.revisar; } for (const x of Object.values(D.cambios)) delete x.acta; for (const x of Object.values(D.peticiones)) { delete x.dato; delete x.respuesta; } for (const x of Object.values(D.indicadores)) delete x.si_rojo; return D; });
    await poner(p, viejo); for (const n of [1, 7, 8, 12]) { await p.evaluate(n => ponSemana(n), n); for (const v of ['inicio', 'indicadores', 'riesgos', 'cambios', 'decidir', 'mensajes', 'datos', 'patrocinador']) { await ir(p, v); if ((await texto(p)).length < 60) caso(`Datos viejos: ${v} semana ${n}`, false); if (/undefined|\bnull\b|NaN|\[object/.test(await texto(p, 'body'))) caso(`Datos viejos sin huecos raros: ${v} semana ${n}`, false); } }
    const h = await p.evaluate(() => Motor.lista(d.historial).length >= 0 && r.decisiones.length); caso('Datos torre-1 sin campos nuevos abren en todas las vistas', h > 0);
  });
  // Teléfono
  await paso('Teléfono', async () => {
    const t = await abrir(390, 844); await faro(t, 7);
    for (const v of ['inicio', 'indicadores', 'riesgos', 'cambios', 'decidir', 'mensajes', 'datos', 'patrocinador']) { await ir(t, v); const s = await t.evaluate(() => document.documentElement.scrollWidth); caso(`Teléfono: ${v} no se sale de lado`, s <= 391, s); const m = await t.evaluate(() => { const a = document.querySelector('#menu [aria-current]')?.getBoundingClientRect(); return !a || !a.width || (a.left >= 0 && a.right <= 391); }); caso(`Teléfono: ${v} se ve marcada en el menú`, m); await foto(t, 'tel-' + v, true); }
  });
  caso('Sin errores en la página', !errores.length, errores); await nav.close();
  console.log(`${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
})();
