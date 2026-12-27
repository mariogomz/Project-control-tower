---
name: tarjeta
description: Agrega a la torre una tarjeta nueva que el equipo necesita (proveedores, adopción, calidad, capacidad, beneficios). Úsala cuando digan «quiero una tarjeta de…» o «agrega algo que mida…».
argument-hint: "qué quieres vigilar"
---

Pedido: $ARGUMENTS

1. Antes de tocar nada, pide que descarguen su respaldo en Datos y lo muevan a `datos/`.
2. Averigua, de una en una y solo lo que no te hayan dicho: ¿a cuál de las cuatro preguntas contesta?, ¿qué decisión cambia cuando se pone en rojo?, ¿quién captura el dato y cada cuándo?, ¿desde qué número harían algo distinto y desde cuál pedirían ayuda? Los límites los ponen ellos: si no los saben, no pongas unos. La tarjeta se construye sin límites y dice «Sin límites: informa, no avisa».
3. Si basta un indicador más, dilo una vez y ofrece algo que sí amerite tarjeta: varias cosas que se comparan entre sí (clínicas, proveedores, áreas), cada una con su dato. Si insisten, constrúyela.
4. **Enseña el plan y espera el sí, aunque el pedido no lo diga.** En máximo ocho líneas: qué va a mostrar la tarjeta, en qué pantalla, qué campos se capturan, desde qué número avisa, qué cambia en el inicio y qué no vas a tocar. Termina con «¿La construyo así?» y detente ahí: no edites ningún archivo hasta que contesten que sí. Si corrigen algo, enseña el plan corregido y vuelve a esperar.
5. Con el sí, agrega la tarjeta a `SPEC.md` con dos comprobaciones que se puedan ver en la página.
6. Construye: colección nueva en `Guardar.abrir`, regla en `window.Torre`, formulario, tarjeta en su pantalla y su efecto en el inicio. Con límites, entra a `alertas`.
7. Corre `verificar`, incluido descargar y traer un respaldo con la tarjeta nueva.

Termina diciendo qué capturar a mano para verla: pantalla, botón y un dato de ejemplo que la ponga en rojo, y que después lo borren. No les pidas traer un archivo: reemplazaría todo lo que ya tienen.
