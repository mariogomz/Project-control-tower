# Qué pasó al reconstruir la torre desde cero

Agentes sin contexto hicieron de equipo: recibieron la carpeta inicial, contestaron la entrevista de un proyecto inventado (una red de clínicas) y pidieron la torre. Cada página pasó después por `revisar.js`, que la usa en un navegador.

## Con la carpeta que se entrega

`revisar.js` hace 45 comprobaciones (46 si se le da el bloque POS del equipo). Dos equipos inventados, una constructora y una red de clínicas, construyeron su torre desde cero, los dos a la vez en la misma máquina.

| Corrida | Constructora | Clínicas |
|---|---|---|
| Primera | 16.3 min · 43 de 45 | 17.0 min · 44 de 45 |
| Con la carpeta corregida | 17.3 min · 46 de 46 | 17.5 min · 45 de 45 |

Qué falló en la primera y qué se cambió:

- **Faro salía rojo en la semana 12 en vez de ámbar.** Era nuestro: `referencia/reglas.md` se contradecía sobre las alertas ya decididas. Quedó una sola regla.
- **Una tabla se salía 18 px en el teléfono.** También era nuestro: una etiqueta del estilo compartido no partía el renglón. Corregido para todas las torres, y `/verificar` ahora mide cada pantalla.
- **«Las opciones no traen letra».** Falsa alarma de `revisar.js`. También lo era una falla al traer el bloque de la constructora: el programa esperaba el nombre de otro proyecto. En la tabla, esa corrida ya está medida con el programa corregido.

**Una tarjeta propia, de principio a fin.** Los dos equipos pidieron vigilar cuánta gente falta. Claude propuso, enseñó un plan y esperó el sí (13 a 18 segundos cada respuesta). Construirla tardó 2.9 y 3.5 minutos. Después la usamos aparte, en un navegador: se captura, se pone roja, avisa en el inicio y sigue ahí al recargar. Las torres volvieron a pasar todas las comprobaciones.

Lo que esto no prueba: la app de escritorio, la página publicada con su IA y con dos cuentas, ni personas reales. Eso es el ensayo de `../sesiones/ENSAYO.md`.

- `../rescate/` da 46 de 46.
- `revisar.js` es para las torres de los equipos. La del curso está hecha de otra manera; la mide `contrato-curso.js` (90 de 90) y `mismas-reglas.js` compara las dos (47 de 47).

Todo lo que sigue es anterior a ese cambio y usó las 24 comprobaciones de entonces.

## De un solo pedido

| Qué recibió Claude | Minutos | Comprobaciones |
|---|---|---|
| Carpeta inicial, con navegador | 16.4 | 24 de 24 |
| Carpeta inicial corregida, con navegador | 15.4 | 24 de 24 |
| La misma, segunda corrida | 15.7 | 24 de 24 |
| Carpeta inicial, sin navegador | 15.9 | 24 de 24 |
| Carpeta inicial, sin navegador, otra corrida | 12.8 | 24 de 24 |
| Carpeta sin los cimientos (guardado, autorrevisión y aspecto) | 16.5 | 21 de 24 |
| Nada: solo un párrafo que describe la torre | 7.6 | No se puede comparar: 4 de 24, porque no conoce el contrato de la página |

La entrevista ocupó 32 segundos de trabajo de Claude cuando recibió las respuestas juntas. En clase manda el tiempo que tarde el equipo en contestar.

## Con carpeta y sin carpeta, usadas por un patrocinador

Otro agente usó dos de estas torres, una con carpeta y otra solo con el párrafo, en un navegador, sin saber cómo se hizo cada una.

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
