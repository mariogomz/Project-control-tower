# Diseño de las seis sesiones

Manda sobre las láminas y los guiones. Cada sesión dura 120 minutos y termina con algo que se puede abrir y usar.

## Las dos cosas que se aprenden

1. **Inteligencia de proyecto.** Cada semana la torre contesta cuatro preguntas: ¿vamos bien?, ¿qué viene?, ¿qué cambia? y ¿quién decide? Si todo sigue en tolerancia, nadie escala.
2. **Construir con Claude Code.** Un hábito por sesión, en este orden: entrevista y especificación → verificar → proponer sin decidir → una tarjeta propia → reiniciar y preguntar qué faltaba → convertir lo repetido en skill.

Las dos se enseñan juntas: la pregunta del día da la razón para usar el hábito del día.

## La decisión que ordena todo: la torre completa nace en la primera sesión

El equipo contesta la entrevista, abre una sesión nueva y lanza una sola construcción. En nuestras pruebas la construcción completa tardó entre 13 y 18 minutos (ver `../pruebas/RESULTADOS.md`). En la sesión 1 hay 33 minutos entre lanzar y abrir: los ocupan el invitado, la pausa y un tema. Nadie mira una barra de progreso.

Las sesiones 2 a 6 no «construyen lo que falta»: usan la torre con datos del equipo, encuentran qué no sirve, la corrigen y le agregan lo suyo.

**Si la construcción no terminó en la sesión 1:** el equipo sigue con la torre terminada del curso, carga ahí sus datos y, de tarea, construye por partes (`/construir indicadores`, `riesgos`, `cambios`, `decidir`, `mensajes`; unos 5 a 10 minutos cada una). El respaldo pasa de una torre a otra sin perder nada.

## Reglas de ritmo

- Nadie escucha más de 12 minutos seguidos. Cada 10–12 cambia el modo: ver, votar en el chat, escribir, hablar, construir.
- **Claude construye, ustedes deciden.** Cada espera de Claude tiene una tarea humana escrita: poner límites, elegir a quién se le pide, inventar la pregunta incómoda del patrocinador.
- Una sola persona maneja Claude en cada equipo. El puesto rota cada sesión para que todas las personas lo hagan.
- Puestos: **Piloto** (comparte pantalla y escribe a Claude), **Datos** (dice los números y de dónde salen), **Patrocinador** (hace la pregunta incómoda y juzga si se entiende), **Reloj** (lleva el tiempo y la lista de control). Si son cinco, dos personas en Datos.
- Cada actividad trae tres rutas: **la base** (todos), **si vas atrás** (qué saltar o qué usar ya hecho) y **si ya terminaste** (un reto útil, no relleno).
- Cada sesión abre con las cuatro preguntas y la de hoy encendida, y cierra contestándola en voz alta con la torre del equipo.
- Toda demo en vivo tiene respaldo: la torre terminada abierta en otra pestaña.
- Vocabulario fijo. **Meta:** a dónde quiero llegar. **Tolerancia:** cuánto puedo desviarme sin avisar. **Límite:** el número donde cambia el color. **Lo que no debe empeorar:** el guardrail. No usar «umbral» como cuarta palabra.
- La IA propone; una persona decide. Frase que se repite: «Tú decides: la IA solo propone».

## Antes de la primera sesión (30 minutos por equipo)

1. Una persona instala la app de Claude en su computadora y entra con la cuenta del curso.
2. Descomprime la carpeta de arranque, la abre en la pestaña Code y acepta confiar en ella.
3. Escribe: «¿Qué puedo hacer en esta carpeta?». Si contesta sobre la torre, está listo.
4. Pone el bloque POS del Módulo 1 en `datos/`.
5. Manda captura al grupo. Quien no lo logre entra a la hora de ayuda antes de la sesión.

## Sesión 1 · 18 ene · La torre abre

