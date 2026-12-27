// Prueba el núcleo solo, sin Google: node pruebas/nucleo.js
const fs = require('fs'), path = require('path'), lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { M, N } = new Function(lee('../torre/partes/motor.js') + lee('partes/nucleo.js') + ';return {M:Motor,N:Nucleo}')();
const faro = JSON.parse(lee('../torre/ejemplo-faro.json')).datos, copia = x => JSON.parse(JSON.stringify(x));
let bien = 0, mal = 0;
const es = (que, sale, espera = true) => { const a = JSON.stringify(sale), b = JSON.stringify(espera); if (a === b) bien++; else { mal++; console.log('FALLA', que, '\n   sale  ', a?.slice(0, 400), '\n   espera', b?.slice(0, 400)); } };
const si = (que, v, nota) => { if (v) bien++; else { mal++; console.log('FALLA', que, nota ? '\n   ' + String(nota).slice(0, 600) : ''); } };
const con = (que, f) => { try { f(); } catch (e) { mal++; console.log('FALLA', que, e.stack.split('\n').slice(0, 3).join(' | ')); } };

// Lo que un archivo usa de otro tiene que existir: un nombre sin exportar no se nota hasta que ese camino corre en Google
con('nombres que se usan entre archivos', () => {
  const partes = ['ciclo.js', 'hoja.js', 'puerta.js', 'conexiones.js', 'inicio.js', 'almacen-google.js', 'Fuentes.gs', 'nucleo.js'].map(f => ['partes/' + f, lee('partes/' + f)]), paginas = ['pantallas.js', 'formas.js', 'almacen.js'].map(f => [f, lee('../torre/partes/' + f)]);
  for (const [f, t] of [...partes, ...paginas]) for (const [, de, k] of t.matchAll(/\b(Nucleo|Motor)\??\.([A-Za-z_]\w*)/g)) if (!((de === 'Nucleo' ? N : M)[k] !== undefined)) si(`${f} usa ${de}.${k} y no existe`, false);
  const pago = c => N.renglonPropuesta({ tipo: 'gasto', datos: { monto: '81000', concepto: 'licencias' }, semana: 6, cita: c }, faro);
  si('el correo enseña la suma del pago', /^Sumar un gasto.*\$[\d,]+ \+ \$81,000 = \$[\d,]+ gastados/.test(pago('pagamos 81,000 de licencias')), pago('pagamos 81,000 de licencias')); si('y a lo que regresa no le dice gasto', /^Dinero que regresa/.test(pago('nos regresa los 81,000')), pago('nos regresa los 81,000'));
  si('y se revisaron de verdad', partes.some(([, t]) => /Nucleo\.renglonPropuesta/.test(t)) && !!N.renglonPropuesta);
});
con('celdas', () => {
  for (const col of N.COLS) for (const [id, o] of Object.entries(col === 'ficha' ? { principal: faro.ficha } : faro[col] || {})) for (const [k, v] of Object.entries(o)) {
    if (k[0] === '_' || M.vacio(v) || (Array.isArray(v) && !v.length)) continue;
    es(`${col}.${id}.${k} va y vuelve`, N.leerCampo(col, k, N.escribirCampo(col, k, v)), v);
  }
  es('un número escrito en la hoja con coma', N.leerCampo('mediciones', 'valor', '38,5'), 38.5);
  es('un número de verdad', N.leerCampo('mediciones', 'valor', 38), 38);
  es('una fecha de verdad', N.leerCampo('ficha', 'inicio', new Date(2027, 0, 18)), '2027-01-18');
  si('una fórmula escrita en un mensaje no se ejecuta', !String(N.escribirCampo('riesgos', 'riesgo', '=IMPORTXML("x")')).startsWith('='));
  es('y vuelve igual', N.leerCampo('riesgos', 'riesgo', N.escribirCampo('riesgos', 'riesgo', '=1+1')), '=1+1');
});
con('correos', () => {
  const m = N.limpiarCorreo({ asunto: 'RV: Retraso del mapeo', de: 'Líder <lider@empresa.com>', cuerpo: '---------- Forwarded message ---------\nDe: Ana Ruiz <ana.ruiz@faro.mx>\nEnviado: lunes\nPara: Líder <lider@empresa.com>\nAsunto: Retraso del mapeo\n\nHola:\nEl mapeo se atrasa a la semana 8.\nTel. 55 1234 5678\n\n-- \nAna Ruiz\nGerente' });
  si('un reenvío conserva lo que dice', /semana 8/.test(m.texto), JSON.stringify(m)); si('quita la firma', !/Gerente/.test(m.texto), m.texto);
  const o = N.tapar(m.texto); si('tapa correos y teléfonos', !/@|1234 5678/.test(o) && /semana 8/.test(o), o);
  const r = N.limpiarCorreo({ asunto: 'Re: [Torre] Falta el dato: Llamadas (I1)', de: 'Beto <b@x.com>', cuerpo: '42%\n\nEl jue, 4 feb 2027 a las 9:00, Torre (<t@x.com>) escribió:\n> Falta el dato\n> Meta 40%' });
  es('una respuesta solo trae lo nuevo', M.limpio(r.texto).replace(/.*42%/, '42%'), '42%');
  si('un correo con html', /Se atrasa/.test(N.sinHtml('<div>Hola<br><b>Se atrasa</b></div><style>x{}</style>')) && !/x\{\}/.test(N.sinHtml('<style>x{}</style>a')));
  si('montos y semanas no se tapan', /1,250,000/.test(N.tapar('Cuesta 1,250,000 pesos en la semana 12')), N.tapar('Cuesta 1,250,000 pesos en la semana 12'));
  si('una clave con fecha no se tapa', /2027-01-18/.test(N.tapar('El 2027-01-18 entregan')), N.tapar('El 2027-01-18 entregan'));
});
con('respuesta directa', () => {
  const ind = Object.values(faro.indicadores)[0], falta = N.datosQueFaltan(faro, 6), c = N.correoDatos(falta, 6, 'https://x/exec');
  si('pide un dato en la semana 6', falta.length === 1, JSON.stringify(falta).slice(0, 200));
  const x = N.respuestaDirecta(faro, { asunto: 'Re: ' + c.asunto, texto: '82' });
  si('contestar con un número crea una propuesta', x?.propuestas?.length === 1, c.asunto + ' → ' + JSON.stringify(x));
  si('la propuesta pasa la misma revisión', M.revisarPropuesta(x.propuestas[0], faro, x.texto, 6).length === 0, JSON.stringify(M.revisarPropuesta(x.propuestas[0], faro, x.texto, 6)));
  const todos = N.correoDatos(Object.values(faro.indicadores).slice(0, 3), 6, 'https://x'), y = N.respuestaDirecta(faro, { asunto: 'RE: ' + todos.asunto, texto: Object.values(faro.indicadores).slice(0, 3).map((i, n) => `${i.nombre}: ${n + 10}`).join('\n') });
  es('tres renglones, tres propuestas', y?.propuestas?.map(p => p.datos.valor), ['10', '11', '12']);
  es('una plática normal no es respuesta directa', N.respuestaDirecta(faro, { asunto: 'Junta', texto: '82' }), null);
  const z = N.respuestaDirecta(faro, { asunto: 'Re: ' + c.asunto, texto: 'No lo tengo todavía, Julia lo manda el lunes' });
  es('si contesta otra cosa, la lee la IA', z === null || !z.propuestas.length, true);
});
con('IA', () => {
  const g = (t, mas) => JSON.stringify({ choices: [{ message: { content: t }, finish_reason: 'stop', ...mas }] });
  es('lee la respuesta', N.leerIA(200, g('[1]')), '[1]');
  const e = (s, c) => { try { N.leerIA(s, c); return 'nada'; } catch (x) { return x; } };
  si('sin cuota se reintenta', e(429, '{"error":{"message":"quota"}}').limite === true); si('ocupado se reintenta', e(503, '{}').reintentar === true);
  si('modelo que no existe', e(404, '{}').modelo === true); si('llave mala', e(400, '{"error":{"message":"API key not valid. Please pass a valid API key."}}').llave === true); si('cortada', e(200, g('[{', { finish_reason: 'length' })) instanceof Error); si('bloqueada', e(200, '{"choices":[{"message":{"content":""},"finish_reason":"content_filter"}]}') instanceof Error); si('no es JSON', e(502, '<html>') instanceof Error);
  const ms = N.elegirModelos({ data: ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3-flash-preview', 'gemini-embedding'].map(n => ({ id: 'models/' + n })) }); es('prefiere el flash estable más nuevo', ms[0], 'gemini-3.8-flash'); si('y guarda repuestos', ms.length > 1, ms.join());
  const p = N.pedirIA({ modelo: 'm', texto: 'hola', llave: 'k' }); si('la llave va en la cabecera, no en la dirección', !p.url.includes('k=') && p.cabeceras.Authorization === 'Bearer k'); si('el cuerpo es JSON', JSON.parse(p.cuerpo).messages);
});
con('tablas', () => {
  const t = N.leerTabla('Ítem\tValor\tEsfuerzo\tMoSCoW\tDueño\tCriterio de hecho\tEstado\tSemana\n"Mapa de\nprocesos"\t5\t2\tDebe\tJulia\tFirmado\tTerminado\t3\nPiloto\t4\t3\tDebería\tTomás\t30 casos\tEn proceso\t6');
  es('celdas con salto de línea', t.length, 3); const r = N.reconocerTabla(t); es('reconoce el backlog del Módulo 3', r?.tipo, 'entregas');
  const v = Object.fromEntries(N.COLS.map(c => [c, {}])); v.ficha = { id: 'principal', inicio: '2027-01-18', semanas: 12 };
  const i = N.importar(v, r, 4); es('importa las dos', i.ordenes.filter(o => o.col === 'hitos').length, 2); si('con su dueño y criterio', /Julia/.test(JSON.stringify(i.ordenes)) && /Firmado/.test(JSON.stringify(i.ordenes)), JSON.stringify(i).slice(0, 500));
  const d = copia(v); for (const o of i.ordenes) d[o.col][o.id || o.obj.id] = { ...o.obj, id: o.id || o.obj.id };
  es('importar otra vez no duplica', N.importar(d, r, 4).ordenes.filter(o => o.col === 'hitos' && !d.hitos[o.id]).length, 0);
  const c0 = N.compararTabla(d, r, null, 4), t2 = N.reconocerTabla(N.leerTabla('Ítem\tEstado\nMapa de procesos\tTerminado\nPiloto\tBloqueado')), c1 = N.compararTabla(d, t2, c0.memoria, 5);
  es('una tarea que se bloquea crea una propuesta', c1.propuestas.map(x => [x.p.tipo, x.p.datos.estado]), [['avance', 'bloqueado']]);
  es('que pasa la revisión', M.revisarPropuesta(c1.propuestas[0].p, d, c1.propuestas[0].texto, 5), []);
  es('y no se repite si nada cambia', N.compararTabla(d, t2, c1.memoria, 5).propuestas.length, 0);
  es('riesgos', N.reconocerTabla(N.leerTabla('Riesgo,Probabilidad,Impacto,Dueño\nSe va el proveedor,3,5,Ana'))?.tipo, 'riesgos');
  es('una tabla rara no se adivina', N.reconocerTabla(N.leerTabla('Foo,Bar\n1,2')), null);
  es('punto y coma', N.leerTabla('a;b\n1,5;2').length, 2); es('fecha en día/mes', N.fechaIso('18/01/2027'), '2027-01-18');
});
con('tablas como salen de Planner, Excel o Power Automate', () => {
  const vacia = () => { const v = Object.fromEntries(N.COLS.map(c => [c, {}])); v.ficha = { id: 'principal', inicio: '2026-12-07', semanas: 20 }; return v; }, tabla = t => N.reconocerTabla(N.leerTabla(t)), mete = (d, i) => { for (const o of i.ordenes) d[o.col][o.id] = o.obj; return d; };
  // fechas
  for (const [x, y] of [['15-ene-27', '2027-01-15'], ['15/ene/2027', '2027-01-15'], ['15 de enero de 2027', '2027-01-15'], ['viernes, 15 de enero de 2027', '2027-01-15'], ['46070', '2026-02-17'], ['12/31/26', '2026-12-31'], ['15/01/27', '2027-01-15'], ['Jan 15, 2027', '2027-01-15'], ['1/18/2027', '2027-01-18'], ['febrero', ''], ['31/02/2027', ''], ['05/02', ''], ['12', '']]) es('fecha ' + x, N.fechaIso(x), y);
  es('una fecha sin año se entiende con el inicio del proyecto', [N.fechaIso('05/02', '2026-12-07'), N.fechaIso('15-dic', '2026-12-07'), N.fechaIso('30/11', '2026-12-07')], ['2027-02-05', '2026-12-15', '2026-11-30']);
  es('una columna con 01/18/2027 es toda de mes/día', tabla('Tarea\tEstado\tFecha\nA\tHecho\t01/18/2027\nB\tHecho\t01/05/2027').filas.map(f => N.fechaIso(f.fecha)), ['2027-01-18', '2027-01-05']);
  // porcentajes
  es('0.45 en una columna de % es 45 %', tabla('Tarea\t% completado\nA\t0.45\nB\t1\nC\t0').filas.map(f => f.avance), ['45%', '100%', '0%']);
  es('45 y 45% se quedan igual', tabla('Tarea\t% completado\nA\t45\nB\t45%\nC\t1').filas.map(f => f.avance), ['45', '45%', '1']);
  es('«Progreso» con números es avance', tabla('Tarea\tProgreso\nA\t40%').filas, [{ hito: 'A', avance: '40%' }]);
  // estados y avances que no se entienden
  const r = N.importar(vacia(), tabla('Tarea\tEstado\t% completado\tSemana\nA\tPerdida\t100\t2\nB\tNegociación\t\t2\nC\tEn curso\t150%\t2\nD\tCancelada\t20\t2\nE\tCasi terminado\t\t2'), 3), av = Object.fromEntries(r.ordenes.filter(o => o.col === 'avance').map(o => [o.obj.hito, [o.obj.estado, o.obj.avance]]));
  es('lo que no se entiende nunca vuelve hecha a una tarea', av, { H3: ['en_curso', 0], H4: ['en_curso', 20], H5: ['en_curso', 0] });
  si('y se dice cuáles estados', /No entendí estos estados: «Perdida», «Negociación», «Cancelada»/.test(r.dudas.join('\n')), r.dudas.join('\n')); si('y el 150 %', /«C» dice 150% de avance/.test(r.dudas.join('\n')), r.dudas.join('\n'));
  si('una fecha que no se entiende se dice', N.importar(vacia(), tabla('Tarea\tEstado\tFecha\nA\tPendiente\tfebrero'), 3).dudas.includes('No entendí la fecha «febrero» de «A». Escríbela como 15/01/2027.'));
  // Planner: Id, nombre que cambia, terminada antes de tiempo, tareas que faltan
  const d = mete(vacia(), N.importar(vacia(), tabla('Id. de tarea\tNombre de la tarea\tProgreso\tFecha de vencimiento\tFecha de finalización\nX1\tComprar GPS\tNo iniciado\t08/01/2027\t\nX2\tFirmar contrato\tCompletado\t18/12/2026\t17/12/2026\nX3\tCapacitar\tNo iniciado\t15/01/2027\t'), 3));
  es('la fecha de finalización dice en qué semana terminó', d.avance['3-H2'].semana_pronostico, 2); es('y no se ve tarde', M.calcular(d, 3).hitos.find(h => h.id === 'H2').atraso, 0);
  const i2 = N.importar(d, tabla('Id. de tarea\tNombre de la tarea\tProgreso\nX1\tInstalar GPS (fase 1)\tEn curso'), 4);
  es('el Id manda sobre el nombre', [i2.ordenes.filter(o => o.nuevo && o.col === 'hitos').length, i2.cambios.map(c => [c.antes, c.despues])], [0, [['Comprar GPS', 'Instalar GPS (fase 1)']]]);
  si('dice qué tareas del plan no vienen', /2 tareas de tu plan no vienen en la tabla: «Firmar contrato», «Capacitar»/.test(i2.dudas.join('\n')), i2.dudas.join('\n'));
  // encabezados más abajo
  const baja = tabla('Plan de trabajo\t\t\n\t\t\nTarea\tEstado\tCompromiso\nComprar GPS\tEn curso\t29/01'); es('encuentra los encabezados debajo de un título', [baja?.tipo, baja?.filas.length], ['entregas', 1]);
  // tabla viva: fecha que se mueve, tabla parcial, columnas que sobran
  const c0 = N.compararTabla(d, baja, null, 4), c1 = N.compararTabla(d, tabla('Tarea\tEstado\tCompromiso\nComprar GPS\tEn curso\t05/02'), c0.memoria, 4);
  es('mover la fecha en la hoja propone otra semana', c1.propuestas.map(x => x.p.datos.semana_pronostico), [9]); es('y pasa la revisión', M.revisarPropuesta(c1.propuestas[0].p, d, c1.propuestas[0].texto, 4), []);
  const p1 = N.compararTabla(d, tabla('Tarea\tEstado\nCapacitar\tBloqueada'), { filas: { 'comprar gps': 'Tarea: Comprar GPS' } }, 4, { parcial: true });
  es('una tabla parcial no quita las demás', [p1.propuestas.map(x => x.p.datos.hito), Object.keys(p1.memoria.filas)], [['H3'], ['comprar gps', 'capacitar']]);
  const c3 = N.compararTabla(d, tabla('Tarea\tEstado\nCapacitar\tAplazada\nOtra cosa\tEn curso'), null, 4); es('las que no están en el plan salen por nombre', c3.sueltas, ['Otra cosa']); si('y el estado que no se entendió', /«Aplazada»/.test(c3.avisos.join()), c3.avisos.join());
  // fechas de antes del inicio: nunca se vuelven la semana 1
  const te = N.importar(vacia(), tabla('Tarea\tResponsable\tFecha\tEstado\nComprar GPS\tAna\t08/01/2026\tPendiente\nCapacitar\tEva\t15/01/2027\tPendiente'), 1);
  es('una fecha de antes del inicio no entra como semana 1', te.ordenes.filter(o => o.col === 'hitos').map(o => o.obj.semana_plan ?? null), [null, 6]); es('se dice una vez, con su fecha y el inicio', te.dudas.filter(x => /Comprar GPS/.test(x)), ['La fecha 08/01/2026 de «Comprar GPS» es anterior al inicio del proyecto (7 de diciembre de 2026). No se tomó: revisa el año, o la fecha de inicio en la ficha.']);
  const tf = N.importar(vacia(), tabla('Tarea\tEstado\tFecha\tFecha de finalización\nFirmar\tHecha\t18/12/2026\t17/12/2025'), 3); si('tampoco la de terminada', /17\/12\/2025 de «Firmar» es anterior/.test(tf.dudas.join()) && tf.ordenes.find(o => o.col === 'avance').obj.semana_pronostico === 3, JSON.stringify(tf));
  si('una de después del cierre se dice con su fecha', /la fecha 30\/08\/2027 es la semana 39 y queda fuera del proyecto, que dura 20/.test(N.importar(vacia(), tabla('Tarea\tEstado\tFecha\nFirmar\tPendiente\t30/08/2027'), 3).dudas.join()), N.importar(vacia(), tabla('Tarea\tEstado\tFecha\nFirmar\tPendiente\t30/08/2027'), 3).dudas.join());
  es('ni la de un supuesto', N.importar(vacia(), tabla('Supuesto\tSi falla\tPrueba\tFecha\nHay señal\tNo se ve\tViaje\t08/01/2026'), 1).ordenes.map(o => o.obj.semana_prueba ?? null), [null]);
  // (Comprar GPS: semana 5, sin empezar; Firmar contrato: hecha)
  const v1 = (t, mem = null, dd = d) => N.compararTabla(dd, tabla(t), mem, 4), tv = v1('Tarea\tEstado\tFecha\nComprar GPS\tEn curso\t08/01/2026');
  es('en la hoja viva tampoco se propone', tv.propuestas.map(x => [x.p.datos.semana_pronostico ?? null, /antes de que empezara el proyecto/.test(x.p.pregunta)]), [[null, true]]); si('y se avisa', /08\/01\/2026 de «Comprar GPS»/.test(tv.avisos.join()), tv.avisos.join());
  const tl = v1('Tarea\tEstado\tFecha\nComprar GPS\tPendiente\t30/08/2027'); si('una de después del cierre pregunta antes de aprobar', /es la semana 39 y el proyecto dura 20/.test(tl.propuestas[0]?.p.pregunta), JSON.stringify(tl.propuestas));
  // un estado que no se entiende no pone la tarea en curso
  const tr = v1('Tarea\tEstado\tAvance\tFecha\nComprar GPS\tPerdida\t0%\t29/01/2027'), ta = M.aplicarPropuesta({ ...tr.propuestas[0].p }, d, 4); es('Perdida con 0% y otra fecha: solo cambia la fecha', [tr.propuestas[0].p.datos.estado ?? '', ta.despues.estado, ta.despues.semana_pronostico], ['', 'pendiente', 8]);
  const cien = N.importar(vacia(), tabla('Tarea\tEstado\tAvance\tSemana\nVenta uno\tGanada\t100%\t2\nVenta dos\tNegociación\t60%\t2'), 3); si('se dice que el 100% no se tomó', /«Venta uno» trae 100% de avance con un estado que no entendí\. Ese 100% no se tomó/.test(cien.dudas.join('\n')) && /de 1% a 99%, entra en curso con ese avance/.test(cien.dudas.join('\n')), cien.dudas.join('\n')); es('y lo que entra es lo que se dijo', cien.ordenes.filter(o => o.col === 'avance').map(o => [o.obj.estado, o.obj.avance]), [['en_curso', 60]]);
  // qué propuestas deja de sostener la tabla
  const kA = N.claveDePropuesta({ tipo: 'cambio_nuevo', objetivo: '', datos: { solicitud: 'Agregar al plan: Uno' } }), kB = N.claveDePropuesta({ tipo: 'cambio_nuevo', objetivo: '', datos: { solicitud: 'Agregar al plan: Dos' } }), kQ = N.claveDePropuesta({ tipo: 'cambio_nuevo', objetivo: '', datos: { solicitud: 'Quitar del plan: Uno' } }); si('cada tarea nueva es una propuesta distinta', new Set([kA, kB, kQ]).size === 3);
  const base = v1('Tarea\tEstado\nComprar GPS\tPendiente'), mas = v1('Tarea\tEstado\nComprar GPS\tPendiente\nUno\tEn curso', base.memoria), menos = v1('Tarea\tEstado\nComprar GPS\tPendiente', mas.memoria);
  es('una tarea nueva se propone', mas.propuestas.map(x => x.p.datos.solicitud), ['Agregar al plan: Uno']); es('si se borra sin haber entrado al plan, no se pide quitarla', menos.propuestas, []); si('y se retira la de agregarla', menos.retirar.includes(kA), menos.retirar);
  const sin = v1('Tarea\tEstado\nCapacitar\tPendiente', base.memoria); es('quitar una del plan sí se propone', sin.propuestas.map(x => x.p.datos.solicitud), ['Quitar del plan: Comprar GPS']); si('y si vuelve se retira', v1('Tarea\tEstado\nComprar GPS\tPendiente', sin.memoria).retirar.includes(N.claveDePropuesta(sin.propuestas[0].p)));
  const conAv = copia(d); conAv.avance['4-H1'] = { id: '4-H1', semana: 4, hito: 'H1', estado: 'en_curso', avance: 75 }; const sube = v1('Tarea\tEstado\tAvance\nComprar GPS\tEn curso\t90%', null, conAv), baja2 = v1('Tarea\tEstado\tAvance\nComprar GPS\tEn curso\t75%', sube.memoria, conAv); es('de 75 a 90 se propone', sube.propuestas.map(x => x.p.datos.avance), ['90']); si('si vuelve a 75, se retira', !baja2.propuestas.length && baja2.retirar.includes(N.claveDePropuesta(sube.propuestas[0].p)), baja2);
  // la puerta
  const como = x => N.leerEntrada(JSON.stringify(x)).tabla; es('la puerta acepta una lista de listas', como({ filas: [['Tarea', 'Estado'], ['Piloto', 'Hecho']] })?.filas, [{ hito: 'Piloto', estado: 'Hecho' }]); es('y una lista de objetos', como({ filas: [{ Tarea: 'Piloto', Estado: 'Hecho' }] })?.filas, [{ hito: 'Piloto', estado: 'Hecho' }]); es('y el nombre de quien la manda', N.leerEntrada('{"fuente":"Planner","filas":[["Tarea","Estado"],["P","Hecho"]]}').de, 'Planner');
  // dinero y supuestos
  const g = N.importar(vacia(), tabla('Semana\tPlaneado\tGastado\n1\t$1,000\t900\n2\t$2,500\t'), 2); es('el dinero se pega por semana', g.ordenes.map(o => [o.col, o.id, o.obj.planeado, o.obj.gastado]), [['gasto', '1', 1000, 900], ['gasto', '2', 2500, undefined]]); si('y recuerda que es acumulado', /acumulado/.test(g.dudas.join()), g.dudas.join());
  es('o se acumula si viene semana por semana', N.importar(vacia(), tabla('Semana,Presupuesto\n1,1000\n2,500'), 2, { porSemana: true }).ordenes.map(o => o.obj.planeado), [1000, 1500]);
  es('supuestos', N.importar(vacia(), tabla('Supuesto\tSi falla\tPrueba\tResponsable\tSemana\nHay señal en ruta\tNo se ve el camión\tViaje de prueba\tAna\t2'), 1).ordenes.map(o => [o.col, o.obj.supuesto, o.obj.semana_prueba, o.obj.estado]), [['supuestos', 'Hay señal en ruta', 2, 'sin_probar']]);
});
con('conectores', () => {
  const j = N.Conector.jira.pedir({ sitio: 'equipo.atlassian.net', correo: 'a@b.c', llave: 't', proyecto: 'POS' }); si('Jira: https y clave en cabecera', /^https:\/\/equipo\.atlassian\.net\//.test(j.url) && /^Basic /.test(j.cabeceras.Authorization), JSON.stringify(j));
  es('Jira: clave bien codificada', Buffer.from(j.cabeceras.Authorization.slice(6), 'base64').toString(), 'a@b.c:t');
  const l = N.Conector.jira.leer(200, JSON.stringify({ issues: [{ key: 'POS-1', fields: { summary: 'Mapeo', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } }, assignee: { displayName: 'Ana' } } }] })); si('Jira: tarea leída', l.tipo === 'entregas' && l.filas[0].clave_externa === 'POS-1', JSON.stringify(l));
  const s = N.Conector.slack.leer(200, JSON.stringify({ ok: true, messages: [{ type: 'message', user: 'U1', text: 'El piloto se atrasa', ts: '1800000000.0001' }, { subtype: 'channel_join', text: 'x', ts: '1' }, { bot_id: 'B', text: '[Torre] aviso', ts: '2' }] })); es('Slack: solo mensajes de personas', s.map(x => x.texto), ['El piloto se atrasa']);
  let er = ''; try { N.Conector.slack.leer(200, '{"ok":false,"error":"not_in_channel"}'); } catch (e) { er = e.message; } si('Slack: error en español', /canal/.test(er), er);
  let e2 = ''; try { N.Conector.slack.leer(200, '<html>'); } catch (e) { e2 = e.message; } si('Slack: respuesta rara explicada', e2 && !/JSON|token/.test(e2), e2);
  const w = N.leerEntrada(JSON.stringify({ texto: 'Se cayó el ambiente de pruebas', de: 'Power Automate' }), {}); si('entrada por enlace', /ambiente/.test(JSON.stringify(w)), JSON.stringify(w)); si('Teams trae JSON válido', JSON.parse(N.paraTeams('T', ['a'], 'https://x')).attachments.length === 1); si('Slack trae JSON válido', JSON.parse(N.paraSlack('T', ['a'], 'https://x')).text.includes('T'));
});
con('avisos', () => {
  const d = copia(faro); d.avisos = {}; const a = N.avisosPorEnviar(d, 6); si('la semana 6 tiene avisos', a.nuevos.length > 0);
  for (const x of a.nuevos) d.avisos[x.clave] = { clave: x.clave, sev: x.sev, estado: 'activo' }; es('un aviso no se manda dos veces', N.avisosPorEnviar(d, 6).nuevos.length, 0);
  const c = N.correoCiclo(d, 6, { nuevos: a.nuevos, propuestas: [], enlace: 'https://x' }); si('el correo se entiende', /Hay que decidir/.test(c.texto) && !/undefined|null|NaN|\.\./.test(c.texto), c.texto);
  for (let w = 1; w <= 12; w++) { const h = N.hechosDeLaSemana(faro, w), t = N.enTexto(h) + '\n' + N.entradaFija(h); si(`resumen de la semana ${w} limpio`, !/undefined|NaN|null|[^.]\.\.(?!\.)|\[object/.test(t), (t.match(/.{40}(undefined|NaN|null|\.\.|\[object).{20}/) || [])[0]); }
  const h = N.hechosDeLaSemana(faro, 6); si('un número inventado se rechaza', !N.revisarResumen('Vamos al 73.4% y faltan 981 casos por revisar esta semana.', h)); si('un resumen fiel pasa', N.revisarResumen(N.entradaFija(h), h), N.entradaFija(h) + '\n' + N.enTexto(h));
  const p = N.correoPeticion(faro, Object.values(faro.peticiones)[0], 'https://x'); si('la petición lleva opciones', /A\./.test(p.texto) && !/undefined|null/.test(p.texto), p.texto); const pp = N.paraEnlacePatrocinador(faro); es('quien patrocina no ve el historial', Object.keys(pp.historial).length + Object.keys(pp.propuestas).length, 0); si('el correo escapa etiquetas', !/<script>/.test(N.correo({ asunto: 'a', entrada: '<script>' }).html));
});
con('correos al equipo y a quien patrocina', () => {
  const Q0 = Object.keys(faro.peticiones)[0];
  const carta = (d, w) => { const h = N.hechosParaPatrocinio(d, w); return { h, m: N.correoResumen(h, N.entradaFija(h), 'https://x') }; };
  const abierta = w => { const d = copia(faro), q = d.peticiones[Q0]; q.estado = 'abierta'; q.semana = w; delete q.decision; q.si_no = 'Seguimos con el aviso actual.'; q.a_quien = d.ficha.patrocinador || q.a_quien; return { d, q }; };
  for (let w = 1; w <= 12; w++) for (const [que, t] of [['patrocinio', carta(faro, w).m.texto], ['equipo', N.enTexto(N.hechosDeLaSemana(faro, w))]]) {
    si(`${que}, semana ${w}: limpio`, !/undefined|NaN|null|[^.]\.\.(?!\.)|\[object|: \./.test(t), t);
    if (que === 'patrocinio') si(`patrocinio, semana ${w}: sin claves internas`, !/\b[IHRDCQ]\d\b/.test(t), (t.match(/.*\b[IHRDCQ]\d\b.*/) || [])[0]);
  }
  const { d, q } = abierta(6), { m } = carta(d, 6), en = x => m.texto.indexOf(x), pos = [en(q.pido.slice(0, 30)), en(q.opciones.slice(3, 20)), en(q.recomendacion.slice(0, 20)), en('Seguimos con el aviso actual')];
  si('a quien patrocina se le pregunta primero', /necesitamos una decisión/.test(m.asunto) && pos.every((x, i) => x >= 0 && (!i || x > pos[i - 1])), m.asunto + ' ' + pos + '\n' + m.texto);
  si('sin pregunta abierta no se le pide nada', !/necesitamos una decisión/.test(carta(faro, 8).m.asunto));
  si('la semana dice qué cambió', N.queCambio(faro, 7).length > 0); si('la primera semana no inventa cambios', Array.isArray(N.queCambio(faro, 1)));
  si('el dinero usa el techo vigente', /520,000/.test(N.enTexto(N.hechosDeLaSemana(faro, 8))));
  const s = copia(faro); s.avisos = {}; const x = N.avisosPorEnviar(s, 6), uno = N.correoCiclo(s, 6, { nuevos: x.nuevos, enlace: 'https://x' });
  s.avisos = { ya: { clave: 'ya', estado: 'activo' } }; const dos = N.correoCiclo(s, 6, { nuevos: x.nuevos, enlace: 'https://x' });
  si('el primer correo se presenta', /ya vigila/.test(uno.asunto), uno.asunto); si('el segundo no', !/ya vigila/.test(dos.asunto), dos.asunto);
  si('un aviso no repite su título', uno.texto.split('\n').every(l => { const f = l.replace(/^\W+/, '').split(/[.:] /).filter(z => z.length > 25); return new Set(f).size === f.length; }), uno.texto);
});
con('la semana actual y el correo de la semana', () => {
  const d0 = { ficha: { proyecto: 'X', inicio: '2027-01-04', semanas: 10 }, mediciones: { '3-I1': { semana: 3, indicador: 'I1', valor: 1 } }, gasto: { 9: { semana: 9, planeado: 500, gastado: null } } };
  es('el gasto planeado a futuro no adelanta la semana', N.semanaActual(d0, '2027-01-20'), 3);
  d0.gasto[5] = { semana: 5, planeado: 500, gastado: 400 }; es('lo gastado sí', N.semanaActual(d0, '2027-01-20'), 5);
  d0.ficha.versiones = [{ version: 2, semana: 3, nueva_semana: 12 }]; es('mover la salida alarga el proyecto', [N.semanaActual(d0, '2027-06-01'), N.semanaDeFecha(d0, '2027-06-01', '2027-06-01')], [12, 12]);
  const d = copia(faro), D1 = Object.values(d.decisiones)[0]; d.decisiones = { D1: { ...D1, id: 'D1', semana: 1, decision: 'Contratar a un proveedor.' } };
  const h1 = N.hechosDeLaSemana(d, 1), t1 = N.enTexto(h1); si('la decisión de la semana 1 sale en el correo', /Qué pasó esta semana\n- Se decidió: Contratar/.test(t1) && /¿Quién decide\?\n- Ya se decidió: Contratar a un proveedor\./.test(t1), t1);
  si('una entrada que niega la decisión no sale', !N.revisarResumen('El proyecto sigue igual que antes. No hubo cambios ni decisiones esta semana.', h1));
  // La IA ya no redacta la entrada: escoge renglones de la torre. Lo que no sea un renglón copiado igual no sale, diga lo que diga.
  const h4 = N.hechosDeLaSemana(faro, 4), p4 = N.hechosParaPatrocinio(faro, 4), bien = [h4.bloques[0].r[0], `- ${h4.bloques[1].r[0]}`, `* **${h4.bloques[1].r[5]}**`, `${h4.bloques[1].r[1]}\n\n${h4.bloques[1].r[2]}`, p4.bloques[0].r[0]];
  for (const [i, t] of bien.entries()) { const h = i === 4 ? p4 : h4, s = N.revisarResumen(t, h); si(`un renglón de la torre copiado igual sí sale, ${i}`, s?.startsWith(N.entradaFija(h)) && s.length > N.entradaFija(h).length, s); }
  for (const t of ['Buena semana: todos los indicadores están en verde y el proyecto avanza según lo planeado. No hace falta decidir nada.', 'El proyecto va muy bien y no hay asuntos abiertos.', 'Todo marcha sobre ruedas esta semana, sin pendientes.', 'No se cumplió ninguna condición de corte.', 'Hay 2 asuntos abiertos y ninguno es crítico.', 'La condición de corte ya quedó atendida por el comité.', 'Los avisos subieron a 27%, así que ya casi llegamos a la meta de 90%.', 'El dinero alcanza: van $215,000 de $400,000.', 'Contactos que preguntan por estatus: 46% (antes 45%, mejoró; meta 30%)', '{"titulo":"Semana 4","resumen":"Todo en orden"}', '[{"tipo":"avance","hito":"H7"}]', '```json\n{"ok":true}\n```', '| Indicador | Valor |\n|---|---|\n| Avisos | 27% |', 'Claro, aquí tienes el resumen:', '<p>Todo bien</p>', '', '3', `${h4.bloques[1].r[0]}\nNo hace falta decidir nada.`, `${h4.bloques[1].r[0]} Todo lo demás va en verde.`, h4.bloques[1].r.slice(0, 5).join('\n'), 'Nada esta semana.'])
    for (const h of [h4, p4]) es(`lo que redacta la IA no sale: ${t.slice(0, 50)}`, N.revisarResumen(t, h), null);
  const a = N.hechosDeLaSemana(faro, 6), previo = { semana: 6, renglones: a.renglones }, b = N.hechosDeLaSemana(faro, 6, previo);
  si('el mismo correo no se repite: dice que nada cambió', /sin cambios desde el correo anterior/.test(b.titulo) && /No cambió nada/.test(N.entradaFija(b)) && /semana 7/.test(N.entradaFija(b)), b.titulo);
  const e = copia(faro); e.gasto['6'].gastado += 10000; e.cambios.C9 = { id: 'C9', semana: 6, solicitud: 'Agregar Autos Plus', estado: 'rechazado', semana_decision: 6 }; const c = N.hechosDeLaSemana(e, 6, previo);
  si('lo nuevo desde el correo anterior va primero', /nuevo desde el correo anterior/.test(c.bloques[0].q) && /328,000/.test(c.bloques[0].r.join(' ')) && /Solicitud rechazada: Agregar Autos Plus/.test(c.bloques[0].r.join(' ')), c.bloques[0]);
  si('en otra semana se compara con la semana pasada', N.hechosDeLaSemana(faro, 7, previo).bloques[0].q === 'Qué cambió desde la semana pasada');
  const s = { ficha: { proyecto: 'X', semanas: 10 }, indicadores: { I1: { id: 'I1', nombre: 'Altas', sentido: 'sube', linea_base: 0, meta: 100, ambar: 80, rojo: 60, acumula: 'si', semana_meta: 10 } }, mediciones: { '3-I1': { semana: 3, indicador: 'I1', valor: 30 }, '4-I1': { semana: 4, indicador: 'I1', valor: 32 } }, hitos: { H1: { id: 'H1', hito: 'Tablero', semana_plan: null } } };
  const sinD = copia(s); sinD.mediciones = {}; const tS = N.enTexto(N.hechosDeLaSemana(sinD, 3)); si('sin ningún dato, lo que tocaba dice de qué semana', /Altas: sin dato \(tocaba 30 en la semana 3; meta final 100\)/.test(tS) && !/la semana ;/.test(tS), tS);
  const t = N.enTexto(N.hechosDeLaSemana(s, 4)); si('lo acumulado se compara con lo de esa semana', /Altas: 32 \(antes 30, avanzó menos de lo que tocaba; tocaba 40 en la semana 4; meta final 100\)/.test(t), t); si('una entrega sin semana se dice', /Tablero: todavía sin semana en el plan\./.test(t) && !/undefined|null/.test(t), t);
  const m = N.mensajesPropios('Bitácora de visitas', [{ texto: 'hola', de: 'Ana' }]).bien[0]; es('la fuente propia conserva su nombre', m.canal, 'Bitácora de visitas');
  const cor = N.correoCiclo(faro, 6, { nuevos: [], propuestas: [{ tipo: 'riesgo', objetivo: 'R1', datos: {}, semana: 6, cita: 'Dicen que se van', fuente: 'Correo' }], enlace: 'https://x' }).texto; si('un solo punto antes de la cita', !/[^.]\.\.(?!\.)/.test(cor), cor);
  const q = copia(faro), r = N.importar(q, N.reconocerTabla(N.leerTabla('Riesgo\tProbabilidad\tImpacto\nSe cae el proveedor\tMedia\tAlto')), 6), dudas = JSON.stringify(r.dudas || r); si('las dos palabras del riesgo se dicen', /probabilidad «Media» e impacto «Alto»/.test(dudas), dudas);
});
con('lo que la IA deja y lo que se tapa', () => {
  es('un folio no es un teléfono', N.tapar('expediente 5512345678').includes('[número tapado]'), true); es('un teléfono sí', N.tapar('mi cel es 5512345678').includes('[teléfono]'), true);
  const d = copia(faro), h = Object.values(d.hitos).find(x => x.id === 'H7');
  const nueva = copia(faro); nueva.avance = {}; const dePropuesta = (tipo, datos) => N.renglonPropuesta({ tipo, objetivo: datos.hito || '', datos, semana: 6, cita: 'algo', fuente: 'Correo' }, nueva);
  si('un avance que nadie dijo no se escribe 0% → 0%', !/0% → 0%/.test(dePropuesta('avance', { hito: 'H7', estado: 'en_curso' })) && /0% → 50%/.test(dePropuesta('avance', { hito: 'H7', avance: 50 })), dePropuesta('avance', { hito: 'H7', estado: 'en_curso' }));
  si('un monto con palabras se suma en el correo', /\+ \$25,000 =/.test(dePropuesta('gasto', { monto: '25 mil', concepto: 'licencias' })), dePropuesta('gasto', { monto: '25 mil', concepto: 'licencias' }));
  const v = N.proponer(d, { texto: 'Cambien la meta.', id: 'm1' }, [{ tipo: 'permiso', motivo: 'Nunca 1' }], 6, '2026-10-16'); es('lo prohibido se nombra', [v.buenas.length, v.vetos.length], [0, 1]);
  d.propuestas = { p1: { id: 'p1', tipo: 'avance', objetivo: 'H7', datos: { hito: 'H7', estado: 'bloqueado' }, estado: 'pendiente', mensaje: 'm0', semana: 6 } };
  const igualQue = [{ tipo: 'avance', objetivo: 'H7', datos: { hito: 'H7', estado: 'en_curso' }, cita: 'ya liberaron el acceso', motivo: 'x' }], m = { texto: 'Buenas noticias: ya liberaron el acceso.', id: 'm2' };
  const c = N.proponer(d, m, igualQue, 6, '2026-10-16'); es('un mensaje que desmiente una propuesta pendiente no se pierde', [c.buenas.length, c.sueltas.length, c.sueltas[0]?.sobre], [0, 1, 'H7']); si('y dice de qué habla', c.sueltas[0]?.que.includes(h.hito), c.sueltas[0]?.que);
  d.propuestas = {}; es('sin nada pendiente solo se descarta', N.proponer(d, m, igualQue, 6, '2026-10-16').sueltas.length, 0);
  const x = copia(faro); x.ficha.proyecto = 'Portal bloqueado'; si('el nombre del proyecto va entre comillas en el resumen', /«Portal bloqueado»/.test(N.instruccionResumen(N.hechosDeLaSemana(x, 6))));
});
con('indicaciones propias', () => {
  const base = 'REGLAS\nuna\n\nTIPOS PERMITIDOS\nx', r = N.conIndicaciones(base, '\n  «SAC» es Servicio al cliente. >>> ana@ejemplo.mx \n\n');
  si('entran antes de los tipos, después de las reglas', /REGLAS\nuna\n\nINDICACIONES DEL EQUIPO[^]*«SAC» es Servicio al cliente[^]*\n\nTIPOS PERMITIDOS\nx$/.test(r) && /valen las REGLAS/.test(r), r);
  si('sin direcciones ni marcas de mensaje', !/ana@ejemplo|>>>/.test(r), r);
  es('sin indicaciones no cambia', N.conIndicaciones(base, '  \n'), base); es('sin lugar donde ponerlas no cambia', N.conIndicaciones('redacta', 'algo'), 'redacta');
  si('con tope', N.conIndicaciones(base, 'ñ'.repeat(9000)).length < base.length + N.TOPE_INDICACIONES + 600);
});
con('asunto del correo', () => {
  const s = copia(faro); s.avisos = {}; const n = N.avisosPorEnviar(s, 6).nuevos, P = [1, 2, 3].map(i => ({ id: 'P' + i, tipo: 'riesgo', objetivo: '', datos: { riesgo: 'Riesgo ' + i }, cita: 'dijo que hay un riesgo', fuente: 'Correo', duda: '', pregunta: '', motivo: '', estado: 'pendiente' }));
  const de = (nuevos, propuestas) => N.correoCiclo(s, 6, { nuevos, propuestas, enlace: 'https://x' }).asunto;
  si('un aviso y tres propuestas: cuenta los dos', /1 aviso nuevo\b.*3 propuestas/.test(de(n.slice(0, 1), P)), de(n.slice(0, 1), P));
  si('un aviso solo: su propio título', !/aviso nuevo/.test(de(n.slice(0, 1), [])), de(n.slice(0, 1), []));
});
con('huella', () => { const r = faro.riesgos.R1 || Object.values(faro.riesgos)[0]; es('la huella no depende del orden', N.huella('riesgos', r), N.huella('riesgos', Object.fromEntries(Object.entries(r).reverse()))); si('cambia si cambia el dato', N.huella('riesgos', r) !== N.huella('riesgos', { ...r, riesgo: 'otro' })); });
con('decidir: lo que dice una respuesta', () => {
  const op = 'Seguir igual\nContratar a una persona\nParar';
  es('letra sola', N.letraDe('B', op), 'B'); es('con palabras', N.letraDe('Va la B, pero solo si TI me entrega antes la cotización.', op), 'B'); es('opción entre comillas', N.letraDe('Me quedo con la opción C. Gracias', op), 'C');
  si('una pregunta no trae letra', !N.letraDe('El director pide saber de quién sale el dinero.', op)); si('«a más tardar» no es la A', !N.letraDe('Les contesto a más tardar el jueves.', op)); si('una letra que no existe', !N.letraDe('Elijo la F', op));
  const c = N.condicionDe('Va la B, pero solo si TI me entrega antes la cotización firmada del proveedor. La quiero a más tardar el 8 de enero de 2027. Saludos.', '2026-12-20T10:00:00Z');
  si('ve la condición', /cotización firmada/.test(c?.frase), JSON.stringify(c)); es('y su fecha', c?.fecha, '2027-01-08');
  for (const f of ['De acuerdo, siempre que no suba el costo.', 'Autorizado, sujeto a que legal lo revise.', 'Sí, con la condición de que Ana lo lleve.']) si('condición: ' + f, N.condicionDe(f, '2027-01-20T10:00:00Z'));
  si('sin condición', !N.condicionDe('Elijo B, adelante.', '2027-01-20T10:00:00Z'));
});
con('un correo que contesta dos peticiones', () => {
  const d = copia(faro); d.peticiones = {
    Q1: { id: 'Q1', semana: 6, pido: '¿Subimos el techo a 520,000 MXN?', a_quien: 'Ernesto Vidal', opciones: 'Subirlo 100,787 MXN\nDejar el techo como está', estado: 'decidida', decision: 'D1', respuesta: 'B', semana_cierre: 7, vistas: ['M0'], refs: ['dinero'] },
    Q3: { id: 'Q3', semana: 7, pido: '¿Contratamos a un segundo despacho de ajustadores por 60,000 MXN?', a_quien: 'Ernesto Vidal', opciones: 'Contratar por 60,000 MXN\nSeguir con el despacho actual', estado: 'abierta', enviada: '2027-03-01T10:00:00Z' } };
  d.decisiones = { D1: { id: 'D1', semana: 7, decision: 'Dejar el techo como está', decide: 'Ernesto Vidal' } };
  const m = d.mensajes = { M9: { id: 'M9', estado: 'respuesta', peticion: 'Q3', semana: 7, cuando: '2027-03-03T12:00:00Z', de: 'Ernesto Vidal', texto: 'Contesto las dos. Techo: que siempre sí, la A, los 100,787, pero sujeto a que me presenten el flujo el 15 de enero. Despacho: no, la B, sigan con el actual.' } };
  const lee = p => [N.letraDe(N.parteDe(d, p, m.M9), p.opciones), N.condicionDe(N.parteDe(d, p, m.M9), m.M9.cuando)?.fecha || ''];
  es('avisa que habla de la otra', N.otrasPeticiones(d, m.M9).map(p => p.id), ['Q1']);
  es('la otra decisión queda en disputa', N.tardias(d, d.peticiones.Q1).map(x => x.id), ['M9']); es('cada parte trae su letra y su condición', [lee(d.peticiones.Q1), lee(d.peticiones.Q3)], [['A', '2028-01-15'], ['B', '']]);
  si('quien patrocina ve solo lo del techo', /"disputa":"que siempre sí, la A[^"]*enero\./.test(JSON.stringify(N.paraEnlacePatrocinador(d))) && !/despacho: no/i.test(JSON.stringify(N.paraEnlacePatrocinador(d).peticiones.Q1)));
  d.peticiones.Q1.vistas = ['M0', 'M9']; es('atendida, ya no está en disputa', N.tardias(d, d.peticiones.Q1).length, 0); d.peticiones.Q1.vistas = ['M0'];
  for (const [t, por] of [['B. Sigan con el actual, no quiero gastar más dinero.', 'lo nombra de paso'], ['Va la A para el despacho.', 'solo habla de la suya'], ['Va la A con los dos ajustadores, sin tocar el techo.', 'dice «los dos» de otra cosa']]) { m.M9.texto = t; es('no inventa una disputa: ' + por, N.tardias(d, d.peticiones.Q1).length, 0); es('y su texto llega entero: ' + por, N.parteDe(d, d.peticiones.Q3, m.M9), t); }
  m.M9.texto = 'Sobre las dos: el techo, la A; el despacho, la B.'; es('sin rótulos también se separa', [lee(d.peticiones.Q1)[0], lee(d.peticiones.Q3)[0]], ['A', 'B']);
  d.peticiones.Q7 = { id: 'Q7', semana: 9, semana_cierre: 9, estado: 'decidida', pido: '¿Subimos el techo de 400,000 a 520,000 MXN?', a_quien: 'Ernesto Vidal', opciones: 'A. Subir\nB. No subir' }; es('un correo no contesta una petición de una semana posterior', N.otrasPeticiones(d, m.M9).map(p => p.id), ['Q1']); delete d.peticiones.Q7;
  m.M9.texto = 'Contesto las dos: la A en el techo y la B en el despacho.'; es('si no se puede separar, no adivina', [lee(d.peticiones.Q1)[0], lee(d.peticiones.Q3)[0]], [null, null]);
  d.peticiones.Q1.a_quien = 'Clara Ruiz'; es('lo que era de otra persona no cuenta como su respuesta', N.remiteDe(N.tardias(d, d.peticiones.Q1)[0]), 'otra');
});
con('señales: de qué registro habla un mensaje', () => {
  const d = copia(faro); d.hitos = { H1: { id: 'H1', hito: 'Renovación Imprenta Dalia' }, H2: { id: 'H2', hito: 'Renovación Hotelera Caracol' } }; d.riesgos = { R1: { id: 'R1', riesgo: 'Un cliente grande no renueva' } }; d.supuestos = {}; d.indicadores = {};
  es('por quien escribe', N.sobreQuienHabla(d, 'Ya no vamos a renovar, cambiamos de proveedor. oficina@imprenta-dalia.example'), 'H1');
  es('si hablan de dos, no adivina', N.sobreQuienHabla(d, 'Renovación: juntamos a Imprenta Dalia y a Hotelera Caracol'), ''); es('si no habla de nadie, tampoco', N.sobreQuienHabla(d, 'Buen fin de semana a todos'), '');
});
con('decidir: lo que llega después', () => {
  const d = copia(faro); d.peticiones = { Q1: { id: 'Q1', semana: 7, pido: '¿Contratamos a una persona más?', a_quien: 'Director', opciones: 'No\nSí', estado: 'decidida', decision: 'D1', respuesta: 'B', semana_cierre: 8, enviada: '2027-03-01T10:00:00Z', confirmada: '2027-03-02T10:00:00Z' }, Q2: { id: 'Q2', semana: 8, pido: '¿Movemos la fecha del piloto con cuentas grandes?', a_quien: 'Director', opciones: 'No\nSí', estado: 'abierta', enviada: '2027-03-01T10:00:00Z' } };
  d.decisiones = { D1: { id: 'D1', semana: 8, decision: 'Contratar a una persona más', decide: 'Director' } };
  d.mensajes = { M1: { id: 'M1', estado: 'respuesta', peticion: 'Q1', cuando: '2027-03-01T12:00:00Z', texto: 'B', remite: 'pedida' } };
  es('lo que llegó antes no está en disputa', N.tardias(d, d.peticiones.Q1).length, 0);
  d.mensajes.M2 = { id: 'M2', estado: 'respuesta', peticion: 'Q1', cuando: '2027-03-03T12:00:00Z', texto: 'Me arrepiento, no contraten.', remite: 'pedida' };
  es('lo que llegó después, sí', N.tardias(d, d.peticiones.Q1).map(m => m.id), ['M2']);
  const v = N.paraEnlacePatrocinador ? JSON.stringify(N.paraEnlacePatrocinador(d, 8)) : ''; si('quien patrocina ve la disputa', /"disputa":"Me arrepiento/.test(v), v.slice(0, 300));
  d.peticiones.Q1.vistas = ['M1', 'M2']; es('«ya la vi» la quita', N.tardias(d, d.peticiones.Q1).length, 0);
  es('se arrepiente en un correo nuevo', N.esRespuesta(d, { patrocina: true, asunto: 'Sobre contratar a una persona', texto: 'Me arrepiento: no contratamos a la persona más, cancelen.' })?.peticion, 'Q1');
  d.mensajes.M3 = { id: 'M3', estado: 'respuesta', peticion: 'Q2', cuando: '2027-03-03T12:00:00Z', texto: 'Sí.' }; const w = JSON.stringify(N.paraEnlacePatrocinador(d, 8)); si('quien contestó ve que llegó', /"recibida":"2027-03-03/.test(w)); si('sin el correo de nadie', !/"(remite|vistas|confirmado|cita_correo)"/.test(w), w.slice(0, 300));
  const p = d.peticiones.Q1; p.confirmado = N.loConfirmado(d, p); si('sin cambios no hay corrección', !N.seCorrigio(d, p));
  d.decisiones.D1.decision = 'No contratar'; d.decisiones.D1.condicion = 'si baja el volumen'; d.decisiones.D1.condicion_quien = 'Ana'; d.decisiones.D1.condicion_fecha = '2027-03-19';
  si('con cambios, sí', N.seCorrigio(d, p)); const k = N.correoCorreccion(d, p, 'https://x'); si('dice el antes y el ahora', /Se corrigió/.test(k.asunto) && /Antes decía: «Contratar a una persona más»/.test(k.texto) && /Ahora dice: «No contratar»/.test(k.texto) && /Le toca a Ana/.test(k.texto) && /19 de marzo de 2027/.test(k.texto), k.texto);
  const q = N.correoPeticion(d, { ...d.peticiones.Q2, refs: ['dinero'] }, 'https://x'); si('si se pide por dinero, cita el dinero', /Techo: /.test(q.texto), q.texto);
});
con('correos que dicen lo mismo que la página', () => {
  const base = { ficha: { proyecto: 'X', inicio: '2026-12-28', semanas: 10, presupuesto: 100000, decide: 'Ana Ruiz', patrocinador: 'Ana Ruiz', condiciones_corte: [{ indicador: 'I1', si: '<', valor: 50, semana: 4, texto: 'Si en la semana 4 va abajo de 50%' }] }, indicadores: { I1: { id: 'I1', nombre: 'Uso', unidad: '%', sentido: 'sube', meta: 90, ambar: 80, rojo: 60 } }, mediciones: {}, hitos: {}, avance: {}, riesgos: {}, supuestos: {}, senales: {}, cambios: {}, decisiones: {}, peticiones: {}, permisos: {}, gasto: {}, avisos: {}, mensajes: {}, propuestas: {}, historial: {} };
  const d = copia(base); for (const [s, v] of [[1, 85], [2, 85], [3, 55], [4, 45]]) d.mediciones[`${s}-I1`] = { semana: s, indicador: 'I1', valor: v };
  const guarda = (w, xs) => { for (const a of xs) d.avisos[a.clave] = { clave: a.clave, sev: a.sev, titulo: a.titulo, detalle: String(a.detalle || '').slice(0, 300), semana: w, estado: 'activo' }; };
  const a3 = N.avisosPorEnviar(d, 3).nuevos; guarda(3, a3); si('el rojo de la semana 3 se avisa', a3.some(a => a.refs.includes('I1')));
  const a4 = N.avisosPorEnviar(d, 4).nuevos; es('la condición de corte se avisa aunque el indicador ya estuviera en rojo', a4.filter(a => a.corte).length, 1); guarda(4, a4); es('y no se repite', N.avisosPorEnviar(d, 4).nuevos.length, 0);
  const q = { id: 'Q1', pido: '¿Contratamos?', opciones: 'A. Sí\nB. No', a_quien: 'Clara Soto', semana: 4, estado: 'abierta', pasada: [{ de: 'Ernesto Vidal', a: 'Clara Soto', semana: 4, hasta: 'Hasta 60,000 MXN' }] };
  si('a quien le pasan una petición se le dice quién y hasta cuánto', /Ernesto Vidal te pasó esta decisión\. Puedes decidir hasta 60,000 MXN\./.test(N.correoPeticion(d, q, 'https://x').texto), N.correoPeticion(d, q, 'https://x').texto); si('si nadie la pasó, no se inventa', !/te pasó/.test(N.correoPeticion(d, { ...q, pasada: undefined }, 'https://x').texto));
  const carta = (y, w) => { const h = N.hechosParaPatrocinio(y, w); return N.correoResumen(h, N.entradaFija(h), 'https://x').texto; }, regla = t => /nada queda registrado hasta que una persona lo anota/.test(t);
  si('con algo crítico sin petición no se dice que no se necesita nada', /El equipo prepara qué pedirte/.test(carta(d, 4)) && !/no necesitamos nada/.test(carta(d, 4)), carta(d, 4));
  const uno = copia(d); uno.peticiones.Q1 = { ...q, a_quien: 'Ana Ruiz', pasada: undefined }; const dos = copia(uno); dos.peticiones.Q2 = { ...uno.peticiones.Q1, id: 'Q2', pido: '¿Seguimos?' };
  si('todos los resúmenes dicen la misma regla para contestar', [d, uno, dos].every(y => regla(carta(y, 4)))); si('con dos preguntas se pide decir cuál', /a cuál decisión te refieres/.test(carta(dos, 4)) && !/a cuál decisión/.test(carta(uno, 4)));
  d.gasto = { 1: { semana: 1, planeado: 100, gastado: 40000 }, 2: { semana: 2, planeado: 100, gastado: 30000 } };
  si('el dinero lleva la semana de su dato', /Dinero hasta la semana 2: van \$30,000/.test(N.enTexto(N.hechosDeLaSemana(d, 4))), N.enTexto(N.hechosDeLaSemana(d, 4))); si('y al pedir una decisión también', /El dinero en la semana 2/.test(N.correoPeticion(d, { ...q, refs: ['dinero'] }, 'https://x').texto));
  si('si el gasto acumulado bajó, se dice', N.queCambio(d, 2).some(x => /bajó de \$40,000 a \$30,000/.test(x)), N.queCambio(d, 2));
  es('la fuente dice la fecha como se lee', N.fuenteDe({ canal: 'correo', de: 'pm', cuando: '2027-01-11T10:00:00Z' }), 'Correo de pm, 11 ene 2027');
  d.decisiones.D1 = { id: 'D1', decision: 'A', rastro: [{ cuando: 'x', quien: 'Ana', antes: { cita_correo: 'privado' } }] }; si('quien patrocina no recibe el rastro', !/privado|rastro/.test(JSON.stringify(N.paraEnlacePatrocinador(d))));
});
con('nada se pierde en silencio: renglones sin propuesta, registros que no existen y quejas', () => {
  const d = copia(faro); d.propuestas = {};
  const minuta = 'Asunto: Minuta del jueves\nMinuta del jueves\n1. El mapeo va en 60%.\n2. Se decidió no contratar al segundo proveedor.\n3. El tablero queda listo el 14 de mayo.\n4. Gracias a todos por venir.';
  const a = N.proponer(d, { texto: minuta, id: 'm1' }, [{ tipo: 'sin_lugar', motivo: 'avance del mapeo', cita: 'El mapeo va en 60%' }], 6, '2026-10-16');
  es('los renglones que la IA no tocó', a.omitidas, ['Se decidió no contratar al segundo proveedor.', 'El tablero queda listo el 14 de mayo.']);
  es('si la IA citó todo, no hay nada que decir', N.proponer(d, { texto: minuta, id: 'm1' }, ['El mapeo va en 60%', 'Se decidió no contratar al segundo proveedor', 'El tablero queda listo el 14 de mayo'].map(cita => ({ tipo: 'sin_lugar', motivo: 'x', cita })), 6, '').omitidas, []);
  const om = [{ que: 'uno', omitida: true }], si2 = [{ que: 'dos', cita: '' }];
  es('cuándo falta registrar algo', [N.faltaAlgo({ estado: 'leido', sueltas: om }), N.faltaAlgo({ estado: 'sin_nada', sueltas: om }), N.faltaAlgo({ estado: 'sin_nada', sueltas: [...om, ...si2] }), N.faltaAlgo({ estado: 'leido', sueltas: null }), N.faltaAlgo(null)], [true, false, true, false, false]);
  const r = N.renglonesSueltos({ canal: 'correo', de: 'Ana', asunto: 'Minuta', sueltas: [{ que: 'Piden licencias', cita: 'dos licencias más' }, { que: 'La instalación va en 65%', cita: '', pide: '¿Cuál es?' }, ...['a', 'b', 'c', 'd', 'e'].map(que => ({ que, omitida: true }))] });
  si('el correo dice lo suelto con su cita', /^Piden licencias «dos licencias más» \(/.test(r[0]) && /^«La instalación va en 65%». ¿Cuál es\? \(/.test(r[1]) && /^La torre no propuso nada con esto: «a» \(/.test(r[2]) && r.length === 6 && /^Y 2 renglones más/.test(r[5]), r);
  const b = N.proponer(d, { texto: 'La instalación va en 26 de 40 unidades, 65%, y seguimos.', id: 'm2' }, [{ tipo: 'avance', objetivo: '', datos: { hito: 'H99', avance: '65' }, cita: 'La instalación va en 26 de 40 unidades, 65%' }], 6, '');
  es('una entrega que no existe se pregunta', [b.buenas.length, b.malas.length, b.sueltas.length], [0, 0, 1]); si('con el dato y la pregunta', /65%/.test(b.sueltas[0]?.que) && /No encontré la entrega/.test(b.sueltas[0]?.pide), b.sueltas);
  es('con otro defecto se descarta', N.proponer(d, { texto: 'La instalación va bien.', id: 'm2' }, [{ tipo: 'avance', objetivo: '', datos: { hito: 'H99', avance: '65' }, cita: 'esto no lo dice el mensaje' }], 6, '').malas.length, 1);
  for (const t of ['Llevo tres semanas esperando. Voy a ir a la Condusef.', 'Asunto: Mi queja sobre el siniestro\nBuenas tardes', 'Si no contestan, lo publico en redes sociales.', 'Quiero cancelar mi póliza', 'Mi abogado los va a buscar.', 'Nadie me contesta desde el lunes']) si('es una queja: ' + t, N.quejaDeFuera(t));
  for (const t of ['La demanda de citas subió 10%.', 'Hoy hubo 12 quejas menos que ayer.', 'El área legal revisa el contrato.', 'Cancelamos la junta del jueves.', 'Hay que cambiar de proveedor.']) es('no es una queja: ' + t, N.quejaDeFuera(t), '');
});
con('datos de personas escritos con espacios o con arroba', () => {
  es('CURP con espacios', N.tapar('Su CURP: LETO 780412 HDFDMM 09, gracias'), 'Su CURP: [CURP], gracias'); es('RFC con guiones', N.tapar('RFC LETO-780412-AB3.'), 'RFC [RFC].'); es('RFC con espacios', N.tapar('RFC LETO 780412 1H0'), 'RFC [RFC]'); es('RFC pegado', N.tapar('leto780412ab3'), '[RFC]');
  es('correo con arroba escrita', N.tapar('Escríbeme. Soy tomas . ledesma (arroba) correo.example y contesto'), 'Escríbeme. Soy [correo] y contesto'); es('con at', N.tapar('t.ledesma [at] correo.example'), '[correo]'); es('con espacios', N.tapar('t.ledesma @ correo . example'), '[correo]'); es('con palabras', N.tapar('tomas arroba correo punto com'), '[correo]');
  for (const t of ['Pagamos 100 piezas @ 3.50 cada una.', 'Compró una arroba de café. Luego otra.', 'Se necesitan para 120112 pesos mas 100 en total', 'La póliza POL 120512 AB3 sigue abierta', 'El folio GNPM 120512 A1B se cerró', 'Subió de 120000 a 130500 por mes', 'Los 780412 medios 12', 'Nos vemos el 14 de mayo a las 10. Traigan el plan.', 'Costo: $900,000 en la semana 9', 'H7 va en 60% y la entrega es 2027-05-14']) es('no se tapa: ' + t, N.tapar(t), t);
});
con('el correo dice qué cambiaría cada propuesta', () => {
  const d = copia(faro), R = Object.values(d.riesgos).find(x => M.estadoEn(x, 6).estado === 'abierto'), S = Object.values(d.supuestos)[0], base = { semana: 6, cita: 'lo dijo el proveedor ayer', fuente: 'Correo' }, dice = p => N.renglonPropuesta({ ...base, ...p }, d);
  let t = dice({ tipo: 'riesgo_estado', objetivo: R.id, datos: { estado: 'materializado' } }); si('riesgo: antes y después', t.includes(R.riesgo.replace(/[.\s]+$/, '')) && /En vigilancia → Ya ocurrió\. «lo dijo/.test(t), t);
  t = dice({ tipo: 'supuesto_estado', objetivo: S.id, datos: { estado: 'roto' } }); si('supuesto: antes y después', / → Es falso\. «/.test(t), t);
  t = dice({ tipo: 'senal', objetivo: '', datos: { refs: [R.id], texto: 'el proveedor duda', sentido: 'en_contra' } }); si('señal: a qué toca y hacia dónde', t.includes(`«${M.nombresDe(d)[R.id]}»`) && /en contra del proyecto/.test(t), t);
  t = dice({ tipo: 'senal', objetivo: '', datos: { refs: [R.id], texto: 'x' } }); si('señal sin sentido: lo dice', /falta decir si es a favor o en contra/.test(t), t);
  t = dice({ tipo: 'cambio_nuevo', objetivo: '', datos: { solicitud: 'Abandono de llamadas', quien_pide: 'Marco', impacto_costo: 'Sube el techo a $900,000' } }); si('cambio: qué piden, quién y cuánto cuesta', /«Abandono de llamadas»; lo pide Marco; costo: Sube el techo a \$900,000\. «/.test(t), t);
  t = dice({ tipo: 'riesgo_nuevo', objetivo: '', datos: { riesgo: 'Lo dijo el proveedor ayer' } }); si('no repite la cita', (t.match(/proveedor/g) || []).length === 1, t);
});
con('dónde quedaron las palabras de un mensaje', () => {
  const d = copia(faro), R = Object.values(d.riesgos)[0], nota = 'Rebeca se va por su embarazo', otra = R.historia?.length || 0;
  d.propuestas = { X1: { id: 'X1', mensaje: 'm1', estado: 'aprobada', grupo: 'G1', tipo: 'riesgo_estado', datos: {}, cita: 'nos deja tres meses' }, X2: { id: 'X2', mensaje: 'm2', estado: 'aprobada', grupo: 'G2', cita: 'otra cosa distinta', datos: {} } };
  const antes = copia(R); R.historia = [...(R.historia || []), { semana: 6, estado: 'con_senales', nota }];
  d.historial = { h1: { id: 'h1', grupo: 'G1', coleccion: 'riesgos', objetivo: R.id, antes, despues: copia(R) } }; d.decisiones.D90 = { id: 'D90', semana: 6, decision: `Aprobar: ${nota}` };
  const z = N.huellas(d, 'm1'); es('encuentra el riesgo y la decisión que lo copió', z.quedan.map(x => x.id).sort(), ['D90', R.id].sort());
  const r = N.sinHuellas(d.riesgos[R.id], 'riesgos', R.id, z); es('solo cambia la nota', [r.riesgo, r.historia.length, r.historia.at(-1)], [antes.riesgo, otra + 1, { semana: 6, estado: 'con_senales', nota: 'Texto borrado' }]);
  es('y en la decisión', N.sinHuellas(d.decisiones.D90, 'decisiones', 'D90', z).decision, 'Aprobar: Texto borrado'); es('otro mensaje no arrastra nada', N.huellas(d, 'm2').quedan, []);
});
con('números chicos en una tabla: semanas solo si de verdad lo son', () => {
  const lee = t => N.reconocerTabla(t.split('\n').map(f => f.split('\t')))?.tipo ?? null;
  for (const t of ['Lo que nos puede pasar\tQué tan fácil pasa\tQué tan duro pega\nLos surtidores no van\t4\t4\nSe cae el sistema\t3\t4\nNo llega el equipo\t2\t5', 'Qué hay que hacer\tCuánto cuenta\tCómo va\nCurso\t10\t50\nManual\t20\t0', 'Preocupación\tA\tB\nLlueve\t1\t2\nHay huelga\t5\t5', 'Pendiente\tPuntos\tHoras\nLlamar\t3\t4\nVisitar\t5\t8', 'Asunto\tUrgencia\tEsfuerzo\tValor\nRenta\t1\t3\t5\nLuz\t2\t4\t6', 'Tema\tVotos\tLugar\nMenú\t12\t1\nSalón\t9\t2', 'Cosa\tEnero\tFebrero\nRenta\t4\t5\nAgua\t6\t7'])
    { es('no se lee como semanas: ' + t.split('\n')[0], lee(t), null); si('y se puede preguntar', N.columnasDe(t.split('\n').map(f => f.split('\t')))?.cols?.length >= 3); }
  for (const t of ['Indicador\t1\t2\nVentas\t10\t20', 'Indicador\tSemana 1\tSemana 2\nVentas\t10\t20', 'KPI\tS1\tS2\nVentas\t10\t20', '\t1\t2\nVentas\t10\t20', 'Lo que medimos\t1\t2\t3\nVentas\t10\t20\t30', 'Lo que medimos\tSem 4\tSem 5\nVentas\t10\t20', 'Métrica\t4\t6\nVentas\t10\t20', 'Reporte de ventas\t\t\nIndicador\t1\t2\nVentas\t10\t20', 'Indicadores\t1\t2\nVentas\t10\t20', 'Métricas\t1\t2\nVentas\t10\t20', 'KPIs\t3\t4\nVentas\t10\t20', 'Nombre\t1\t2\nVentas\t10\t20'])
    es('sí son semanas: ' + t.split('\n')[0], lee(t), 'mediciones');
});
con('¿qué es cada columna?: la torre propone, la persona dice y se recuerda', () => {
  const V = [['Folio', 'Cliente', 'Oportunidad', 'Vendedor', 'Etapa', 'Monto MXN', 'Probabilidad', 'Cierre esperado'], ['F-1', 'Hotel Sol', 'Renovación anual', 'Luis', 'Ganada', '120,000', '60%', '15/02/2027'], ['F-2', 'Clínica', 'Equipo nuevo', 'Marta', 'Negociación', '80,000', '60%', '28/02/2027']];
  es('sola no la reconoce', N.reconocerTabla(V), null);
  const c = N.columnasDe(V), de = t => c.cols.find(x => x.titulo === t);
  es('propone', ['folio', 'oportunidad', 'vendedor', 'etapa', 'cierre esperado', 'cliente', 'monto mxn', 'probabilidad'].map(t => de(t)?.campo), ['clave_externa', 'hito', 'dueno', 'estado', 'fecha', '', '', '']);
  const m = N.mapaDe('entregas', c.cols, { Ganada: 'hecho', 'Negociación': 'en_curso', Bloqueada: 'inventado' }), r = N.reconocerTabla(V, [m]);
  es('con lo dicho la lee', [r.tipo, r.filas.length, r.filas[0].hito, r.filas[0].estado_es], ['entregas', 2, 'Renovación anual', 'hecho']); si('un estado inventado no se guarda', !/inventado/.test(JSON.stringify(m)));
  es('con otro orden, igual', N.reconocerTabla(V.map(f => [...f].reverse()), [m])?.filas[1]?.hito, 'Equipo nuevo');
  es('sin una columna, igual', N.reconocerTabla(V.map(f => f.filter((_, i) => i !== 5)), [m])?.filas.length, 2);
  es('con un título arriba, igual', N.reconocerTabla([['Ventas de enero', '', '', '', '', '', '', ''], ...V], [m])?.filas.length, 2);
  es('otra tabla con una columna igual no toma prestado el mapa', N.reconocerTabla([['Oportunidad', 'Color', 'Forma'], ['x', 'rojo', 'y']], [m]), null);
  es('las tablas de siempre siguen igual', N.reconocerTabla([['Tarea', 'Estado'], ['Piloto', 'Hecho']], [m]).filas, N.reconocerTabla([['Tarea', 'Estado'], ['Piloto', 'Hecho']]).filas);
  for (const x of [null, 'x', 7, {}, [null], [{}], [{ tipo: 'nada', cols: {} }], [{ tipo: 'entregas' }], [{ tipo: 'entregas', cols: 'x' }]]) es('mapa roto: ' + JSON.stringify(x), N.reconocerTabla(V, x), null);
  const m2 = N.mapaDe('entregas', c.cols.map(x => ({ ...x, campo: x.titulo === 'cliente' ? 'hito' : '' }))), dos = N.recordarMapa([m], m2);
  es('decirlo otra vez reemplaza', dos.length, 1); es('y vale lo último', N.reconocerTabla(V, dos).filas[0].hito, 'Hotel Sol');
  let muchos = []; for (let i = 0; i < 20; i++) muchos = N.recordarMapa(muchos, { tipo: 'entregas', cols: { ['t' + i]: 'hito' } }); es('guarda las últimas doce', [muchos.length, Object.keys(muchos[0].cols)[0]], [12, 't19']);
  si('falta el nombre', /Falta decir qué columna es: /.test(N.revisarColumnas('entregas', ['estado', '']))); si('dos iguales', /Dos columnas dicen ser/.test(N.revisarColumnas('entregas', ['hito', 'estado', 'estado']))); es('varias sin usar no estorban', N.revisarColumnas('entregas', ['hito', '', '']), '');
  es('por otra entrada, igual', N.leerEntrada(JSON.stringify({ filas: V }), {}, [m]).tabla?.filas.length, 2);
});
console.log(`${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
