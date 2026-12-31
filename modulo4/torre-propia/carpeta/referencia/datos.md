# Nombres que no cambian

## Archivos

`Codigo.gs` y `Pagina.html` se construyen. `Ejemplo.gs` ya viene: trae `EJEMPLO` (un objeto con las filas de cada pestaña) y `DIEZ_MENSAJES`.

## Pestañas

La primera fila son los encabezados, escritos así. Cada `id` es una letra y un número: `I1`, `H3`. Las columnas nuevas van al final.

| Pestaña | Columnas |
|---|---|
| Ficha | campo, valor |
| Personas | nombre, correo, papel |
| Indicadores (I) | id, nombre, unidad, sentido, meta, ambar, rojo, base, desde_semana, cadencia_semanas, dueno |
| Mediciones (M) | id, semana, indicador, valor, cita, quien, cuando |
| Entregas (H) | id, nombre, semana_plan, semana_pronostico, avance, peso, estado, dueno |
| Riesgos (R) | id, nombre, probabilidad, impacto, senal_temprana, respuesta, dueno, estado, semana_estado |
| Senales (N) | id, semana, sobre, sentido, texto, cita, quien, cuando |
| Cambios (C) | id, semana, titulo, pide, impacto_alcance, impacto_tiempo, impacto_costo, impacto_calidad, impacto_riesgo, estado |
| Decisiones (D) | id, semana, sobre, que, por_que, quien, indicador, revisar, sirvio, cita |
| Gastos (G) | id, semana, monto, concepto, cita, quien, cuando |
| Peticiones (Q) | id, semana, pregunta, opciones, sobre, para_semana, estado, respuesta, quien, por_que, cuando |
| Mensajes (E) | id, llego, canal, de, asunto, texto, estado, intentos, detalle |
| Propuestas (P) | id, mensaje, tipo, objetivo, datos, cita, motivo, pregunta, estado, quien, por_que, cuando |
| Avisos | clave, cuando, para, asunto |
| Pruebas | id, texto, esperado, obtenido, bien |

- **Ficha**, campos: `proyecto`, `objetivo`, `inicio` (lunes de la semana 1, `2026-09-07`), `semanas`, `moneda`, `presupuesto`, `techo`, `fuera`, `correo_equipo`, `correo_patrocinador`.
- **Valores**: `sentido` de un indicador es `sube` o `baja`. `sentido` de una señal, `en_contra`, `a_favor` o `no_se`. Entrega: `pendiente`, `en_curso`, `hecha`. Riesgo: `abierto`, `mitigado`, `materializado`, `cerrado`. Cambio: `solicitado`, `aprobado`, `rechazado`, `pospuesto`. Petición: `abierta`, `respondida`. Mensaje: `nuevo`, `leido`, `error`. Propuesta: `pendiente`, `aprobada`, `rechazada`.
- `sobre` lleva uno o varios id separados por coma: `R4` o `C1,I2`. `opciones` va una por línea. `datos` es texto JSON. `mensaje` es el id del mensaje.
- En Mensajes, `id` es el que da Gmail para los correos, o el que manda la herramienta por la puerta. `canal` es `correo`, `pegado` o `puerta`.
- Mediciones, gastos, señales y decisiones solo se agregan: corregir es agregar otra fila. Si hay dos datos del mismo indicador y semana, vale el último; un gasto se ajusta con un monto negativo. En Decisiones solo se puede llenar `sirvio` después.

## Propiedades del proyecto

`LLAVE_IA`, `CLAVE_EQUIPO`, `CLAVE_PATROCINADOR`, `CLAVE_PUERTA`, `URL_PAGINA`. Las claves las crea `preparar` si no existen. El enlace de cada quien es `URL_PAGINA?clave=SU_CLAVE`: así va en el menú y en los correos.

## Funciones

Desde el menú «Torre» o un reloj:

| Función | Qué hace |
|---|---|
| `onOpen()` | Pone el menú «Torre». |
| `preparar()` | Crea lo que falte: pestañas, claves, el reloj de cinco minutos de `revisarMensajes` y el del lunes de `resumenSemanal`. Nunca borra ni duplica. |
| `ponerLlave()` | Pide la llave de la IA con un `prompt` y la guarda. |
| `ponerEnlace()` | Pide la dirección que termina en `/exec` y la guarda en `URL_PAGINA`. |
| `verEnlaces()` | Muestra el enlace del equipo y el del patrocinador. |
| `cargarEjemplo()` | Llena las pestañas con `EJEMPLO`. Se niega si alguna pestaña de registros ya tiene filas. Pone `inicio` para que hoy caiga en la semana 10 y el correo de esta cuenta donde falte uno de los dos. |
| `cargarProyecto()` | Lo mismo con `PROYECTO`, el proyecto de este equipo (`Proyecto.gs`, misma forma que `EJEMPLO`). No toca las fechas. Si todavía es `null`, dice que falta la entrevista. |
| `revisarMensajes()` | El recorrido de cada cinco minutos: correos nuevos, IA, propuestas y avisos. |
| `resumenSemanal()` | El correo del lunes. Si ya salió esa semana, no lo repite. |
| `probarIA()` | Pasa `DIEZ_MENSAJES` por la IA sin registrar nada y llena la pestaña Pruebas. `bien` es `sí` o `no`. |

