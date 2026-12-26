# El curso hoy: Módulo 4, lo que traen los estudiantes y el formato de la casa

Leído en Drive el 26 dic 2026, solo lectura. Material interno. **FALTA** marca lo que no encontré. Fuentes al final.

## 1. Módulo 4 según el temario actual

Seis sesiones de 120 minutos. El temario no trae hora; en el Módulo 1 (M1) la clase es de 19:30 a 21:30. **Tarea: FALTA en las seis.** Lo más parecido es la lámina «Anuncios del Colectivo», donde se avisa el trabajo previo.

Objetivo del módulo: «construir una torre de control del proyecto basada en datos para anticipar riesgos, medir desempeño y tomar decisiones oportunas utilizando IA…».

Los minutos en **negrita** son de manos en el proyecto propio.

### S1 · lun 18 ene 2027 · Arma tu Torre: tres capas en una sola vista
Objetivo: ver acta, plan y pulso juntos y dejar escrito qué significa ir bien.
Espera 5 · Presentación del instructor 5 · Intro del módulo 5 · Intro de sesión 3 · Tema: para qué sirve una torre 12 · Invitado 30 · Break 5 · Tema: qué significa ir bien (punto de control, guardrail, tolerancia) 8 · Corrida guiada 12 · **Actividad: tu Torre con tus tres capas 28** · Micro abierto 5 · Cierre 2

### S2 · mié 20 ene · Medir lo que importa: de señales de flujo a indicadores
Objetivo: conectar lo que pasa en el tablero con los criterios de éxito del acta.
Espera 5 · Intro 3 · Tema: adelantados y rezagados 10 · Tema: umbrales y números que engañan 8 · Corrida guiada 12 · **Tus indicadores 30** · Break 5 · **El primer escaneo 30** · Micro abierto 10 · Ideas clave 5 · Cierre 2

### S3 · lun 25 ene · De bloqueos a riesgos: ver venir el problema
Objetivo: pasar de registrar lo que se atoró a anticipar lo que puede atorarse.
Espera 5 · Intro 3 · Tema: del bloqueo al riesgo 10 · Tema: escalar por excepción 8 · Corrida guiada 12 · **Tus riesgos 30** (al menos tres, con dueño) · Break 5 · **Qué sube y a quién 30** · Micro abierto 10 · Ideas clave 5 · Cierre 2

### S4 · mié 27 ene · Cambios y decisiones: el acta viva y la autoridad de la IA
Objetivo: llevar un cambio hasta una nueva versión del acta, decidir qué hace la IA sola y arrancar la primera tarjeta.
Espera 5 · Intro 3 · Tema: el acta viva 10 · Tema: autoridad de la IA 8 · Corrida 10 · **Un cambio de principio a fin 25** · Break 5 · Corrida: Codex 12 · **Tu primera tarjeta con Codex 25** · Micro abierto 10 · Ideas clave 5 · Cierre 2

### S5 · lun 1 feb · Tablero ejecutivo: del status semanal a la decisión
Objetivo: terminar la tarjeta y convertir el status en una vista que le pida una decisión al patrocinador.
Espera 5 · Intro 3 · Tema: del status a la decisión 10 · Tema: verde que no es verde 8 · Corrida 10 · **Termina tu tarjeta (Codex) 32** · Break 5 · **La vista para tu patrocinador 25** (otro equipo la lee en 30 segundos) · Colchón 5 · Micro abierto 10 · Ideas clave 5 · Cierre 2

### S6 · mié 3 feb · Cierre y aprendizaje: la Torre terminada
Objetivo: cerrar la Torre y dejar las lecciones escritas como reglas.
Espera 5 · Intro 5 · Tema: cerrar y aprender 10 · Corrida 8 · **Cierra tu Torre 32** (tres lecciones) · Break 5 · **Ensayo del War Room 30** · Micro abierto 8 · Ideas clave 7 · Cierre 10 (evaluación y encuesta)

**Total de manos en el proyecto: 317 minutos en seis sesiones** (28, 60, 60, 50, 57, 62). Solo 57 son de construir con un agente.

## 2. Choques entre el temario y la dirección nueva