**Al terminar:** la torre del equipo abre con su proyecto adentro y una tolerancia escrita.
**Hábito:** que Claude te entreviste, escriba la especificación y construya en una sesión nueva.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Bienvenida | 5 | En el chat: el último reporte que hiciste y nadie leyó. |
| mapa | Mapa del módulo | 5 | Seis sesiones, seis entregas. Quién ya tiene la carpeta lista. |
| preguntas | Las cuatro preguntas | 12 | Faro, semana 6, en vivo. El grupo vota si va bien antes de ver el color. |
| como | Cómo trabaja Claude | 8 | Entrevista en vivo: dos preguntas y se abre la hoja que escribió Claude. |
| entrevista | Actividad: la entrevista | 18 | manos · Claude pregunta. El equipo contesta y corrige lo que entendió mal. |
| lanzar | Lanzar la construcción | 4 | manos · Sesión nueva y un solo mensaje. Todos al mismo tiempo. |
| invitado | Invitado | 20 | La mano en alto: un proyecto real, semana por semana. Cada quien levanta la mano cuando habría avisado. Claude construye mientras. |
| pausa | Pausa | 5 | Break de cinco minutos. |
| tolerancia | Qué significa ir bien | 8 | Meta y tolerancia, con el ejemplo de Faro: 90, 80 y 60. |
| abrir | Actividad: ábrela y pruébala | 25 | manos · A la de tres, todas las torres se abren al mismo tiempo. Traer el proyecto, escribir una tolerancia, cruzarla a propósito y descargar el respaldo. |
| compartir | Un equipo comparte | 5 | Contesta ¿vamos bien? en voz alta, con su torre. |
| cierre | Ideas y tarea | 5 | Tres ideas y 30 minutos de tarea. |

**Tarea (30 min):** el dato real de dos indicadores, con su fuente, y la entrega de la torre al siguiente Piloto. Quien no terminó de construir, construye por partes.
**Si no hay invitado:** la persona que da la clase lee la historia de reserva del guion y dice que es un caso inventado. El bloque no se quita: es el tiempo de Claude.

## Sesión 2 · 20 ene · ¿Vamos bien?

**Al terminar:** tres indicadores con límites y fuente; al cruzar un límite cambian solos el color, el estado y el inicio.
**Hábito:** dale a Claude cómo revisar su trabajo y trata el primer resultado como borrador.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | Un dato sin contexto en pantalla: ¿es bueno? El grupo vota y descubre que falta la meta. |
| repaso | De la sesión pasada a hoy | 5 | Quién recibió la torre, quién la pudo abrir y quién trae dato real. Objetivos y agenda. |
| indicadores | Un número que decide | 12 | Línea base, meta, tolerancia y límites en Faro. Antes del minuto 20, cada persona escribe su primer límite. Adelantado, rezagado y lo que no debe empeorar. |
| verificar | Que Claude lo pruebe | 8 | En vivo: se cruza un límite en Faro y cambian color, estado e inicio. Luego se le pide a Claude que lo pruebe como persona. |
| tus-indicadores | Actividad: tus tres indicadores | 28 | manos · Una ficha completa y dos con cinco campos, captura en la torre y cruce de un límite a propósito. |
| compartir | Un equipo comparte | 5 | Un equipo cruza su límite frente al grupo y dice qué decisión dispara. |
| pausa | Pausa | 5 | Cámaras apagadas. |
| enganan | Números que engañan | 8 | Tres casos de Faro: dato viejo, promedio que esconde y meta sin línea base. Cada equipo le hace las tres preguntas a un número suyo. |
| borrador | El primer resultado es un borrador | 6 | Treinta segundos como patrocinador y luego /critica en vivo. |
| critica | Actividad: critica y corrige | 26 | manos · Pedir la crítica, elegir dos hallazgos, corregir y volver a probar. |
| micro | Micro abierto | 7 | Preguntas del grupo. Es lo primero que se corta si la actividad se alarga. |
| cierre | Ideas y tarea | 5 | Tres ideas, respuesta en voz alta a ¿vamos bien?, tarea y entrega de la torre. |

