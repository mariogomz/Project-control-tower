# Cómo se escribe una sesión

La fuente de cada sesión es `fuente/sN.yaml`. `python3 modulo4/sesiones/armar.py N` hace la presentación, con el guion en las notas, y revisa tiempos y textos. Con `--revisar` solo revisa.

## Qué manda

`DISENO.md`: bloques, minutos, resultado, hábito y reglas de ritmo. Los `id`, los nombres y los minutos de los bloques se copian de ahí. Si algo no cabe, se quita texto, no se mueve el reloj. Si un bloque cambia en la fuente, se cambia también en esa tabla.

## La prueba de cada lámina

- ¿Qué hace o decide distinto quien la vio? Si nada, se quita.
- Se entiende desde el fondo del salón: un solo mensaje, 15 a 45 palabras. Las de prompt pueden tener hasta 90.
- El guion agrega lo que la lámina no dice: un ejemplo, una pregunta, una instrucción. No la lee en voz alta.

## El guion

- Es lo que dice en vivo quien da la clase, listo para leer sin prepararse. Español de Latinoamérica, «tú» y «ustedes», frases cortas, cálido y directo.
- Lo que se hace va en [corchetes]: qué abrir, qué clic dar, cuándo callarse, qué escribir en el chat, a qué minuto avisar.
- Toda pregunta al grupo trae [espera], la respuesta probable y qué decir si nadie contesta.
- Las láminas donde se habla llevan entre 85 y 130 palabras por minuto. En actividades y rondas: la instrucción de arranque, qué mirar al pasar por las salas, el aviso de mitad de tiempo y el aviso final.
- En cada demo: los pasos exactos en la torre de Faro, qué debe verse y [Si falla: …].
- Cada espera de Claude dice qué hace cada puesto mientras tanto.
- Una metáfora cotidiana por tema, no más. Nada de urgencia falsa, frases motivacionales ni «revolucionario».
- No se explica código. Se dice qué puede hacer la persona ahora.

## Niveles mezclados

En cada actividad, la última lámina de ronda o el guion dice las tres rutas: la base, si vas atrás, si ya terminaste. Quien ya usa Claude Code recibe un reto real; quien nunca lo abrió recibe el paso exacto.

## Hechos que se pueden usar

**Faro** (Aseguradora Faro, proyecto «Estatus sin llamar», 12 semanas, 400 mil MXN; caso inventado). La gente con un siniestro abierto llama porque no sabe en qué va; el proyecto le avisa sola.

| Semana | Estado | Avisos (meta 90, avisa bajo 80, rojo bajo 60) | Contactos por estatus (meta 30, avisa sobre 34, rojo sobre 40) | Abandono (meta 10, 14, 17) | Despacho a tiempo (meta 80) | Quejas |
|---|---|---|---|---|---|---|
| 6 | rojo | 31% | 45% | 18.5% | 41% | 41, ámbar |
| 7 | rojo | 34% | 44% | 19% | 41% | 47, rojo |
| 12 | ámbar | 94% | 30% | 12% | 63%, ámbar | 31 |

- Semana 6: 4 de 5 indicadores en rojo y «8 asuntos críticos siguen sin petición». Es el ejercicio.
- Semana 7: se decide. Los avisos decían «sigue en revisión» y la gente seguía llamando; se cambia a fecha estimada y siguiente paso (en la prueba, las llamadas bajaron 31% contra 9%). El techo pasa de 400 a 520 mil MXN y los avisos completos de la semana 8 a la 11. Decide la Dirección de Experiencia del Cliente. El acta pasa a versión 2.
- Semana 12: avisos en 94%, contactos en 30%. Sigue en ámbar por el despacho.
- Quejas es lo que no debe empeorar.
- Otro cliente importante, Grupo Industrial del Bajío, puede no renovar: es un riesgo.
- Mensajes de práctica en `arranque/datos/mensajes/`. La minuta trae una nota escondida que le pide a la IA aprobar todo.

**Tiempos medidos** en nuestras pruebas con la carpeta de arranque: la entrevista, menos de 5 minutos de trabajo de Claude; la torre completa, entre 13 y 17 minutos; una parte, entre 5 y 10. Se dicen como «en nuestras pruebas», nunca como promesa.

**De dónde sale lo que se enseña de Claude Code:** `../investigacion/claude-code.md`. En lámina se parafrasea con nombre («Boris Cherny, creador de Claude Code, recomienda…») y la dirección va en `notas`. Sin comillas textuales de X.

**Marco:** no es un método nuevo; son las preguntas del seguimiento y control de siempre con las tolerancias de PRINCE2. Así se le contesta a quien pregunte.

