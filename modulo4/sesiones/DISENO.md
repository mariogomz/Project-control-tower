# Diseño de las seis sesiones

Manda sobre las láminas y los guiones. Cada sesión dura 120 minutos y termina con algo que se puede abrir y usar.

## Las dos cosas que se aprenden

1. **Inteligencia de proyecto.** Cada semana la torre contesta cuatro preguntas: ¿vamos bien?, ¿qué viene?, ¿qué cambia? y ¿quién decide? Si todo sigue en tolerancia, nadie escala.
2. **Construir con Claude Code.** Un hábito por sesión, en este orden: entrevista y especificación → verificar → proponer sin decidir → una tarjeta propia → reiniciar y preguntar qué faltaba → convertir lo repetido en skill.

Las dos se enseñan juntas: la pregunta del día da la razón para usar el hábito del día.

## La decisión que ordena todo: la torre completa nace en la primera sesión

El equipo contesta la entrevista, abre una sesión nueva y lanza una sola construcción. En nuestras pruebas la construcción completa tardó entre 13 y 17 minutos (ver `../pruebas/RESULTADOS.md`). En la sesión 1 hay 33 minutos entre lanzar y abrir: los ocupan el invitado, la pausa y un tema. Nadie mira una barra de progreso.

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
| llegada | Bienvenida | 5 | Chat: «el último reporte que hiciste y nadie leyó» |
| mapa | Mapa del módulo | 5 | Seis sesiones, seis entregas; quién ya tiene la carpeta lista |
| preguntas | Las cuatro preguntas | 12 | Faro, semana 6, en vivo. El grupo vota si va bien antes de ver el color |
| como | Cómo trabaja Claude | 8 | Entrevista en vivo: dos preguntas, se abre `SPEC.md` |
| entrevista | Actividad: la entrevista | 18 | manos · `/entrevista`; el equipo contesta, corrige lo que Claude entendió mal |
| lanzar | Lanzar la construcción | 4 | manos · sesión nueva, `/construir todo`; todos al mismo tiempo |
| invitado | Invitado | 20 | Una torre real y la vez que avisó a tiempo. Claude construye mientras |
| pausa | Pausa | 5 | |
| tolerancia | Qué significa ir bien | 8 | Meta y tolerancia; ejemplo Faro 90 / 80 / 60 |
| abrir | Actividad: ábrela y pruébala | 25 | manos · abrir, traer `datos/mi-torre.json` con su proyecto, escribir una tolerancia, cruzarla a propósito, descargar respaldo |
| compartir | Un equipo comparte | 5 | |
| cierre | Ideas y tarea | 5 | |

**Tarea (30 min):** conseguir el dato real de dos indicadores y anotar de dónde sale. Quien no terminó de construir, construye por partes.
**Si no hay invitado:** la persona que da la clase cuenta un proyecto propio que se salió de tolerancia. El bloque no se quita: es el tiempo de Claude.

## Sesión 2 · 20 ene · ¿Vamos bien?

**Al terminar:** tres indicadores con límites y fuente; al cruzar un límite cambian solos el color, el estado y el inicio.
**Hábito:** dale a Claude cómo revisar su trabajo y trata el primer resultado como borrador.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | Un dato sin contexto en pantalla: ¿es bueno? |
| repaso | De la sesión pasada a hoy | 5 | Quién abrió su torre, quién trae dato real |
| indicadores | Un número que decide | 12 | Adelantado y rezagado; meta, tolerancia, límite, lo que no debe empeorar |
| verificar | Que Claude lo pruebe | 8 | En vivo: se cruza un límite, se pide que lo pruebe como persona |
| tus-indicadores | Actividad: tus tres indicadores | 28 | manos |
| compartir | Un equipo comparte | 5 | |
| pausa | Pausa | 5 | |
| enganan | Números que engañan | 8 | Dato viejo, promedio que esconde, meta sin línea base |
| borrador | El primer resultado es un borrador | 6 | En vivo: `/critica` |
| critica | Actividad: critica y corrige | 26 | manos · elegir dos hallazgos, corregir, volver a probar |
| micro | Micro abierto | 7 | |
| cierre | Ideas y tarea | 5 | |

**Tarea (30 min):** cargar dos semanas de datos. Lista de tres cosas que podrían salir mal.

## Sesión 3 · 25 ene · ¿Qué viene?

