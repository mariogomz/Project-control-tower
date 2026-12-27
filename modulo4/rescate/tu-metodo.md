# Tu método, para el siguiente problema

La torre fue el primero. Estos siete pasos sirven para cualquier otra cosa que quieras construir con Claude.

1. **Empieza por la decisión.** Di quién va a decidir qué, y cuándo. No empieces por la pantalla.
2. **Que te entreviste.** De una pregunta en una. Lo acordado queda en `SPEC.md`, con «Queda terminado cuando».
3. **Sesión nueva y plan.** Pide el plan, léelo y corrígelo. Construye hasta que digas que sí.
4. **Pide pruebas que deban fallar.** Un dato vacío, uno imposible, uno repetido. Que te enseñe qué pasó.
5. **Pruébalo tú.** Con un caso del que ya sabes la respuesta, escrita antes en papel.
6. **Ojos frescos.** Otra sesión que lo critique, y una persona que no lo hizo. Tú, treinta segundos en silencio.
7. **Guarda lo aprendido.** Si algo falla dos veces, sesión nueva y una regla. Si lo repites cada semana, una skill.

## Para empezar

Crea una carpeta vacía. Ábrela en la pestaña Code, cambia lo que va entre corchetes y envía este mensaje, una sola vez:

> Quiero que [quién] pueda decidir [qué] cada [cuándo]. Hoy lo resolvemos así: [cómo, y qué sale mal].
>
> Esta carpeta está vacía. En esta sesión no construyas nada: solo acordemos y déjalo por escrito.
>
> 1. Entrevístame. Una pregunta a la vez, siete como máximo. Pregunta lo que cambiaría el resultado: quién lo usa, de dónde salen los datos, qué no debe hacer y cómo sabremos que quedó. Si no sé algo, márcalo [POR CONFIRMAR]; no lo inventes.
> 2. Escribe `SPEC.md`, de una página: para qué sirve, quién decide qué, qué hace, qué no hace y «Queda terminado cuando», con frases que se puedan comprobar. Incluye tres casos que deben fallar y qué debe pasar en cada uno, y un caso normal con el resultado esperado, para que yo lo confirme.
> 3. Escribe `CLAUDE.md`, de veinte líneas como máximo: qué es esto, dónde está cada cosa y estas reglas. Los datos van en `datos/`, separados de la página, y no se cambian sin mi permiso. Antes de construir, enseña el plan y espera mi sí. Nada está terminado sin correr las pruebas de `SPEC.md` y enseñar el resultado. Si dos correcciones seguidas no arreglan algo, detente y di qué te falta saber.
> 4. Escribe `MEMORIA.md` vacía, con una línea que diga cómo se usa: una regla por renglón, qué hacer y por qué. Haz que `CLAUDE.md` la lea.
> 5. Al final, dame tres mensajes para pegar, cada uno en una sesión nueva: uno para planear y construir, uno para que ojos frescos lo critiquen sin cambiar nada, y uno para guardar lo aprendido como regla o como skill.
>
> Empieza con la primera pregunta.

Contesta la entrevista. Lee `SPEC.md` en voz alta: si algo no es cierto, corrígelo ahí, no después. Luego abre una sesión nueva y pega el primer mensaje.

**Antes de meter datos de verdad:** sin nombres de clientes, teléfonos ni datos de salud. Y nada se envía solo: Claude prepara, una persona envía.

---

**Mi siguiente problema es:** ______________________________

**Quien lo va a decidir es:** ______________________________

**Empiezo el día:** ______________________________
