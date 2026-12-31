# Cómo se ve

Sobria, clara y de un vistazo: la abre alguien entre dos reuniones. Fondo claro, una columna de hasta 1120 px, mucho aire y un solo tipo de letra del sistema.

```css
:root{--papel:#f7f6f3;--tarjeta:#fff;--tinta:#1d2430;--suave:#5b6472;--raya:#e2dfd8;--accion:#1f4e79;
--verde:#1e7b4f;--verde-f:#e6f3ec;--ambar:#8a5a00;--ambar-f:#fdf1d8;--rojo:#b3261e;--rojo-f:#fbe9e7;--gris:#5b6472;--gris-f:#eceae5}
body{font:16px/1.5 system-ui,sans-serif;background:var(--papel);color:var(--tinta)}
```

- **El color nunca va solo**: siempre con su palabra («Fuera de tolerancia») y con ella se entiende sin ver el color.
- Arriba, el nombre del proyecto, «Semana 8 de 12» y el estado. Debajo, las cuatro preguntas en tarjetas: dos por fila en la computadora, una en el teléfono. La pregunta es el título; la frase, lo que más se lee.
- Las secciones van en una barra; en el teléfono se desliza sin que la página se mueva de lado.
- Botones de 44 px de alto o más. Uno principal por bloque. Dicen lo que hacen: «Aprobar», «Pedir esta decisión», no «Enviar».
- Una línea por indicador dibujada en SVG, con el límite marcado. Un solo dato es un punto, no una línea.
- Los vacíos enseñan qué sigue: «Todavía no llega ningún mensaje. Manda uno a … o pégalo aquí.»
- Los errores dicen qué pasó y qué hacer, junto al botón que se tocó. Nada de ventanas `alert`.
- Palabras del curso: Meta, Tolerancia, Límite. «Tú decides: la IA solo propone.» Se habla de tú. Nada de «sprint», «dashboard», «payload» ni ids a la vista sin su nombre.
- Números con coma de miles, moneda al final, y siempre la semana del dato si no es la actual: «19% (semana 7)».
