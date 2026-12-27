// Prueba el núcleo solo, sin Google: node pruebas/nucleo.js
const fs = require('fs'), path = require('path'), lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { M, N } = new Function(lee('../torre/partes/motor.js') + lee('partes/nucleo.js') + ';return {M:Motor,N:Nucleo}')();
const faro = JSON.parse(lee('../torre/ejemplo-faro.json')).datos, copia = x => JSON.parse(JSON.stringify(x));
let bien = 0, mal = 0;
const es = (que, sale, espera = true) => { const a = JSON.stringify(sale), b = JSON.stringify(espera); if (a === b) bien++; else { mal++; console.log('FALLA', que, '\n   sale  ', a?.slice(0, 400), '\n   espera', b?.slice(0, 400)); } };
const si = (que, v, nota) => { if (v) bien++; else { mal++; console.log('FALLA', que, nota ? '\n   ' + String(nota).slice(0, 600) : ''); } };
const con = (que, f) => { try { f(); } catch (e) { mal++; console.log('FALLA', que, e.stack.split('\n').slice(0, 3).join(' | ')); } };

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
  si('sin cambios, esa frase sí puede salir', !!N.revisarResumen('El proyecto sigue igual que antes. No hubo cambios ni decisiones esta semana.', { ...h1, cambio: [] }));
  const a = N.hechosDeLaSemana(faro, 6), previo = { semana: 6, renglones: a.renglones }, b = N.hechosDeLaSemana(faro, 6, previo);
  si('el mismo correo no se repite: dice que nada cambió', /sin cambios desde el correo anterior/.test(b.titulo) && /No cambió nada/.test(N.entradaFija(b)) && /semana 7/.test(N.entradaFija(b)), b.titulo);
  const e = copia(faro); e.gasto['6'].gastado += 10000; e.cambios.C9 = { id: 'C9', semana: 6, solicitud: 'Agregar Autos Plus', estado: 'rechazado', semana_decision: 6 }; const c = N.hechosDeLaSemana(e, 6, previo);
  si('lo nuevo desde el correo anterior va primero', /nuevo desde el correo anterior/.test(c.bloques[0].q) && /328,000/.test(c.bloques[0].r.join(' ')) && /Solicitud rechazada: Agregar Autos Plus/.test(c.bloques[0].r.join(' ')), c.bloques[0]);
  si('en otra semana se compara con la semana pasada', N.hechosDeLaSemana(faro, 7, previo).bloques[0].q === 'Qué cambió desde la semana pasada');
  const s = { ficha: { proyecto: 'X', semanas: 10 }, indicadores: { I1: { id: 'I1', nombre: 'Altas', sentido: 'sube', linea_base: 0, meta: 100, ambar: 80, rojo: 60, acumula: 'si', semana_meta: 10 } }, mediciones: { '3-I1': { semana: 3, indicador: 'I1', valor: 30 }, '4-I1': { semana: 4, indicador: 'I1', valor: 32 } }, hitos: { H1: { id: 'H1', hito: 'Tablero', semana_plan: null } } };
  const t = N.enTexto(N.hechosDeLaSemana(s, 4)); si('lo acumulado se compara con lo de esa semana', /Altas: 32 \(antes 30, avanzó menos de lo que tocaba; tocaba 40 en la semana 4; meta final 100\)/.test(t), t); si('una entrega sin semana se dice', /Tablero: todavía sin semana en el plan\./.test(t) && !/undefined|null/.test(t), t);
  const m = N.mensajesPropios('Bitácora de visitas', [{ texto: 'hola', de: 'Ana' }]).bien[0]; es('la fuente propia conserva su nombre', m.canal, 'Bitácora de visitas');
  const cor = N.correoCiclo(faro, 6, { nuevos: [], propuestas: [{ tipo: 'riesgo', objetivo: 'R1', datos: {}, semana: 6, cita: 'Dicen que se van', fuente: 'Correo' }], enlace: 'https://x' }).texto; si('un solo punto antes de la cita', !/[^.]\.\.(?!\.)/.test(cor), cor);
  const q = copia(faro), r = N.importar(q, N.reconocerTabla(N.leerTabla('Riesgo\tProbabilidad\tImpacto\nSe cae el proveedor\tMedia\tAlto')), 6), dudas = JSON.stringify(r.dudas || r); si('las dos palabras del riesgo se dicen', /probabilidad «Media» e impacto «Alto»/.test(dudas), dudas);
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
console.log(`${bien} bien · ${mal} fallas`); process.exit(mal ? 1 : 0);
