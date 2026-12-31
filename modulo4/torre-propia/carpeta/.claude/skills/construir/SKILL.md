---
name: construir
description: Construye la torre completa, de principio a fin, y la prueba antes de entregarla. Úsala para construir `Codigo.gs` y `Pagina.html` o para rehacer una parte.
---

1. Lee `SPEC.md` y los cinco archivos de `referencia/` completos, y las primeras líneas de `Ejemplo.gs`. No empieces con un resumen: si algo se contradice, manda `SPEC.md` y lo anotas en `MEMORIA.md`.
2. **Primero el recorrido entero con un solo mensaje**: hoja, llegada, instrucción a la IA, revisión de la respuesta, propuesta, aprobación, registro y número nuevo en la página. Corre `revisar`. Hasta que eso funcione no hagas nada más.
3. Después, en este orden: los demás tipos de propuesta, las reglas, las fallas, el patrocinador, las demás pantallas.
4. Deja la instrucción a la IA en una sola función con nombre, `instruccion()`, escrita en español y separada del resto. Es lo que el equipo va a mejorar.
5. Corre `revisar` y arregla la causa de lo que falle. Una revisión que estorba no se cambia: se lee otra vez el dato que pide.
6. Abre `Pagina.html` y úsala (la página ya corre en la computadora con el Google de práctica): que llegue un mensaje, pasen cinco minutos, corrige una propuesta, aprueba otra, rechaza otra, pide una decisión, contéstala como patrocinador, y haz que la IA falle tres veces. A 1366 y a 390 de ancho. Mira la pantalla; no supongas: la revisión puede pasar completa y la página esconder una falla. Las fotos y programas de prueba van en `pantallas/`.

Si falta un dato para decidir, elige lo más simple, anótalo en `MEMORIA.md` en una línea y sigue. No te detengas a preguntar.

Termina en máximo diez líneas: qué hace ya la torre, cuántas revisiones pasan, qué no pudiste probar (Google de verdad) y qué decidiste tú.