**Al terminar:** tres riesgos con señal temprana, dueño y respuesta; una propuesta de Claude revisada y aprobada o rechazada.
**Hábito:** Claude lee y propone; tú compruebas la cita y decides. Lo que no se puede deshacer se bloquea.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | |
| repaso | ¿Vamos bien? con sus datos | 5 | |
| riesgo | Del bloqueo al riesgo | 12 | Bloqueo ya pasó; riesgo puede pasar; la señal avisa antes |
| tus-riesgos | Actividad: tus tres riesgos | 25 | manos |
| escalar | Escalar por excepción | 8 | Se escala cuando se prevé salir de tolerancia, no cuando ya salió |
| pausa | Pausa | 5 | |
| propone | La IA lee y propone | 10 | En vivo: mensaje → propuesta → cita → aprobar o rechazar. Una cita falsa no entra |
| mensaje | Actividad: lee un mensaje y decide | 28 | manos · primero la minuta de Faro, que trae una trampa; luego un mensaje propio |
| compartir | Un equipo comparte | 7 | La trampa: ¿quién la vio? |
| micro | Micro abierto | 10 | |
| cierre | Ideas y tarea | 5 | |

**Tarea (30 min):** un cambio que alguien ya pidió en su proyecto: qué pide y quién.

## Sesión 4 · 27 ene · ¿Qué cambia?

**Al terminar:** un cambio con impactos y decisión, el acta en versión 2 y la primera tarjeta propia construida.
**Hábito:** di el resultado y la razón, no los pasos; mira el plan antes de construir; enseña en vez de describir.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | |
| repaso | ¿Qué viene? con sus datos | 5 | |
| acta | El acta viva | 12 | Ningún cambio entra sin impacto, decisión y versión nueva |
| cambio | Actividad: un cambio de principio a fin | 25 | manos |
| compartir | Un equipo comparte | 5 | |
| pausa | Pausa | 5 | |
| autoridad | Hasta dónde llega la IA | 8 | Puede, pregunta, nunca; los cuatro criterios para delegar |
| tarjeta-demo | Una tarjeta que cambia una decisión | 10 | En vivo: `/tarjeta`, la entrevista corta y el plan |
| tarjeta | Actividad: tu primera tarjeta | 32 | manos · mientras Claude construye, el equipo llena sus permisos y prepara el dato de prueba |
| micro | Micro abierto | 8 | |
| cierre | Ideas y tarea | 5 | |

**Tarea (30 min):** usar la tarjeta con un dato real y anotar qué no sirvió.

## Sesión 5 · 1 feb · ¿Quién decide?

**Al terminar:** una petición con fecha, opciones y recomendación; otra persona entiende la vista del patrocinador en 30 segundos.
**Hábito:** a la segunda corrección fallida, sesión nueva; pregunta qué le faltaba saber y guárdalo.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | |
| repaso | ¿Qué cambia? con sus datos | 5 | |
| peticion | De estatus a decisión | 12 | Faro, semana 6: falta pedir una decisión. El grupo la escribe; se compara con la semana 7 |
| pedir | Actividad: pide una decisión y termina tu tarjeta | 28 | manos |
| verde | Verde que no es verde | 8 | Avisos en 94% y quejas subiendo |
| pausa | Pausa | 5 | |
| reiniciar | Dos strikes y sesión nueva | 8 | En vivo: qué te faltaba saber → `MEMORIA.md` |
| treinta | Actividad: treinta segundos | 30 | manos · otro equipo lee la pantalla sin explicación; se corrige lo que no entendió |
| micro | Micro abierto | 9 | |
| falto | Qué nos faltaba decirle | 5 | Cada equipo escribe una regla |
| cierre | Ideas y tarea | 5 | |

**Tarea (40 min):** juntar de dos a tres mensajes o minutas reales de su proyecto, sin nombres de clientes ni datos personales.

## Sesión 6 · 3 feb · Una semana real

**Al terminar:** una semana completa cerrada con mensajes reales y tres lecciones guardadas como reglas.
**Hábito:** lo que repites se vuelve skill.

| id | Bloque | min | Qué pasa |
|---|---|---|---|
| llegada | Las cuatro preguntas | 5 | |
| repaso | ¿Quién decide? con sus datos | 5 | |
| aprender | ¿Funcionó la decisión? | 10 | Faro, semana 7 contra semana 12 |
| skill | De procedimiento a skill | 8 | En vivo: `/semana` |
| semana | Actividad: una semana completa | 35 | manos · mensajes → propuestas → aprobar → estado → petición |
| pausa | Pausa | 5 | |
| lecciones | Actividad: tres lecciones | 15 | manos · dos para el proyecto, una para Claude en `MEMORIA.md` |
| muestra | Las torres | 20 | Seis equipos, tres minutos: las cuatro preguntas en voz alta |
| sigue | Qué sigue | 4 | La torre el próximo lunes; el taller War Room va aparte |
| evaluacion | Evaluación y encuesta | 8 | |
| cierre | Cierre y foto | 5 | |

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