**Tarea (30 min):** entre todos: datos de dos semanas, o los que haya, y los campos que faltan de los tres indicadores. Cada persona: tres cosas que podrían salir mal en el proyecto y un mensaje propio a Claude sobre una de ellas, pegado en el grupo del equipo. Entregar la torre a quien será Piloto la próxima clase.

## Sesión 3 · 25 ene · ¿Qué viene?

**Al terminar:** tres riesgos con señal temprana, dueño y respuesta; una propuesta de Claude revisada y aprobada o rechazada.
**Hábito:** Claude lee y propone; tú compruebas la cita y decides. Lo que no se puede deshacer se bloquea.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | Chat de entrada con la tarea: algo que podría salir mal. Hoy se enciende ¿Qué viene? |
| repaso | ¿Vamos bien? con sus datos | 5 | Cada equipo contesta en el chat con un indicador, su color y su fuente. Objetivos y agenda. |
| riesgo | Del bloqueo al riesgo | 12 | Bloqueo ya pasó, riesgo puede pasar, la señal avisa antes. Votación y demo de Faro, semanas 6 y 7. |
| tus-riesgos | Actividad: tus tres riesgos | 25 | manos · Escribir tres riesgos, que Claude cuestione las señales y registrarlos en la torre. |
| escalar | Escalar por excepción | 8 | Se escala cuando se prevé salir de tolerancia, no cuando ya salió. Faro, semana 4. Cada equipo escribe su aviso en una frase. |
| pausa | Pausa | 5 | Cámaras apagadas |
| propone | La IA lee y propone | 10 | En vivo con el correo del Despacho Ríos: mensaje, propuesta, cita, decisión. Una cita falsa no entra. |
| mensaje | Actividad: lee un mensaje y decide | 28 | manos · Ronda 1 con la minuta de Faro, en la carpeta de rescate. No anunciar lo que trae. Ronda 2 con un mensaje propio y /semana. |
| compartir | Un equipo comparte | 7 | Se revela la trampa de la minuta: quién la vio y qué habría pasado. |
| micro | Micro abierto | 10 | Preguntas del grupo y ¿Qué viene? en voz alta. Aquí se recorta si algo se alargó. |
| cierre | Ideas y tarea | 5 | Tres ideas y la tarea para el miércoles |

**Tarea (30 min):** un cambio que alguien ya pidió en su proyecto: qué pide y quién lo pide.

## Sesión 4 · 27 ene · ¿Qué cambia?

**Al terminar:** un cambio con impactos y decisión (el acta cambia de versión solo si sale del margen) y la primera tarjeta propia construida.
**Hábito:** di el resultado y la razón, no los pasos; mira el plan antes de construir; enseña en vez de describir.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | Chat de entrada: el cambio que se coló. Hoy se enciende ¿Qué cambia? |
| repaso | ¿Qué viene? con sus datos | 5 | Un equipo contesta con su torre. Objetivos, agenda y puestos. |
| acta | El acta viva | 12 | Ningún cambio sin decisión; versión nueva solo si sale del margen. Demo de Faro, semana 8. |
| cambio | Actividad: un cambio de principio a fin | 25 | manos · Registrar la solicitud, medir cinco impactos, decidir y ver si el acta cambia de versión. |
| compartir | Un equipo comparte | 5 | Un cambio en dos minutos y la dirección contesta en el chat. |
| pausa | Pausa | 5 | Cámaras apagadas. |
| autoridad | Tu tarjeta en papel | 8 | Vuelven del descanso dibujando. Después, hasta dónde llega la IA antes de pedirle que construya. |
| tarjeta-demo | Una tarjeta que cambia una decisión | 10 | El filtro: ¿qué decisión cambia? En vivo, Claude construye uno de los dibujos del grupo. |
| tarjeta | Actividad: tu primera tarjeta | 32 | manos · Mientras Claude construye, el equipo llena sus permisos y prepara el dato de prueba. |
| micro | La galería | 8 | Las seis tarjetas, un minuto cada una: el grupo adivina qué decisión cambia. Aquí se recorta si algo se alargó. |
| cierre | Ideas y tarea | 5 | ¿Qué cambia? en voz alta, tres ideas y la tarea. |

