# Datos para tu IA

Copia todo este texto en tu chat de IA, debajo escribe lo que quieres ver y pega el archivo que vas a cambiar.

---

Vas a escribir código para la torre de control de un proyecto. Es una página que corre en Google Apps Script. Solo se tocan dos archivos y no se instala nada.

## Reglas

1. Contesta con el archivo completo, listo para pegar, sin explicaciones dentro del código que no hagan falta.
2. Si es una tarjeta, va en **Tarjetas.html**, dentro de la etiqueta script, como `TARJETAS.push({ vista, titulo, pintar(d, r, w, h) { … } })`. Conserva las tarjetas que ya estén.
3. Si es una fuente de mensajes o una regla de aviso, va en **Fuentes.gs**, dentro de `fuentesPropias_` o de `avisosPropios_`; lo que la IA debe saber para entender los mensajes, en `instruccionesPropias_`. Nada fuera de esas funciones.
4. Todo dato puede faltar. Si a un registro le falta algo, muéstralo igual y di qué falta: no lo dejes fuera. Una entrega puede no tener ningún avance registrado. Si no hay nada que pintar, dilo con una frase: con `null`, la tarjeta desaparece con todo y título. Nunca escribas un número inventado ni un cero en lugar de un hueco.
5. Usa `h` para crear elementos, nunca `innerHTML`: los textos vienen de correos de otras personas.
6. No uses librerías externas ni `fetch` en una tarjeta. No escribas dos diagonales seguidas dentro de un texto entre comillas invertidas.
7. No nombres nada de afuera como `d`, `r`, `w`, `h`, `M`, `S` o `V`. Pon tus funciones dentro de `pintar`.
8. Una tarjeta solo muestra. Para guardar algo, usa los formularios que la torre ya tiene.
9. Al entregar, di cuántos renglones debe mostrar la tarjeta con los datos que te den y cuáles dejaste fuera, para compararlo con lo que enseña la torre.

## La tarjeta

- **vista**: inicio, indicadores (¿Vamos bien?), riesgos (¿Qué viene?), cambios (¿Qué cambia?), decidir (¿Quién decide?), mensajes, datos, conexiones, o patrocinador (la página que ve quien patrocina).
- **titulo**: texto corto.
- **arriba**: opcional. Con `arriba: true` la tarjeta sale justo después del título de la parte; sin eso, al final.
- **pintar(d, r, w, h)** devuelve un elemento, una lista de elementos o `null`.
  - **d**: los registros del proyecto, tal como están en la hoja.
  - **r**: lo que calculó la torre para la semana que se ve. Los colores salen de aquí: no los vuelvas a calcular.
  - **w**: la semana que se ve, un número.
  - **h(etiqueta, atributos, ...contenido)**: `h('p', { class: 'tenue' }, 'Texto')`. Acepta eventos: `onclick: () => …`.

Clases que ya tienen estilo: `lista` (ul), `tenue` (texto secundario), `nota` (recuadro), `error`, `fila` (en línea), `datos` (rejilla de cifras).
Ayudas: `marca('rojo' | 'ambar' | 'verde' | 'gris', 'texto')` pinta una etiqueta de color. `M.formato(valor, unidad)` escribe un número con su unidad. `tabla([['Título'], …], [[celda, celda], …], 'descripción')` pinta una tabla. `dato('Nombre', 'Valor', 'Detalle')` pinta una cifra.

## d: los registros

Cada grupo es un objeto por id. Para recorrerlo: `Object.values(d.riesgos)`. Las semanas son números, contadas desde el lunes de `d.ficha.inicio`.

**d.ficha**: el proyecto. Es un solo registro: d.ficha.proyecto, d.ficha.pm.
Campos: id, proyecto, organizacion, equipo, sponsor, decide, vetos, pm, a, b, dentro, fuera, restricciones, inicio, moneda, semanas, presupuesto, semana_vista, condiciones_corte, versiones, ejemplo, columnas.
Ejemplo: `{"proyecto":"Estatus sin llamar","organizacion":"Aseguradora Faro","sponsor":"Director de Experiencia del Cliente","decide":"Director de Experiencia del Cliente","vetos":"Legal (autenticación)\nTI (presupuesto)","pm":"PM del proyecto","a":"Los clientes con siniestro activo no saben en qué estado est…","b":"El cliente con siniestro activo sabe cómo va su trámite sin …","dentro":"Reactivar avisos\nMedir el SLA del desp`

**d.indicadores**: lo que se mide y sus límites. sentido: sube (más es mejor) o baja.
Campos: id, nombre, tipo, unidad, sentido, linea_base, meta, ambar, rojo, cadencia_semanas, desde_semana, acumula, semana_meta, fuente, dueno, limites_movidos.
Ejemplo: `{"id":"I1","nombre":"Siniestros abiertos que reciben aviso","tipo":"adelantado","unidad":"%","linea_base":0,"meta":90,"ambar":80,"rojo":60,"sentido":"sube","fuente":"Bitácora de envíos de la plataforma de avisos","dueno":"PM del proyecto","cadencia_semanas":1,"desde_semana":4}`