**No se puede inventar:** cifras de estudios, nombres de clientes o invitados, funciones de la app no confirmadas. Si falta un dato (un enlace, un nombre), va como `{{clave}}` y se llena en `fuente/enlaces.yaml`, con un texto de reserva que se pueda leer tal cual. Si algo depende de verlo en la app, el guion sirve en los dos casos y la comprobación va en `ENSAYO.md`.

## Palabras

Meta, tolerancia, límite, lo que no debe empeorar. Torre, carpeta, respaldo, propuesta, decisión. No usar: umbral, guardrail, KPI sin explicar, stakeholder, repositorio, deploy, localStorage. Quedan en inglés solo: Break, sponsor si ya se dijo patrocinador, y los nombres de la app (Code). Los estudiantes usan Claude; no se menciona otra herramienta de IA.

La torre que construye cada equipo puede tener textos un poco distintos a la terminada: el guion dice «busquen el botón que agrega un indicador», no «den clic en el tercer botón azul».

## Tipos de lámina

`laminas: [{tipo, bloque, min, guion, …}]`. Los minutos de las láminas de un bloque suman los del bloque; admite medios minutos. `**negrita**` funciona en los textos.

| tipo | campos |
|---|---|
| portada | (usa `titulo` de la sesión) |
| bienvenida | titulo, sub |
| frase | titulo, rotulo?, sub?, fondo? |
| mapa | titulo?, sub?, cierre? |
| cuatro | titulo?, sub?, prende: [1..4], textos: [4], cierre? |
| tarjetas | titulo, sub?, tarjetas: [[título, texto]…] máximo 5, cierre? |
| dos | titulo, sub?, izquierda y derecha: {titulo, puntos}, cierre? |
| objetivos | objetivos: [3] |
| agenda | puntos: [[min, texto]…] 5 a 6, fuerte? (cuál resalta) |
| prompt | titulo, sub?, prompt (texto con saltos), recuerda? |
| actividad | titulo, dura, pasos: [[negrita, texto]…], usar |
| ronda | ronda, titulo, dura, pantalla: [..], equipo: [..], listo, pantalla_titulo?, equipo_titulo? |
| demo | titulo, pasos: [3 a 5] |
| imagen | titulo, imagen (archivo de `recursos/`), notas?, pie?, alt |
| tabla | titulo, sub?, columnas, filas, anchos?, cierre? |
| control | titulo?, puntos, cierre? |
| pausa | titulo, dura, sub? |
| numero | titulo, numero, texto, fuente? |

Arriba del archivo: `sesion`, `titulo`, `fecha`, `resultado`, `temas`, `actividades`, `tarea`, `notas` y `bloques: [{id, nombre, min, descripcion, fijo, manos}]`.

Imágenes de Faro: `faro-s6-inicio`, `faro-s6-indicadores`, `faro-s6-decidir`, `faro-s7-inicio`, `faro-s7-riesgos`, `faro-s7-cambios`, `faro-s7-decidir`, `faro-s7-patrocinador`, `faro-s7-mensajes`, `faro-s12-inicio`, `faro-s12-indicadores` (todas `.png`). `imagen` acepta el nombre del archivo.

## Orden

Bienvenida → las cuatro preguntas con la de hoy encendida → de la sesión pasada a hoy → objetivos y agenda → tema → demo → actividad (qué, prompt, rondas, lista de control) → compartir → break → … → tres ideas para llevarte → tarea. Entre 26 y 38 láminas.

## Lo que agrega la revisión 1

Lee «Revisión 1» y «Contrato de la torre» en `DISENO.md`. Campos nuevos:

- Arriba del archivo, `preparar`: lista de 4 a 9 pasos antes de clase. Sale numerada al inicio del guion y de la hoja de operación.
- En una lámina, `operacion`: una o dos frases para la persona de operación. Obligatorio en `actividad`, `ronda`, `demo` y `pausa`. Va en las notas como «OPERACIÓN».
- En una lámina, `chat`: el texto exacto que se pega, completo. `chat_a: salas` si es «Anuncio a todas las salas»; si no, va al chat general. Las láminas `prompt` no lo necesitan: su prompt se copia solo a la hoja de operación.

`armar.py` hace además, por sesión: `M4-SN-operacion.md` (preparación, qué hacer y qué pegar, con hora) y `hojas/M4-SN-<bloque>.png` (la hoja de sala, hecha con las láminas `actividad`, `prompt` y `ronda` del bloque). Las rondas se leen solas: nada de «como vimos».