1. **Construir o importar.** El temario supone una app ya hecha donde el equipo importa. Si cada equipo construye la suya, S1 a S3 cambian de fondo.
2. **S1 tiene 28 minutos de manos** por el invitado de 30. No hay tiempo para instalar, entrar y abrir la carpeta.
3. **No existe trabajo previo.** Instalar y probar la cuenta tendría que pasar antes del 18 de enero.
4. **Cuentas.** En M1 cada equipo usó una cuenta Claude Pro compartida. Los términos de Anthropic prohíben compartir el acceso (`plataforma.md`, sección 5). Hay que decidir quién paga y cuántas.
5. **Salto de herramienta.** M1 usa Claude; la última actividad de M3 usa «ChatGPT o Copilot». Que hayan usado Claude Code: FALTA evidencia.
6. **Codex y GitHub.** El temario trae Codex en S4 y S5. La especificación admite que los estudiantes no tienen GitHub.
7. **War Room.** Sigue en el mapa de S1 y ocupa 30 minutos de S6. El taller es aparte, el 8 de febrero.
8. **El repositorio prohíbe mencionar Claude** a estudiantes: `CLAUDE.md`, `AGENTS.md` y `tests/test_kit.py`. Lo cambia quien dirige el curso.
9. **Promesas de M3 a cumplir:** les dijeron que «riesgos y cambios formales» y «tableros ejecutivos» son del M4.
10. **Moneda.** La especificación pide USD; Faro está en MXN.

## 3. Qué hicieron y qué traen de los Módulos 1 a 3

| Módulo | Qué hicieron | Qué deben traer |
|---|---|---|
| **M1** Fundamentos (5 sesiones) | Encuadrar el problema, caso de negocio, acta, pre-mortem, primera skill | Framing Brief v2 (acta): éxito, supuestos con dueño, riesgos, permisos de la IA, decisión de seguir o no |
| **M2** Project Architecture (5) | WBS, ruta crítica, recursos y costos, RACI, gobernanza, Jira | «Mapa integral de ejecución»: entregables, roadmap, presupuesto, quién decide, flujo de escalamiento, tablero |
| **M3** Delivery Engine (6) | Semana tipo, backlog, flujo, bloqueos, análisis de impacto, asistente | «Paquete Delivery Engine»: ficha, Top 15, tablero y política, mapa y registro de bloqueos, análisis de impacto, asistente con status y plan de 30 días |

**Lo que ya saben y conviene reutilizar tal cual**
- El bloque de éxito (M1 S5): beneficio, indicador, línea base, meta y fecha, examen intermedio con guardrail, dueños.
- Permisos de la IA: puede, pregunta antes, nunca.
- Cuatro criterios para delegar: capacidad, contexto, autoridad, evaluación. Si uno vale cero, no se delega. El documento de investigación usa otros cuatro; quédense con estos.
- El impacto de un cambio en cinco ejes: alcance, tiempo, costo, riesgo, valor.
- El status en tres partes: qué avanzó, qué se traba, qué decide el lector.
- La metáfora del becario brillante con amnesia, su escritorio y su oficina.

**Herramientas que tocaron:** Zoom con salas, Claude (Projects, instrucciones, memoria, skills), Miro o Mural, Mentimeter, Jira, y ChatGPT o Copilot en M3. `CLAUDE.md` solo aparece en una lámina extra de M1.

**FALTA:** los decks finales de M2; el detalle de M3 S4 a S6 en su minuto a minuto (celdas `#REF!` y «xxxxx»; lo reconstruí con los decks); la plantilla final de los archivos que entregan; un caso real completo de un equipo. Todo equipo puede llegar con piezas faltantes: hace falta un caso de respaldo cargado.

## 4. Formato de la casa

### El deck
- 16:9, en Google Slides. **34 a 55 láminas en vivo** en los cuatro que leí; M1 S2 tiene 80, con 44 visibles y 36 ocultas de reserva.
- **Letra:** Poppins para títulos y texto (títulos de 32 a 40 puntos, cuerpo de 15 a 20) e IBM Plex Mono para etiquetas pequeñas y minutos. En las láminas de M3 hay Arial mezclada: no imitarla.
- **Color:** azul #1733FF para títulos y énfasis, azul noche #0A1045, texto #111111, blanco, verde menta para la idea clave o los minutos. Tarjetas blancas de esquina redonda, degradado azul claro, logo C23 abajo a la derecha, «FORMACIÓN DE PROFESIONALES PARA PROFESIONALES» arriba.
- **Palabras por lámina (aproximado):** 15 a 45 en M3; 30 a 110 en M1; 70 a 90 si muestra un prompt.
- **Orden:** bienvenida → rompehielos → mapa con «★ Estás aquí» → de la sesión pasada a hoy → portada → tres objetivos → agenda de cinco puntos → bloque 1 → micro abierto → break → bloque 2 → demo en vivo → actividad (minutos en grande) → «¿Cómo lo hacemos?» y «¿Qué vamos a usar?» → una lámina por ronda o prompt → lista de control → un equipo comparte → tres ideas para llevarte → qué veremos después. La última sesión agrega evaluación, encuesta y foto.

