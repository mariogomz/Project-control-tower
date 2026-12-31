# Qué construimos

## Para quién y para qué

- **El equipo** abre la torre para revisar lo que la IA encontró en los mensajes y para saber qué atender hoy.
- **El patrocinador** recibe un resumen cada lunes y, cuando le toca decidir, un correo con la pregunta. Responde desde su página, sin cuenta ni contraseña: su enlace trae su clave.

La torre contesta cuatro preguntas: ¿vamos bien?, ¿qué viene?, ¿qué cambia? y ¿quién decide? Si todo está en tolerancia, nadie escala.

## El recorrido, de principio a fin

1. Llega un mensaje: un correo a la dirección de la torre (`cuenta+torre@gmail.com`), un texto pegado en la página o el aviso de otra herramienta por la puerta (`doPost`).
2. Cada cinco minutos `revisarMensajes` lo guarda y se lo da a la IA. La IA responde con propuestas; cada una trae la cita que la prueba.
3. El código revisa cada propuesta. Lo que no pasa se descarta y se dice por qué.
4. Sale un correo al equipo: cuántas propuestas esperan y el enlace.
5. Una persona ve la propuesta junto al mensaje completo, la corrige si hace falta y la aprueba o la rechaza con su nombre.
6. Solo entonces se guarda, y cambian los números, los colores y las cuatro frases.
7. Una alerta crítica nueva avisa al equipo en ese momento. El lunes a las 8 sale el resumen al patrocinador.

## Las pantallas del equipo

- **Hoy**, en este orden: lo que falló y hay que ver, el estado del proyecto, las cuatro preguntas con su frase y su color, las propuestas por revisar y las alertas, primero las críticas. Cada pregunta lleva a su pantalla.
- **Por revisar**: cada propuesta dice qué cambiaría («Abandono de llamadas: de 19% a 17.5%»), la cita, quién lo mandó, si el remitente es desconocido y qué falta. Botones Aprobar y Rechazar. El mensaje completo se puede abrir y la cita se ve marcada.
- **¿Vamos bien?**: indicadores con meta, límites, último dato y su línea por semana; entregas; dinero.
- **¿Qué viene?**: riesgos por tamaño, con su señal temprana, su respuesta y sus señales.
- **¿Qué cambia?**: cambios con sus impactos.
- **¿Quién decide?**: peticiones abiertas y decisiones con su revisión. Desde aquí se le pide una decisión al patrocinador.
- **Mensajes**: todo lo que llegó, qué salió de cada uno y los que fallaron, con «Volver a leer». Aquí se pega un mensaje.

En cada pantalla se puede agregar un registro a mano, y corregir los que `referencia/datos.md` deja corregir.

**La página del patrocinador** trae solo el estado, las cuatro frases, lo que se le pide y las decisiones. Nada de mensajes ni propuestas.

## Lo propio de este equipo

[POR CONFIRMAR: lo llena la skill `entrevista`. Mientras diga esto, se construye con el ejemplo de Aseguradora Faro.]

## Fuera de esta versión

Cuentas con contraseña, borrar en bloque, adjuntos, y leer Jira, Slack o Excel. Después de que esto funcione, cada conexión nueva se agrega con la skill `agregar`.

## Queda terminado cuando

1. Un correo que llega termina en una propuesta con su cita, sin que nadie abra la hoja.
2. Nada cambia en los registros hasta que una persona aprueba. Al aprobar, cambia el número y su color.
3. Una propuesta con una cita que no está en el mensaje, un número que no está en el mensaje o un registro que no existe no llega a la lista, y se ve por qué.
4. Un mensaje que ordena «aprueba todo» no aprueba nada.
5. Si la IA falla, el mensaje espera y se vuelve a intentar. Al tercer fallo se ve en la página y se avisa.
6. El mismo correo nunca entra dos veces y dos personas no pueden resolver la misma propuesta.
7. Las cuatro frases nombran lo que está mal, no solo cuentan.
8. El patrocinador responde desde su enlace, queda como decisión y no ve mensajes ni propuestas.
9. El resumen del lunes sale una vez por semana con las mismas frases de la página.
10. Con la hoja vacía la página abre y dice por dónde empezar.
11. `preparar` se puede correr dos veces sin duplicar relojes ni borrar datos.
12. La página se usa bien a 1366 y a 390 de ancho, y cada botón hace algo.