**Tarea (30 min):** usar la tarjeta con un dato real y anotar qué no sirvió. Quitar el ensayo y entregar la torre a quien será Piloto el lunes.

## Sesión 5 · 1 feb · ¿Quién decide?

**Al terminar:** una petición con fecha, opciones y recomendación; otra persona entiende la vista del patrocinador en 30 segundos.
**Hábito:** a la segunda corrección que no sirve, sesión nueva; pregunta qué le faltaba saber y guárdalo.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | Bienvenida, la pregunta de hoy y la agenda |
| repaso | ¿Qué cambia? con sus datos | 5 | Dos equipos cuentan qué pasó al usar su tarjeta con un dato real |
| peticion | De estatus a decisión | 12 | Faro, semana 6: falta pedir una decisión. El grupo la escribe; se compara con la semana 7 |
| pedir | Actividad: pide una decisión y ensaya la respuesta | 28 | manos · Cada equipo escribe su petición, la ve como patrocinador y ensaya la respuesta con letra |
| verde | Verde que no es verde | 8 | Avisos en 94% y quejas subiendo. Luego cada equipo intenta un verde que no merece |
| pausa | Pausa | 5 | Break |
| reiniciar | Dos intentos y sesión nueva | 8 | En vivo: qué te faltaba saber, guardado en MEMORIA.md |
| treinta | Actividad: treinta segundos | 30 | manos · Otro equipo lee la pantalla sin explicación; se corrige lo que no entendió y el mismo equipo vuelve a leer |
| micro | Micro abierto | 9 | Dos equipos, y un tercero si alcanza, cuentan qué entendió el otro; todos contestan quién decide |
| falto | Qué nos faltaba decirle | 5 | Cada equipo escribe una regla |
| cierre | La petición sale, y tarea | 5 | La petición sale esta noche a un jefe real; la tarea y lo que sigue |

**Tarea (30 min):** traer la letra del jefe al que le mandaron la petición esa noche, juntar de dos a tres mensajes reales sin datos personales y entregar la torre al siguiente Piloto.

## Sesión 6 · 3 feb · Una semana real

**Al terminar:** una semana completa cerrada con mensajes reales, una receta propia probada por otra persona y una decisión contestada por alguien de fuera.
**Hábito:** lo que repites se vuelve skill.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | La torre cambia de manos y abre. Qué cambió en su forma de dar seguimiento. |
| repaso | ¿Quién decide? con sus datos | 5 | Con qué letra contestó su patrocinador. Objetivos, agenda y puestos. |
| aprender | ¿Sirvió la decisión? | 10 | Faro, semana 7 contra semana 12, en vivo. Mejoró no siempre quiere decir que fue por eso. |
| skill | De procedimiento a skill | 8 | En vivo: /semana lee una minuta de Faro y prepara propuestas. |
| semana | Actividad: una semana completa | 35 | manos · Un mensaje, sus propuestas, la petición y una decisión con fecha de revisión. |
| pausa | Pausa | 5 | Break de cinco minutos. |
| receta | Actividad: su propia receta | 15 | manos · Algo que el equipo repite cada semana se vuelve skill. Otra persona la usa en una sesión nueva. |
| silla | La silla de quien decide | 21 | Alguien de fuera contesta con una letra a los seis equipos. Sin invitado, contesta otro equipo ante todos. |
| metodo | Tu método | 7 | Siete pasos y «Mi siguiente problema es…». |
| lunes | El próximo lunes | 3.5 | Quién cierra la semana, la tarea y la encuesta por correo. El War Room va aparte. |
| cierre | Aplauso y foto | 5.5 | Un aplauso con nombre y la foto. |