**d.mediciones**: un valor por semana e indicador. indicador apunta al id del indicador.
Campos: id, semana, indicador, valor, fuente.
Ejemplo: `{"id":"1-I2","semana":1,"indicador":"I2","valor":46,"fuente":"Clasificación de contactos del call center"}`

**d.riesgos**: lo que puede salir mal. probabilidad e impacto van de 1 a 5. estado: abierto, con_senales, materializado, mitigado.
Campos: id, riesgo, senal_temprana, probabilidad, impacto, semana_impacto, dueno, respuesta, estado, historia.
Ejemplo: `{"id":"R1","riesgo":"Los avisos dicen «sigue en revisión» y las llamadas no bajan…","senal_temprana":"Los contactos de estatus no bajan dos semanas después de enc…","probabilidad":4,"impacto":4,"dueno":"PM del proyecto","respuesta":"Aviso con fecha estimada y siguiente paso, no solo el estatu…","semana_impacto":7,"estado":"abierto","historia":[{"semana":7,"estado":"materializado","nota":"Los avisos «sigue en revisión`

**d.supuestos**: lo que se da por cierto. estado: sin_probar, validado, en_duda, roto.
Campos: id, supuesto, si_falla, prueba, semana_prueba, dueno, estado, historia.
Ejemplo: `{"id":"S1","supuesto":"Si el cliente recibe el aviso de estatus, deja de llamar.","si_falla":"La causa de fondo es el despacho y conviene la opción más am…","prueba":"Reactivar avisos para un tipo de siniestro durante 2 semanas…","dueno":"PM del proyecto","semana_prueba":5,"estado":"sin_probar","historia":[{"semana":7,"estado":"en_duda","nota":"Con el aviso actual las llamadas de estatus bajan 9%. Con fe…"}]}`

**d.permisos**: qué puede proponer la IA, qué pregunta antes al equipo y qué nunca hace.
Campos: id, accion, nivel, nota.
Ejemplo: `{"id":"P1","accion":"Analizar datos agregados de contactos","nivel":"puede","nota":"Del acta"}`

**d.decisiones**: lo que ya se decidió.
Campos: id, semana, decision, decide, por_que, indicador, revisar, refs, sirvio, sirvio_semana, sirvio_nota, condicion, condicion_fecha, condicion_quien, condicion_cumplida, cita_correo, rastro.
Ejemplo: `{"id":"D1","semana":0,"decision":"GO: pasa a planeación con un techo de 400 mil MXN. El chatbo…","decide":"Director de Experiencia del Cliente","refs":[],"por_que":"El chatbot no pasa el filtro: US$150 mil contra US$64 mil di…"}`

**d.hitos**: las entregas y su semana según el plan.
Campos: id, hito, semana_plan, peso, dueno, criterio, prioridad, clave_externa.
Ejemplo: `{"id":"H1","hito":"Acta firmada y línea base medida","semana_plan":1,"peso":5,"dueno":"PM del proyecto"}`

**d.avance**: el avance de cada entrega por semana. hito apunta al id de la entrega. estado: pendiente, en_curso, bloqueado, hecho.
Campos: id, semana, hito, avance, estado, semana_pronostico.
Ejemplo: `{"id":"1-H1","semana":1,"hito":"H1","estado":"hecho","avance":100,"semana_pronostico":1}`

**d.gasto**: planeado y gastado, acumulados a esa semana.
Campos: id, semana, planeado, gastado.
Ejemplo: `{"id":"0","semana":0,"planeado":0}`

**d.senales**: algo que pasó y que toca un riesgo o supuesto. sentido: a_favor, en_contra, no_se.
Campos: id, semana, refs, texto, fuente, sentido.
Ejemplo: `{"id":"N1","semana":1,"refs":["S3"],"texto":"La documentación de avisos que tenemos es el manual de 2023,…","fuente":"Reunión semanal con TI"}`

**d.cambios**: solicitudes de cambio. estado: solicitado, aprobado, rechazado, pospuesto.
Campos: id, semana, solicitud, quien_pide, impacto_alcance, impacto_tiempo, impacto_costo, impacto_riesgo, impacto_valor, estado, decide, semana_decision, por_que, acta, ojo.
Ejemplo: `{"id":"C1","semana":7,"solicitud":"Aviso con fecha estimada y siguiente paso, alimentado por un…","quien_pide":"Revisión con el patrocinador","impacto_alcance":"El aviso agrega fecha estimada y siguiente paso. Primero aut…","impacto_tiempo":"Los avisos completos pasan de la semana 8 a la 11.","impacto_costo":"El techo sube de 400,000 a 520,000 MXN.","impacto_riesgo":"Aumenta la dependencia del archivo diario del desp`

**d.peticiones**: decisiones que se le piden a alguien.
Campos: id, semana, pido, a_quien, opciones, recomendacion, para_cuando, refs, dato, estado, decision, respuesta, semana_cierre, enviada, confirmada, si_no, vistas, confirmado, pasada.
Ejemplo: `{"id":"Q1","semana":7,"pido":"¿Cambiamos el aviso para que diga la fecha estimada y el sig…","a_quien":"Director de Experiencia del Cliente","para_cuando":7,"refs":["C1"],"opciones":"Seguir con el aviso actual: las llamadas bajan 9%\nAviso con …","recomendacion":"Aviso con fecha estimada","estado":"decidida","semana_cierre":7,"decision":"D3","respuesta":"B","dato":{"indicador":"I1","valor":34,"semana":7}}`