De internet: `doGet(e)` da la página; la clave llega en `e.parameter.clave`. En `Pagina.html` va `<meta name="clave" content="PON_LA_CLAVE">` y `doGet` cambia `PON_LA_CLAVE` por la clave que llegó; la página la lee de ahí. Justo después va esta línea, tal cual, para poder usar la página en la computadora con el Google de práctica (publicada en Google no hace nada):

```html
<script>location.protocol!=='https:'&&document.write('<script src="prueba/pagina.js"><\/script>')</script>
```

`doPost(e)` recibe `{clave, id, de, asunto, texto}` en el cuerpo, compara con `CLAVE_PUERTA`, guarda el mensaje como `nuevo` y contesta `{"ok":true}`.

Desde la página, con `google.script.run`. **Todas devuelven texto JSON**, `{"ok":true, …}` o `{"ok":false, "error":"qué pasó y qué hacer"}`:

| Función | Quién | Qué hace |
|---|---|---|
| `leerTodo(clave)` | los dos | `{ok, papel, semana, datos, calculo}`. `papel` es `equipo` o `patrocinador`. `datos` trae cada pestaña en minúsculas (`ficha` como objeto, las demás como listas). `calculo` es lo que devuelve `calcular`. Al patrocinador le llegan en `datos` solo `ficha` sin correos, `peticiones` y `decisiones`, y en `calculo` solo `semana`, `estado` y `respuestas`. |
| `pegarMensaje(clave, de, texto)` | equipo | Lo guarda y lo lee en ese momento. |
| `releerMensaje(clave, id)` | equipo | Vuelve a leer uno que falló. |
| `resolverPropuesta(clave, id, aprobar, quien, porQue, datos)` | equipo | `aprobar` es `true` o `false`. `datos` son los campos que la persona corrigió; puede venir vacío. Pide siempre `quien`, y `porQue` al rechazar. |
| `guardar(clave, pestana, registro)` | equipo | Agrega, o corrige si trae `id`. `pestana` con su nombre: `Riesgos`. Las que no tienen `id` se corrigen por su primera columna: `guardar(clave, 'Ficha', {campo:'techo', valor:500000})`. Una petición nueva manda su correo al patrocinador. |
| `responder(clave, id, opcion, quien, porQue)` | los dos | Cierra la petición y crea la decisión con el mismo `sobre`. |

Y una que no toca nada de Google: `calcular(datos, semana)`. Está en `reglas.md`.

## Casos que siempre aparecen

- **Texto que empieza con `=`, `+` o `'`**: se guarda y se vuelve a leer igual a como llegó. Vale para todo lo que se escribe en la hoja, no solo para los correos.
- **Correo largo, con respuesta citada o adjuntos**: se guarda sin la parte citada; si pasa de 40,000 letras se corta; `detalle` dice qué se cortó y cuántos adjuntos no se leyeron.
- **Hasta dónde busca correos**: los últimos 7 días, o desde la última vuelta si la torre estuvo apagada más tiempo.
- **El mismo texto pegado dos veces el mismo día** se rechaza y se dice. Un aviso por la puerta sin `id` recibe uno.
- **Cambiar el objetivo de una propuesta** no se puede: se rechaza y se agrega a mano.
- **Alertas que ya estaban al cargar los datos** no mandan correo; solo las que aparecen después.
- **Fallas de la torre** (sin llave, un reloj que no corre, un correo que no salió): van a Avisos con clave `falla:…` y se ven en Hoy con lo que hay que hacer.
- **Ficha y Personas** se corrigen desde la página, igual que los demás registros. Si `inicio` no es lunes, no se guarda y se propone el lunes de esa semana.

## Qué registra cada propuesta al aprobarse

| Tipo | `objetivo` | `datos` | Qué pasa |
|---|---|---|---|
| medicion | I | valor, semana | Agrega en Mediciones |
| gasto | vacío | monto, concepto, semana | Agrega en Gastos |
| avance | H | avance, semana_pronostico, estado | Corrige en Entregas solo lo que trae |
| senal | I, H, R o C | texto, sentido | Agrega en Senales |
| riesgo_nuevo | vacío | nombre, probabilidad, impacto, senal_temprana, respuesta, dueno | Agrega en Riesgos, `abierto` |
| riesgo_estado | R | estado | Corrige en Riesgos `estado` y `semana_estado` |
| cambio_nuevo | vacío | titulo, pide y los cinco impactos | Agrega en Cambios, `solicitado` |
| decision_nueva | C, R, I o vacío | que, por_que, quien | Agrega en Decisiones con `sobre` igual al objetivo |

`semana` es la de la llegada del mensaje, salvo que el mensaje diga otra. No se aprueba sin lo indispensable: `valor` en una medición, `monto` en un gasto, `nombre` en un riesgo, `titulo` en un cambio, `que` en una decisión. Una entrega `hecha` queda en 100.