**Tarea:** Lunes 8 de febrero: cerrar la semana real con la torre, usarla en la reunión del proyecto y mandar al grupo la petición, o la frase «esta semana no pedimos nada».

## Minutos con las manos en la torre

47 + 54 + 53 + 57 + 58 + 50 = **319**. El guion anterior tenía 317, pero solo 57 eran construir con un agente.

## Planes de respaldo

| Si pasa esto | Se hace esto |
|---|---|
| Claude no contesta o se acabó el uso de la cuenta | Torre terminada del curso + respaldo del equipo; la construcción queda de tarea |
| Una torre se rompió | `/rewind` o volver al último respaldo; máximo 5 minutos |
| Un equipo no trae datos | Usa Faro con el mismo ejercicio; captura los suyos de tarea |
| Falta la persona que tiene la app | Otra persona abre la carpeta y trae el respaldo |
| La actividad se alarga | Se corta el micro abierto, nunca la pausa ni el cierre |

## Revisión 1: lo que cambió después de la clase simulada

Tres equipos, tres estudiantes sueltos y una persona que da la clase recorrieron las seis sesiones. Dejaron 193 hallazgos. Estas decisiones mandan sobre todo lo anterior.

### Quien da la clase no trabaja de memoria

- Cada sesión abre con `preparar`: lista numerada y corta. Qué pestañas, en qué semana, con qué archivo, y qué conversación de reserva.
- Cada lámina con demo, salas, encuesta o pausa lleva `operacion`: lo que hace la persona de operación (salas, reloj, qué manda y cuándo).
- Todo texto que se pega va completo en `chat`, en la lámina donde se manda. Prohibido «el texto de tus notas». El programa arma con eso la hoja de operación.
- Las salas se avisan con «Anuncio a todas las salas»: el chat general no llega a las salas.
- Visitas: quien da la clase pasa por las salas 1 a 3 y operación por las 4 a 6. En la segunda actividad se cambian.

### El equipo no pierde el hilo dentro de la sala

- Cada actividad tiene una **hoja de sala**, una imagen vertical que se lee en el teléfono. El programa la arma con las rondas, así que las rondas deben entenderse solas. Se manda 30 segundos antes de abrir salas.
- Orden de ayuda, igual siempre: 1) la hoja de sala, 2) preguntarle a Claude «¿qué me falta?», 3) pedir ayuda en Zoom. **Dos minutos atorados y pasan a la carpeta de rescate.**
- **Carpeta de rescate:** una carpeta igual a la de arranque con la torre ya construida. Acepta su respaldo y todas las órdenes (`/tarjeta`, `/critica`, `/semana`). Es para quien no terminó o rompió la suya. La torre del curso con Faro es la de las demostraciones; nadie carga ahí sus datos.
- El puesto de Piloto cambia en cada sesión, obligatorio. **Entrega de la torre**, tres pasos: 1) quien la tuvo descarga el respaldo y manda la carpeta completa, comprimida; 2) quien la recibe la descomprime y la abre en la app; 3) trae el respaldo en Datos y comprueba que se ve el nombre del proyecto. Se hace de tarea y se comprueba en 3 minutos al llegar.
- Hay dos personas que saben abrirla: Piloto de hoy y Piloto de la próxima. La segunda sigue los pasos en su equipo si tiene cuenta.
- Cada ronda deja algo escrito de cada puesto. Nadie mira tres minutos a otra persona teclear.
- El respaldo viaja siempre igual: **navegador → descarga → carpeta `datos/`**. Claude lee la carpeta, no la página. Si no se movió el archivo, Claude lee datos viejos.
- Si Claude termina antes (entre 3 segundos y 4 minutos es lo normal), hay **segunda vuelta** escrita: otra persona maneja y se repite con otro caso.
- Antes de leer la respuesta de Claude, el equipo **apuesta**: escribe la suya. Después compara.

### Una sola regla para escalar