**Tres ejemplos reales**
1. Objetivo (M3 S6): «Construirán un asistente con instrucciones, conocimiento, formato y límites».
2. Concepto (M3 S5): «Un cambio no es un fracaso. Cambio: se pide, se analiza y se decide. Scope creep: se cuela sin análisis y sin dueño.»
3. Actividad (M3 S6): «Asistente: Construyen el asistente con sus 4 piezas. Prueba: Lo prueban con una reunión simulada. […] Revisión: Otro grupo juzga si el status es confiable. […]». Junto a ella: «30 minutos».

**Tono:** español latinoamericano, «tú» y «ustedes», frases cortas, una metáfora cotidiana por tema, fuente al pie de cada número. Quedan en inglés Open mic, Break, Key takeaways y sponsor. Frase recurrente: «Tú decides: la IA solo propone».

### El guion palabra por palabra
Vive en las **notas del orador**, lámina por lámina. En M1 S2 las 80 láminas lo tienen, con mediana de 147 palabras. Cada nota abre con hora y duración, sigue con lo que se dice y pone las acciones entre corchetes:

> GUION EN VIVO (0:10:30 · ≈0:20)
> Arrancamos el Bloque 1: cómo funciona realmente la IA. Cero matemáticas ni arquitectura de ingeniería…

### El «min a min»
Una hoja de cálculo por módulo, una pestaña por sesión y un resumen. Arriba van ruta, módulo, objetivo, número y nombre de la sesión, más una leyenda de color (actividad, participa el pasajero, invitado, break). Columnas exactas:

| Hora | Duración (mins) | No negociable | Tema Macro (sección) | Descripción | Materiales |
|---|---|---|---|---|---|

«No negociable» es una casilla: indica qué no se recorta. «Materiales» cita el rango de láminas («Slides 12–25»). Pestaña de resumen en M1: Nro Sesión, Nombre Sesión, Outcome Sesión, Temas, Actividades, Notas.

### La sala
- **Duración:** 2 horas, un break de 5 minutos cerca de la mitad.
- **Bloques:** temas de 8 a 25 minutos; actividad de 25 a 45, en rondas de 5 a 13.
- **Grupo:** el guion de M1 S2 dice 24 profesionales en 5 equipos por salas de Zoom. La plantilla trae seis equipos (G1 a G6). Inscritos para enero: FALTA.
- **Roles:** líder del proyecto (1), quien comparte pantalla (1), subequipo A (2), subequipo B (2 o 3). Una sola persona opera la herramienta, así que el resto necesita una tarea propia.
- **Instructores:** uno (PR); copiloto opcional; una persona de operación (PS) lleva la sala. Cuántos ayudantes entran a las salas: FALTA.

## 5. Fuentes

Drive: temario M4 `1MyM4s6dJaYPguspSWgRg6yZ5yitHOMOR_hCj9WtSqgc`; minuto a minuto M1 `1INAEuESQsy_406Ui11o9APDZehwycMbCu71_78hCNDM`, M2 `1urcJBetc4nToNWMJVQZH-Xoklwg5IS3Fr8djvGexG1o`, M3 `1rBLzNYoYucNfBex6Vw6nqwp1zJnW7MvH0HKz3ng9Y_k`; decks M1 S2 `1f_SXUVGjkhlCRuyIWxcD21ZXuRhDyDGrv04_Hbir0k4`, M1 S5 `1TdVtIZ4qZwvC-G5YS0Bv0qX7MoqQUHTIzzg3ufHyHwU`, M3 S5 `1CzcnyZ6JUTsRShoiF8x2Jlv8DKOA66rQmkldbv3QJ0s`, M3 S6 `13zyG7fXHKGIBnd7aKZdxkqHmhxkV2nHbxNE9oA4oZbo`; plantilla `1jMhrnPOl5IiqF9YMASJEZIKEHgAVsXuYNRAMqhuDm8M`. No abrí los decks de cuentas.
