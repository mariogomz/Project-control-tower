# Qué pasó al reconstruir la torre desde cero

Agentes sin contexto hicieron de equipo: recibieron la carpeta inicial, contestaron la entrevista de un proyecto inventado (una red de clínicas) y pidieron la torre. Cada página pasó después por `revisar.js`, que la usa en un navegador: 24 comprobaciones.

## De un solo pedido

| Qué recibió Claude | Modelo | Minutos | Comprobaciones |
|---|---|---|---|
| Carpeta inicial, con navegador | Opus | 16.4 | 24 de 24 |
| Carpeta inicial corregida, con navegador | Opus | 15.4 | 24 de 24 |
| La misma, segunda corrida | Opus | 15.7 | 24 de 24 |
| Carpeta inicial, sin navegador | Opus | 15.9 | 24 de 24 |
| Carpeta inicial, sin navegador | Sonnet | 12.8 | 24 de 24 |
| Carpeta sin los cimientos (guardado, autorrevisión y aspecto) | Opus | 16.5 | 21 de 24 |
| Nada: solo un párrafo que describe la torre | Opus | 7.6 | No se puede comparar: 4 de 24, porque no conoce el contrato de la página |

La entrevista ocupó 32 segundos de trabajo de Claude cuando recibió las respuestas juntas. En clase manda el tiempo que tarde el equipo en contestar.

## Con carpeta y sin carpeta, usadas por un patrocinador

Otro agente usó las dos torres de Opus en un navegador, sin saber cómo se hizo cada una.

| | Con la carpeta | Solo con un párrafo |
|---|---|---|
| Leer un correo y proponer registros con cita | Sí; detectó una orden escondida y rechazó una cita falsa | No existe |
| Avisar cuando un dato pasa a ámbar | Sí | El estado general siguió «sin alertas» |
| Pantalla para el patrocinador | Aparte y corta | Mezclada con tablas largas |
| Abrir con el proyecto ya cargado | No: había que teclear parte | Sí |

La segunda tardó la mitad y se ve bien. Lo que le falta no se nota hasta que se usa. De ella tomamos la última fila: ahora `/construir todo` deja `datos/mi-torre.json` con el proyecto del equipo. También aclaramos que un riesgo alto nunca deja «¿Qué viene?» en verde.

## Por partes

| Parte | Minutos |
|---|---|
| Indicadores | 9.3 |
| Riesgos | 4.9 |
| Cambios | 4.6 |
| Decidir | 5.1 |
| Mensajes | 10.5 |

En total, 34 minutos repartidos en cinco pedidos. La torre terminada pasó 24 de 24.

## Qué aprendimos

1. **La diferencia la hace la especificación, no el pedido.** El pedido final es `/construir todo`; lo que evita días de ajustes es la entrevista, las reglas escritas y una revisión que Claude corre solo.
2. **La autorrevisión convierte «ya quedó» en una prueba.** Sin navegador, Claude avisó que no la había visto funcionar. Esa frase se enseña como señal de confianza.
3. **Cuando varios constructores adivinan lo mismo, falta una regla.** Pasó con cuatro: un indicador con un solo límite, una señal aislada, las señales de un riesgo ya mitigado y la tarjeta propia del equipo. Ya están en `../arranque/referencia/reglas.md`.
4. **La entrevista encontró contradicciones del equipo**: dos presupuestos distintos, una meta en junio para un proyecto que termina en abril y un beneficio que nadie podía atribuir al proyecto.

## Límites de estas pruebas

- Corrieron en la herramienta de línea de comandos, no en la pestaña Code de la aplicación que usan los estudiantes.
- Son una corrida por caso; el tiempo en clase puede variar, sobre todo con seis equipos construyendo a la vez.
- `revisar.js` mide que funcione, no que se vea bien ni que sirva para decidir.
