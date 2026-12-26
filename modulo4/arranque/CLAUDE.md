# Torre de control del proyecto

Una página, `torre.html`, que cada semana contesta cuatro preguntas: ¿vamos bien?, ¿qué viene?, ¿qué cambia? y ¿quién decide? Si todo sigue en tolerancia, nadie escala. Quien la construye dirige proyectos y no programa: explícale en español llano qué puede hacer ahora, no qué código escribiste.

@MEMORIA.md

## Dónde está cada cosa

- `SPEC.md`: qué construimos y cómo sabemos que quedó. Manda sobre todo lo demás.
- `referencia/reglas.md`: cómo se calcula cada color y estado. `referencia/datos.md`: qué se guarda y con qué nombre.
- `referencia/aspecto.html`: cómo se ve una torre terminada. Copia sus clases y su forma, nunca sus datos.
- `datos/`: lo que trae el equipo. El caso de ejemplo es Aseguradora Faro.

## Reglas que ya costaron errores

- Todo vive en `torre.html`: un solo archivo, sin instalar nada, sin otros archivos ni librerías.
- Construye debajo de `TU TORRE`. No edites los bloques marcados `PIEZA`: guardan los datos y revisan los cálculos.
- Lo que ya resuelve `Ayuda` (números, fechas, colores, letras, qué falta) se llama, no se vuelve a escribir.
- Guarda solo con `Guardar`. Nada de datos de ejemplo escritos en la página ni botones que no hacen nada.
- Los cálculos van en funciones que no tocan la pantalla y se publican en `window.Torre`.
- Escapa con `limpio()` todo texto que venga de una persona o de la IA.
- Si falta un dato, la página dice qué falta. No lo inventes, no pongas cero, no pintes verde.
- La IA propone y una persona aprueba. Ninguna propuesta se guarda sola. Metas, límites y permisos no los toca.
- Un límite no se mueve porque el dato salió mal. Si todavía no toca exigirlo, se cambia desde qué semana cuenta.
- Dentro de claude.ai no funcionan `alert`, `confirm`, `prompt`, imprimir ni descargar: usa la página misma.

## Para terminar

No digas que algo funciona sin haberlo usado: corre la skill `verificar`. Si dos correcciones seguidas no arreglan algo, detente y di qué te falta saber.
