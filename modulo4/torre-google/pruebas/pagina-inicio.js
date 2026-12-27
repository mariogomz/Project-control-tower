// Lo que Inicio y ¿Vamos bien? dicen con un proyecto propio: la condición de corte, los datos que faltan y las ventanas.
module.exports = async ({ que, g, f, base, op, equipo }) => {
  const c = f.locator('#cajon'), main = f.locator('main'), texto = async (l = main) => (await l.innerText()).replace(/\s+/g, ' ');
  const espera = async (r, l = main, ms = 9000) => { const fin = Date.now() + ms; let t = ''; while (Date.now() < fin) { t = await texto(l).catch(() => ''); if (r.test(t)) return true; await new Promise(x => setTimeout(x, 120)); } console.log('   se veía:', t.slice(0, 600)); return false; };
  const ve = v => f.locator('nav a', { hasText: v }).first().click(), boton = (n, l = main) => l.getByRole('button', { name: n }).first();
  const k = new URL(equipo).searchParams.get('k'), ini = new Date((await op('estado')).ahora - 37 * 864e5).toISOString().slice(0, 10);
  const datos = {
    ficha: { proyecto: 'Piloto Norte', inicio: ini, semanas: 10, presupuesto: 100000, decide: 'Dirección', sponsor: 'Dirección', condiciones_corte: [{ indicador: 'I1', si: '<', valor: 50, semana: 4, texto: 'Si en la semana 4 el uso va abajo de 50%' }], versiones: [{ version: 2, semana: 3, cambio: 'C1', hito: 'H1', nueva_semana: 12 }] },
    indicadores: { I1: { id: 'I1', nombre: 'Uso de la app', unidad: '%', sentido: 'sube', meta: 90, ambar: 80, rojo: 60, linea_base: 20, dueno: 'Ana' } },
    mediciones: Object.fromEntries([85, 85, 55, 45].map((valor, i) => [`${i + 1}-I1`, { id: `${i + 1}-I1`, semana: i + 1, indicador: 'I1', valor }])),
    hitos: { H1: { id: 'H1', hito: 'Salida', semana_plan: 9, peso: 50 }, H2: { id: 'H2', hito: 'Manual', semana_plan: null, peso: 50 } }, avance: { '4-H1': { id: '4-H1', semana: 4, hito: 'H1', avance: 40, estado: 'en_curso' } },
    gasto: { 4: { id: '4', semana: 4, planeado: 30000, gastado: 36000 }, 9: { id: '9', semana: 9, planeado: 90000, gastado: null } }, riesgos: {}, supuestos: { S1: { id: 'S1', supuesto: 'Hay presupuesto aprobado', estado: 'roto', historia: [{ semana: 4, estado: 'roto' }] } },
    cambios: { C1: { id: 'C1', semana: 2, solicitud: 'Agregar sucursales', estado: 'aprobado', semana_decision: 3 } }, decisiones: { D1: { id: 'D1', semana: 3, decision: 'Aprobar sucursales', refs: ['C1'], indicador: 'I1', revisar: 6 } }, peticiones: {}, senales: {}, permisos: {} };
  await fetch(`${base}/correr`, { method: 'POST', body: JSON.stringify({ fn: 'api', args: [JSON.stringify({ k, que: 'reemplazar', quien: 'Ana', accion: 'cargó su proyecto', datos })] }) });
  await g.goto(equipo); que('Inicio abre con lo que el acta obliga a decidir', await espera(/Piloto Norte Fuera de tolerancia .*El acta obliga a decidir.*¿Vamos bien\?/)); let t = await texto();
  que('una decisión anterior sobre otra cosa no calla la condición de corte', /Uso de la app: 45%\. El acta dice/.test(t) && !!(await boton('Pedir una decisión', f.locator('.obliga')).count()), t);
  que('dice qué semana es y qué falta, aunque haya gasto planeado más adelante', /Hoy es la semana 6: faltan 3 datos/.test(t) && /Semana 6 de 12/.test(t), t); que('un supuesto falso no se lee como verdad', /Resultó falso: Hay presupuesto aprobado/.test(t), t);
  let raro = []; for (const v of ['¿Vamos bien?', '¿Qué viene?', '¿Qué cambia?', '¿Quién decide?', 'Mensajes', 'Datos', 'Conexiones']) { await ve(v); await g.waitForTimeout(250); const x = await texto(); if (/undefined|NaN|\[object/.test(x)) raro.push(v + ': ' + x.match(/.{30}(undefined|NaN|\[object)/)?.[0]); } que('sin «undefined» en ninguna vista', !raro.length, raro);
  await ve('¿Vamos bien?'); que('explica de dónde sale lo que rinde cada $1', await espera(/20% de \$100,000 = \$20,000\. Entre \$36,000 gastados da \$0\.56/));
  for (const b of ['Registrar dato', 'Registrar gasto', 'Registrar avance']) { await boton(b).click(); que(`la ventana se llama «${b}»`, await espera(new RegExp('^' + b, 'i'), c, 3000), await texto(c)); if (b !== 'Registrar avance') { await c.getByRole('button', { name: /Cancelar|Cerrar/ }).first().click(); await g.waitForTimeout(200); } }
  const yo = c.getByLabel(/^Tu nombre/); if (await yo.count()) await yo.fill('Ana'); await c.getByLabel(/^Entrega/).selectOption({ label: 'Salida' });
  await c.getByLabel(/^Cómo está/).selectOption({ label: 'No ha empezado' }); await c.getByLabel(/^Avance de 0 a 100/).fill('100'); await boton(/^Guardar/, c).click(); que('«No ha empezado» con 100% no entra', await espera(/no van juntos/, c, 3000));
  await g.goto('about:blank'); await g.goto(equipo); await espera(/El acta obliga a decidir/); await boton('Pedir una decisión', f.locator('.obliga')).click(); que('desde ahí se pide la decisión', await espera(/Uso de la app/, c, 4000) || !!(await c.locator('textarea').count()), await texto(c));
};