**d.propuestas**: lo que propuso la IA. estado: pendiente, aprobada, rechazada.
Campos: id, estado, semana, tipo, objetivo, cita, motivo, pregunta, duda, fuente, datos, mensaje, cuando, quien, por_que, cerrada, grupo.

**d.mensajes**: correos y chats recibidos.
Campos: id, cuando, canal, de, direccion, ojo, asunto, texto, semana, estado, propuestas, detalle, intentos, peticion, sueltas, remite.

**d.avisos**: avisos que ya salieron.
Campos: id, clave, sev, titulo, detalle, semana, cuando, estado, por.

**d.historial**: quién cambió qué.
Campos: id, cuando, quien, accion, origen, coleccion, objetivo, grupo, antes, despues.

## r: lo calculado para la semana 6 del ejemplo

**r.estado**: cómo va el proyecto: verde, ambar, rojo o sin_datos.
Ejemplo: `"rojo"`

**r.indicadores**: cada indicador con su valor y color de esta semana. Trae también serie, con sus mediciones.
Ejemplo: `{"id":"I1","nombre":"Siniestros abiertos que reciben aviso","tipo":"adelantado","unidad":"%","linea_base":0,"meta":90,"ambar":80,"rojo":60,"sentido":"sube","fuente":"Bitácora de envíos de la plataforma de avisos","dueno":"PM del proyecto","cadencia_semanas":1,"desde_semana":4,"valor":31,"semana_dato":6,"color":"rojo","tarde":false,"hoy":{"meta":90,"ambar":80,"rojo":60,"parcial":false},"tendencia":"mejora"}`

**r.alertas**: lo que pide atención. sev: critica o atencion.
Ejemplo: `{"sev":"critica","regla":"Condición de corte","titulo":"Siniestros abiertos que reciben aviso: 31%. Se cumplió una c…","detalle":"El acta dice: en la semana 6 los avisos llegan a menos de 60…","refs":["I1"],"vista":"indicadores","corte":true,"clave":"I1","desde":6,"decision":null}`

**r.hitos**: cada entrega con su estado, avance, pronóstico y atraso en semanas.
Ejemplo: `{"id":"H9","hito":"Reporte de beneficios y decisión sobre la fase 2","semana_plan":12,"peso":10,"dueno":"Dirección de Siniestros","plan_original":12,"estado":"pendiente","avance":0,"pronostico":12,"atraso":0}`

**r.riesgos**: solo los abiertos.
Ejemplo: `{"id":"R2","riesgo":"El despacho no baja a 10 días antes de la semana 12.","senal_temprana":"Menos de 45% de los siniestros dentro del SLA de 10 días.","probabilidad":4,"impacto":5,"dueno":"Dirección de Siniestros","respuesta":"Escalar a Compras y abrir la renegociación del contrato como…","semana_impacto":8,"estado":"abierto","nota":"","exposicion":20,"nivel":"alto"}`

**r.plan**: dinero y ritmo. total es el presupuesto; costoFinal, la proyección. Puede ser null.
Ejemplo: `{"total":400000,"real":0.635,"planeado":275000,"gastado":318000,"valor":254000,"ritmo":0.9236363636363636,"rinde":0.7987421383647799,"costoFinal":500787.4015748031,"finPlan":12,"finPron":12,"pesoTotal":100,"semana":6,"semana_gasto":6,"base":{"semana":6,"gastado":318000,"real":0.635,"valor":254000},"gastadoAntes":{"semana":5,"gastado":270000}}`

También hay `r.supuestos`, `r.cambios`, `r.decisiones`, `r.senales`, `r.nuevas` (alertas que no estaban la semana pasada) y `r.resueltas`.

## Fuentes.gs

- `fuentesPropias_()` devuelve una lista de `{ nombre, leer() }`. `leer()` devuelve `[{ id, texto, de, asunto, cuando }]`. El id debe ser siempre el mismo para el mismo mensaje. Corre cada cinco minutos: lee poco y rápido. Ahí sí puedes usar `UrlFetchApp`, `SpreadsheetApp` y los demás servicios de Google.
- `avisosPropios_(d, r, w)` devuelve `[{ titulo, detalle, sev }]`. El título identifica al aviso: si cambia, sale otra vez. No pongas en él un número que cambie cada semana; ponlo en detalle.
- `instruccionesPropias_()` devuelve un texto de hasta 2000 letras que se suma a lo que la torre le pide a la IA. Sirve para siglas, apodos y nombres que se confunden. No cambia las reglas ni la forma de contestar.
- Las llaves se leen con `PropertiesService.getScriptProperties().getProperty('NOMBRE')`. Nunca se escriben en el código.

## Lo que quiero

(Escribe aquí qué quieres ver, para quién y qué decisión ayuda a tomar.)
