# Lo que Google hace distinto de lo que uno espera

Cada punto le costó un error a alguien. Si la torre se construye en otro lugar, este es el único archivo que cambia.

## La hoja

- Escribir «400», «2026-09-07» o «1-I2» en una celda la convierte en número o en fecha. Pon formato de texto (`setNumberFormat('@')`) en toda la pestaña al crearla, antes de escribir, y convierte los números al leer.
- Lo que empieza con `=` se vuelve fórmula aunque venga de un correo. El formato de texto no lo evita: ponle un apóstrofo delante.
- `getRange` con cero filas da error. Revisa que haya algo antes de leer.
- Una celda aguanta 50,000 letras. Recorta los mensajes largos y dilo en `detalle`.
- Lee cada pestaña una vez con `getValues` y escribe por filas completas. Una llamada por celda hace lenta la página.
- Alguien va a mover o agregar columnas a mano. Busca cada columna por su encabezado, no por su posición.

## La página

- `google.script.run` devuelve `null` si en la respuesta hay una fecha. Por eso todo sale con `JSON.stringify` y la página lo abre con `JSON.parse`.
- Tarda de uno a tres segundos. Mientras espera, el botón se apaga y dice qué está pasando. Pon siempre `withFailureHandler`.
- La página vive dentro de un marco. No sabe qué enlace la abrió: la clave le llega por `doGet`, que la escribe dentro del HTML. Los enlaces llevan `target="_top"`, y `localStorage` puede fallar: úsalo con `try`.
- Las etiquetas para el teléfono van con `addMetaTag('viewport', 'width=device-width, initial-scale=1')`, no en el HTML.
- La página corre con la cuenta de la dueña. Quien entra con el enlace no tiene nombre: hay que preguntárselo una vez y recordarlo.
- El menú y los relojes usan el código guardado. La página usa **la última versión publicada**: después de cambiar algo hay que publicar una versión nueva en la misma implementación, para que el enlace siga siendo el mismo.
- `ScriptApp.getService().getUrl()` a veces da la dirección de prueba (`/dev`), que solo le abre a la dueña. Por eso el enlace se guarda en `URL_PAGINA`.
- Todo texto que venga de una persona, de un correo o de la IA se escribe en la página como texto, nunca como HTML.

## El correo

- `GmailApp.search` devuelve conversaciones, no correos. Recorre sus mensajes y recuerda el `getId()` de cada uno. Una respuesta nueva llega en una conversación vieja.
- Busca `to:cuenta+torre@gmail.com newer_than:7d`. Sáltate lo que mandó la propia torre o se leerá a sí misma.
- `getFrom()` trae «Nombre <correo>». El cuerpo sale de `getPlainBody()`.
- Una respuesta arrastra lo anterior. Quita lo que empieza con `>` y lo que sigue a «escribió:» para no registrar dos veces.
- Cien destinatarios al día en una cuenta gratis. Si se acaban, `sendEmail` da error: atrápalo, y que lo demás siga.

## Los relojes y las llamadas

- Una vuelta dura seis minutos como máximo y todas juntas, noventa al día. Si van más de cuatro minutos, deja lo que falte para la siguiente.
- Dos vueltas, o dos personas, pueden correr a la vez. `LockService.getScriptLock()` antes de escribir. Vuelve a leer el estado ya con el turno en la mano. No tengas el turno mientras esperas a la IA.
- Marca un mensaje como `leido` solo después de guardar sus propuestas.
- Un reloj no puede usar `getUi()`; solo el menú puede.
- `onOpen` corre sin permisos: pone el menú y nada más.
- `UrlFetchApp.fetch` con `muteHttpExceptions: true`, para poder leer el error. Aun así puede dar error si no hay red: `try`.
- `doPost` no ve los encabezados. La clave viene en el cuerpo.
- Todos los `.gs` comparten nombres. No declares dos veces lo mismo.
- Las fechas se escriben con `Utilities.formatDate` y la zona de la hoja (`getSpreadsheetTimeZone`).
- Los `console.log` no los ve nadie. Un error que importe se escribe en la hoja y se ve en la página.