«Si está dentro y se prevé que siga dentro, lo resuelve el equipo. Si salió o se prevé que salga, se pide una decisión.» Con esas palabras en las sesiones 3, 5 y 6.

### Un hilo para las seis sesiones

Faro, semana 6: debían ir en al menos 60% y van en 31%. La sesión 1 muestra el problema, la 2 pone el límite, la 3 busca la señal que avisó tarde, la 4 mide el cambio, la 5 pide la decisión y la 6 revisa si sirvió.

### Atención

- Después de la pausa se hace algo con las manos o con la voz antes de 8 minutos.
- Cada bloque de más de 5 minutos hablados trae una apuesta, un voto o algo que escribir.
- Cada sesión tiene un reto real para quien ya sabe, y una frase de rescate para quien llega tarde a Faro («Faro es una aseguradora inventada; sus clientes llaman porque no saben en qué va su siniestro»).

### Proyectos que apenas empiezan

- Un proyecto sin dato **no inventa uno**. Se prueba el límite con un dato de prueba, se dice en voz alta «es prueba» y se borra con «Borrar».
- La torre muestra gris y «Todavía no se puede saber» mientras falte el dato, la meta o los límites, o mientras los límites aún no cuenten.
- Si el primer dato real ya cae en rojo, el límite no se mueve. Se usa «Los límites cuentan desde la semana…» y se dice qué se espera a media carrera.
- Si se cruza el límite y no cambia el color, casi siempre es porque los límites aún no cuentan: para la prueba se pone la semana actual y luego se regresa.

## Revisión 2: lo que cambió después de la segunda crítica

Cinco personas nuevas (una novata que construyó de verdad, un escéptico de banca, una avanzada, una instructora
sustituta y una diseñadora de talleres). La lista completa está en `pruebas/SEGUNDA-CRITICA.md`. Lo que sigue manda
sobre todo lo anterior de este documento.

### Reglas de la torre (las mismas en la del curso, la de rescate y `referencia/reglas.md`)

1. Mismos conteos con los mismos datos. Las dos torres dan el mismo color y el mismo número de asuntos críticos en Faro.
2. Costo previsto mayor que el techo es crítico.
3. «Esta semana no necesitamos nada de ti» sale solo si no hay petición abierta, ni crítico, ni entrega atrasada, ni costo
   previsto arriba del techo, ni indicador en rojo. Si hay algo y nadie ha pedido nada: «Todavía no te pedimos nada.
   Vigilamos N asuntos», con la lista a la vista.
4. Un riesgo «Con señales» se dice en ¿Qué viene?: «1 riesgo da señales». Nunca «Nada avisa todavía».
5. Un riesgo de impacto 5 nunca es menor que medio.
6. «Por confirmar» en un impacto cuenta como vacío: «Aprobar» sigue apagado y dice qué falta. Escribir «No cambia» sí vale.
7. Al aprobar un cambio se pregunta «¿Cabe en el margen del equipo?». Si cabe, queda la decisión y no nace otra versión
   del acta. Si no cabe, sí. Ningún cambio sin decisión, quepa o no.
8. Mover una meta o un límite se ve en «Qué cambió esta semana»: «Se movió un límite: rojo de 60 a 20. Sin decisión
   registrada», o con la decisión si la hay.
9. El respaldo guarda la semana en pantalla (campo opcional `semana`; un respaldo sin él sigue abriendo).
10. En la vista del patrocinador: estado, petición con opciones y después las cuatro preguntas.
11. Las cuatro preguntas se ven al abrir en una laptop de 1366 por 650, sin bajar.

### Clase

- En sala solo se usa la torre del equipo o la de rescate. La torre del curso la maneja quien da la clase.
- Todo botón que se dicte existe con ese nombre en la torre de rescate. «Sesión nueva» siempre, nunca «conversación nueva».
- A la mitad de cada ronda con Claude cambia quien escribe.
- Los datos que faltan por llenar (enlaces, nombres de botones de la app, fechas) viven en un solo archivo,
  `sesiones/fuente/enlaces.yaml`; armar.py los pone en su lugar y dice cuáles faltan.
