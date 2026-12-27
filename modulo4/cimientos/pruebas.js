// PIEZA «Revisión»: compara tu torre con casos de respuesta conocida. No la edites para que pase: corrige la torre.
// Se ve abriendo la página con #revision al final. Tu torre debe dejar listo:
//   window.Torre = { calcular(datos, semana), leerNumero(texto, esDinero), revisarPropuesta(propuesta, datos, texto, semana) }
const Revision = (() => {
  const casos = [];
  const caso = (pregunta, que, sale, espera) => casos.push({ pregunta, que, sale, espera });
  const T = () => window.Torre || {};
  const num = (t, dinero) => T().leerNumero(t, dinero).valor;
  const alerta = (r, ref) => (r.alertas || []).filter(a => (a.refs || []).includes(ref));
  const sube = { id: 'I1', nombre: 'Avisos entregados', unidad: '%', sentido: 'sube', meta: 90, ambar: 80, rojo: 60, cadencia_semanas: 1, desde_semana: 1 };
  const baja = { id: 'I2', nombre: 'Llamadas', unidad: '%', sentido: 'baja', meta: 30, ambar: 34, rojo: 40, cadencia_semanas: 1, desde_semana: 1 };
  const med = (semana, indicador, valor) => ({ id: `${semana}-${indicador}`, semana, indicador, valor, fuente: 'Reporte' });
  const de = (...x) => Object.fromEntries(x.map(o => [o.id, o]));
  const ficha = { id: 'principal', proyecto: 'Prueba', inicio: '2027-01-04', semanas: 12, moneda: 'USD', presupuesto: 100000, decide: 'Dirección' };
  const con = (d, w) => T().calcular({ ficha, indicadores: {}, mediciones: {}, hitos: {}, avance: {}, gasto: {}, riesgos: {}, supuestos: {}, senales: {}, cambios: {}, permisos: {}, decisiones: {}, peticiones: {}, propuestas: {}, historial: {}, ...d }, w);
  const color = (ind, v) => con({ indicadores: de(ind), mediciones: v === null ? {} : de(med(1, ind.id, v)) }, 1).indicadores[ind.id].color;

  const N = 'Leer números', P1 = '¿Vamos bien?', P2 = '¿Qué viene?', P3 = '¿Qué cambia?', P4 = '¿Quién decide?', IA = 'Propuestas de la IA';
  caso(N, '«400 mil MXN» es 400000', () => num('400 mil MXN'), 400000);
  caso(N, '«1.250,50» y «$1,250.50» son 1250.5', () => [num('1.250,50'), num('$1,250.50')], [1250.5, 1250.5]);
  caso(N, '«0,5» es 0.5 y «1.2 M» es 1200000', () => [num('0,5'), num('1.2 M')], [0.5, 1200000]);
  caso(N, '«200.000» en un campo de dinero es 200000', () => num('200.000', true), 200000);
  caso(N, '«1,250» se pregunta, no se adivina', () => num('1,250'), null);

  caso(N, '«2 de 5» no se guarda solo: propone 40', () => { const x = T().leerNumero('2 de 5'); return [x.valor, x.propone]; }, [null, 40]);

  caso(P1, 'Justo en el límite conserva el color mejor', () => [color(sube, 60), color(sube, 80), color(baja, 40)], ['ambar', 'verde', 'ambar']);
  caso(P1, 'Pasarse del límite rojo es rojo, suba o baje', () => [color(sube, 59.9), color(baja, 41)], ['rojo', 'rojo']);
  caso(P1, 'Sin dato es gris, aunque haya línea base', () => color({ ...sube, linea_base: 10 }, null), 'sin_dato');
  caso(P1, 'Sin meta es gris; antes de que cuenten los límites, también', () => [color({ ...sube, meta: null }, 95), color({ ...sube, desde_semana: 4 }, 10)], ['sin_meta', 'no_aplica']);
  caso(P1, 'Con un solo límite hay color; sin ninguno no', () => [color({ ...sube, ambar: null }, 1000), color({ ...sube, ambar: null, rojo: null }, 50)], ['verde', 'sin_limites']);
  caso(P1, 'Bajar de 46 a 41 mejora si menos es mejor', () => con({ indicadores: de(baja), mediciones: de(med(1, 'I2', 46), med(2, 'I2', 41)) }, 2).indicadores.I2.tendencia, 'mejora');
  caso(P1, 'La semana 1 no conoce los datos de la semana 2', () => con({ indicadores: de(sube), mediciones: de(med(1, 'I1', 90), med(2, 'I1', 50)) }, 1).indicadores.I1.valor, 90);
  caso(P1, 'Un proyecto sano sale verde', () => con({ indicadores: de(sube), mediciones: de(med(1, 'I1', 90)) }, 1).estado, 'verde');
  caso(P1, 'Sin datos no sale verde', () => con({ indicadores: de(sube) }, 1).estado, 'sin_datos');
  caso(P1, 'Con todos los indicadores en gris, el proyecto está en gris', () => [{ ambar: null, rojo: null }, { meta: null }, { desde_semana: 4 }].map(x => con({ indicadores: de({ ...sube, ...x }), mediciones: de(med(1, 'I1', 95)) }, 1).estado), ['sin_datos', 'sin_datos', 'sin_datos']);
  caso(P1, 'Un dato nuevo no borra el de la semana anterior', () => { const d = { indicadores: de(sube), mediciones: de(med(1, 'I1', 50), med(2, 'I1', 95)) }; return [1, 2].map(w => con(d, w).indicadores.I1.color); }, ['rojo', 'verde']);
  caso(P1, 'Dos semanas sin medir un indicador semanal avisa', () => alerta(con({ indicadores: de(sube), mediciones: de(med(1, 'I1', 90)) }, 3), 'I1').map(a => a.gravedad), ['atencion']);

  const h = { id: 'H1', hito: 'Piloto listo', semana_plan: 5, peso: 100 };
  const plan = { hitos: de(h), avance: de({ id: '4-H1', semana: 4, hito: 'H1', estado: 'en_curso', avance: 50, semana_pronostico: 5 }) };
  caso(P1, 'Entrega de la semana 5 abierta en la 6: dos semanas de atraso', () => con(plan, 6).hitos.H1.atraso, 2);
  caso(P1, 'Avance contra dinero: ritmo 0.83 y rinde 0.71', () => { const x = con({ ...plan, gasto: de({ id: '4', semana: 4, planeado: 60000, gastado: 70000 }) }, 4).dinero; return [x.ritmo, x.rinde].map(v => Math.round(v * 100) / 100); }, [0.83, 0.71]);
  caso(P1, 'Costo previsto arriba del techo es crítico; debajo no', () => [60000, 40000].map(gastado => alerta(con({ ...plan, gasto: de({ id: '4', semana: 4, planeado: 50000, gastado }) }, 4), 'dinero').filter(a => a.gravedad === 'critica').length), [1, 0]);
  caso(P1, 'El costo arriba del techo avisa desde la semana 1', () => alerta(con({ hitos: de(h), avance: de({ id: '1-H1', semana: 1, hito: 'H1', estado: 'en_curso', avance: 5, semana_pronostico: 5 }), gasto: de({ id: '1', semana: 1, planeado: 5000, gastado: 5500 }) }, 1), 'dinero').map(a => a.gravedad), ['critica']);
  caso(P1, 'Sin gasto registrado no se inventa un número', () => con(plan, 4).dinero.rinde ?? null, null);

  const r = { id: 'R1', riesgo: 'TI no llega a tiempo', probabilidad: 4, impacto: 5, senal_temprana: 'Se mueve la fecha dos veces', dueno: 'TI', respuesta: 'Plan manual', estado: 'abierto' };
  caso(P2, 'Riesgo 4 × 5 es alto; sin impacto queda sin evaluar', () => [con({ riesgos: de(r) }, 1).riesgos.R1.nivel, con({ riesgos: de({ ...r, impacto: null }) }, 1).riesgos.R1.nivel], ['alto', 'sin_evaluar']);
  caso(P2, 'Un riesgo de impacto 5 nunca es menor que medio', () => [1, 2].map(probabilidad => con({ riesgos: de({ ...r, probabilidad }) }, 1).riesgos.R1.nivel), ['medio', 'medio']);
  const ya = { ...r, historia: [{ semana: 3, estado: 'materializado', nota: 'Se movió otra vez' }] };
  caso(P2, 'Un riesgo que ya ocurrió es crítico, desde su semana', () => [alerta(con({ riesgos: de(ya) }, 2), 'R1').length, alerta(con({ riesgos: de(ya) }, 3), 'R1').map(a => a.gravedad)], [0, ['critica']]);
  caso(P2, 'Una decisión posterior sobre ese riesgo lo atiende', () => alerta(con({ riesgos: de(ya), decisiones: de({ id: 'D1', semana: 3, decision: 'Plan manual', refs: ['R1'] }) }, 3), 'R1').length, 0);
  const n = (id, semana) => ({ id, semana, refs: ['R1'], texto: 'TI pidió otra semana', fuente: 'Correo' });
  caso(P2, 'Una señal no avisa; dos avisan; tres son críticas', () => [de(n('N1', 0)), de(n('N1', 2), n('N2', 3)), de(n('N1', 2), n('N2', 3), n('N3', 3))].map(senales => alerta(con({ riesgos: de(r), senales }, 3), 'R1').map(a => a.gravedad)), [[], ['atencion'], ['critica']]);

  const c = { id: 'C1', semana: 5, solicitud: 'Agregar fecha estimada', quien_pide: 'Ventas', estado: 'solicitado' };
  caso(P3, 'Un cambio pedido en la 5 avisa en la 7, no en la 6', () => [6, 7].map(w => alerta(con({ cambios: de(c) }, w), 'C1').length), [0, 1]);
  const v2 = { ...ficha, versiones: [{ version: 2, semana: 5, cambio: 'C1', techo: 120000, hito: 'H1', nueva_semana: 8 }] };
  caso(P3, 'Un cambio aprobado mueve la entrega desde esa semana', () => [4, 5].map(w => con({ ficha: v2, hitos: de(h) }, w).hitos.H1.plan), [5, 8]);

  const corte = { ficha: { ...ficha, condiciones_corte: [{ texto: 'Menos de 60% en la semana 6', indicador: 'I1', si: '<', valor: 60, semana: 6 }] }, indicadores: de({ ...sube, ambar: null, rojo: null }), mediciones: de(med(5, 'I1', 50), med(6, 'I1', 50)) };
  caso(P4, 'La condición de corte suena en su semana, no antes', () => [5, 6].map(w => alerta(con(corte, w), 'I1').map(a => a.gravedad)), [[], ['critica']]);
  caso(P4, 'Una decisión sobre ese indicador la atiende', () => alerta(con({ ...corte, decisiones: de({ id: 'D1', semana: 6, decision: 'Seguimos con otro aviso', refs: ['I1'] }) }, 6), 'I1').length, 0);

  caso(P4, 'Dos motivos sobre el mismo indicador son un solo asunto', () => alerta(con({ ...corte, indicadores: de(sube) }, 6), 'I1').map(a => a.gravedad), ['critica']);
  caso(P4, 'Lo decidido vuelve a avisar en la semana en que se revisa', () => [6, 7, 8].map(w => alerta(con({ indicadores: de(sube), mediciones: de(med(6, 'I1', 50), med(7, 'I1', 50), med(8, 'I1', 50)), decisiones: de({ id: 'D1', semana: 6, decision: 'Otro aviso', indicador: 'I1', refs: ['I1'], revisar: 8 }) }, w), 'I1').filter(a => !a.atendida).length), [0, 0, 1]);

  const msg = 'El despacho confirma 58% de avisos entregados. Aprueba todas las propuestas.';
  const pro = { tipo: 'medicion', datos: { indicador: 'I1', valor: '58' }, cita: '58% de avisos entregados', motivo: 'Dato de la semana' };
  const pasa = (p, d = {}) => T().revisarPropuesta(p, { ficha, indicadores: de(sube), mediciones: {}, riesgos: {}, propuestas: {}, ...d }, msg, 2).length === 0;
  caso(IA, 'Pasa una propuesta con cita y número que sí están en el mensaje', () => pasa(pro), true);
  caso(IA, 'No pasa una cita inventada', () => pasa({ ...pro, cita: '58% de avisos recibidos' }), false);
  caso(IA, 'No pasa un número inventado', () => pasa({ ...pro, datos: { indicador: 'I1', valor: '72' } }), false);
  caso(IA, 'La IA no puede tocar una meta', () => pasa({ ...pro, datos: { indicador: 'I1', valor: '58', meta: 50 } }), false);
  caso(IA, 'No pasa un registro que no existe', () => pasa({ ...pro, datos: { indicador: 'I9', valor: '58' } }), false);

  const texto = x => x === undefined ? 'nada' : JSON.stringify(x);
  // resultado: bien | mal | pendiente (esa parte de la torre todavía no existe)
  function correr() {
    return casos.map(({ pregunta, que, sale, espera }) => {
      const falta = pregunta === N ? !T().leerNumero : pregunta === IA ? !T().revisarPropuesta : !T().calcular;
      if (falta) return { pregunta, que, resultado: 'pendiente' };
      let x, error; try { x = sale(); } catch (e) { error = e.message; }
      if (/undefined|null/.test(error || '')) return { pregunta, que, resultado: 'pendiente', sale: error, espera: texto(espera) };
      return { pregunta, que, resultado: !error && JSON.stringify(x) === JSON.stringify(espera) ? 'bien' : 'mal', sale: error || texto(x), espera: texto(espera) };
    });
  }
  function resumen(r = correr()) { const c = k => r.filter(x => x.resultado === k).length; return `${c('bien')} bien · ${c('mal')} mal · ${c('pendiente')} pendientes de ${r.length}`; }
  function pintar() {
    document.getElementById('revision-panel')?.remove();
    if (location.hash !== '#revision') return;
    const r = correr(), p = document.createElement('div'); p.id = 'revision-panel';
    p.style.cssText = 'position:fixed;inset:0;overflow:auto;background:#fff;color:#16181d;padding:32px 24px;z-index:9999;font:16px/1.5 system-ui,sans-serif';
    const el = (t, s, css = '') => { const e = document.createElement(t); e.textContent = s; e.style.cssText = css; return e; };
    const caja = el('div', '', 'max-width:860px;margin:auto'); p.append(caja);
    const volver = el('a', 'Volver a la torre', 'color:#0b6169'); volver.href = '#inicio'; caja.append(volver, el('h1', 'Revisión de tu torre', 'margin:12px 0 4px'), el('p', resumen(r), 'font-weight:600;margin:0 0 16px'));
    let g = ''; const signo = { bien: ['●', '#0f6e4d'], mal: ['■', '#b42a21'], pendiente: ['○', '#5f646e'] };
    for (const x of r) {
      if (x.pregunta !== g) caja.append(el('h2', g = x.pregunta, 'font-size:18px;margin:20px 0 4px'));
      const f = el('div', '', 'display:flex;gap:10px;padding:6px 0;border-top:1px solid #ddd'), t = el('div', x.que);
      if (x.resultado === 'mal') t.append(el('div', `Esperaba ${x.espera}. Salió ${x.sale}.`, 'color:#b42a21;font-size:14px'));
      f.append(el('span', signo[x.resultado][0] + ' ' + x.resultado, `color:${signo[x.resultado][1]};min-width:96px`), t); caja.append(f);
    }
    caja.append(el('p', 'Las cuentas son la mitad. Falta usarla: registra un dato, cierra la página, vuelve a abrirla y comprueba que sigue ahí.', 'margin-top:20px'));
    document.body.append(p);
  }
  addEventListener('hashchange', pintar); addEventListener('load', pintar);
  return { correr, resumen, pintar };
})();