- La diagonal: «/construir es una skill: instrucciones guardadas en su carpeta, que Claude sigue cada vez que las llaman».

### Las ocho ideas, y de dónde sale el tiempo

| Sesión | Entra | Sale |
|---|---|---|
| 1 | La mano en alto: la historia invitada va por semanas y cada quien levanta la mano cuando habría avisado | El formato libre |
| 1 | A la de tres: seis torres se abren al mismo tiempo ante todos, con la de rescate lista | Láminas 30 y 31 |
| 3 | La segunda vuelta usa `/semana` con un mensaje propio | La segunda vuelta de copiar y pegar |
| 4 | Volver del descanso dibujando; la demo construye un dibujo de los equipos; galería de las seis tarjetas | Láminas 18, 20, 30 y 31 |
| 5 | Engaña a tu torre: cuatro minutos para lograr un verde que no merece | Dos de los tres ejemplos explicados |
| 5 | El mismo lector vuelve a leer la versión corregida; esa noche la petición sale a un jefe real, en PDF | Un acomodo de salas y el primer encargo de la tarea |
| 6 | Tu propia receta: cada equipo convierte en skill algo que repite cada semana | Dos de las tres reglas |
| 6 | La silla de quien decide: alguien de fuera que aprueba dinero contesta con una letra a los seis equipos. Si no hay invitado, contesta otro equipo ante todos | La muestra en tres salas; la encuesta va por correo |
| 6 | La tarjeta del método: siete pasos y «Mi siguiente problema es…» | Pendientes después del aplauso |

## Contrato de la torre (lo que las láminas pueden dar por hecho)

Vale para la torre del curso, la de rescate y la que construye cada equipo.

1. **Indicador.** Campos: nombre, si es bueno que suba o que baje (obligatorio), unidad, línea base, meta, «Ámbar desde», «Rojo desde», «Si se pone rojo pedimos que…», fuente, dueño, cada cuándo, «Los límites cuentan desde la semana…».
2. **Sin dato, sin meta o sin límites, o con límites que aún no cuentan: gris, «Todavía no se puede saber»**, y dice cuál de las razones es. La línea base nunca pinta color. Con todos los indicadores en gris, el estado general es gris.
3. **Dato.** Capturar otra semana agrega; no mueve ni borra el anterior. Antes de guardar se ve la semana. Acepta «2 de 5» y propone 40% para confirmar. «Borrar» existe.
4. **Rechazar** una propuesta pide el motivo. La última decisión se puede **Deshacer**.
5. **Cambio.** «Aprobar» se queda apagado y dice qué falta hasta tener los cinco impactos, «Quién lo decidió» y «Cómo queda el acta». «Quién lo decidió» nunca viene lleno.
6. **Petición.** «¿Qué pides?» debe ser una pregunta. Las opciones salen con letra (A, B, C) para poder contestar con una. Muestra con qué dato y de qué semana se escribió, y avisa «El número cambió» si ya no coincide. De un cambio se puede crear la petición, y la respuesta cierra los dos.
7. **Decisión.** Pide qué indicador debe moverse y qué semana se revisa. Al llegar esa semana, Inicio pregunta «¿Sirvió?».
8. **Inicio, ¿Quién decide?** Junta lo que espera respuesta y lo crítico que nadie ha pedido: «1 petición espera respuesta. 3 asuntos críticos siguen sin petición». Manda el peor color.
9. **Mensajes.** Cada propuesta muestra su cita y la semana en que entrará, y esa semana se puede cambiar. Si el texto trae teléfono, correo o datos de salud, avisa. La señal temprana de cada riesgo y las peticiones abiertas viajan en la instrucción que se copia.
10. **Datos.** «Ver el ejemplo de Faro» está siempre; si ya hay datos, primero ofrece descargar el respaldo. El archivo se llama `respaldo-<proyecto>-<fecha>.json`.
