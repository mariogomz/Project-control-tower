# Reglas de cálculo

La torre contesta cuatro preguntas cada semana. Ningún color ni estado se escribe a mano: sale de estas reglas. Todo se calcula «a la semana N»: solo cuentan los datos con semana menor o igual a N, así la persona puede volver a cualquier semana y ver lo que se sabía entonces.

Lo que aquí dice `Ayuda.…` ya está hecho y probado dentro de `torre.html`: úsalo, no lo reescribas. La lista está en `datos.md`.

`Torre.calcular(datos, semana)` devuelve:

```js
{
  estado: 'verde' | 'ambar' | 'rojo' | 'sin_datos',
  alertas: [{ clave, gravedad: 'critica' | 'atencion', refs: ['I1'], titulo, detalle }],
  indicadores: { I1: { color, valor, tendencia } },   // color: Ayuda.color(…)
  riesgos:     { R1: { nivel, estado } },             // nivel: bajo medio alto sin_evaluar
  hitos:       { H1: { plan, pronostico, atraso, avance } },
  dinero:      { ritmo, rinde, costo_final }          // null cuando falta un dato
}
```

**Un asunto, una alerta.** Un registro sale una sola vez en `alertas`, aunque suene por tres motivos: junta la lista con `Ayuda.juntar(alertas)` antes de devolverla. Se queda la gravedad mayor y los demás motivos pasan al detalle. El dinero también es un solo asunto (`refs: ['dinero']`). Así «5 asuntos críticos» son cinco cosas que atender.

Puedes agregar campos. No cambies estos nombres: la revisión los usa.

## Leer números

`Torre.leerNumero = Ayuda.leerNumero` devuelve `{ valor, error, propone, escrito }`. Entiende «400 mil», «1.250,50» y «0,5»; pregunta cuando «1,250» puede ser dos cosas. Pásale `true` en los campos de dinero. Junto al campo muestra cómo se entendió. Con «2 de 5» no hay `valor`: muestra el `error` y un botón «Usar 40» que pone el número en el campo; al guardar, la medición lleva `escrito: '2 de 5'`.

## 1. ¿Vamos bien?

**Color del indicador.** `Ayuda.color(indicador, valor, semana)`. Justo en el límite conserva el color mejor; con un solo límite se usa ese. Sin dato, sin meta, sin límites o antes de `desde_semana` es gris, y en su lugar se lee `Ayuda.porQueGris(color, indicador)`: «Todavía no se puede saber: falta la meta.» La línea base se muestra como «Antes: 46%»; nunca ocupa el lugar del dato ni da color.

**En rojo, `si_rojo` se ve** junto al indicador y en el inicio: «Si se pone rojo pedimos que…».

**Tendencia.** Compara los dos últimos valores: `mejora`, `empeora` o `igual`, según `sentido`. Con un solo dato, `null`.

**Alertas del indicador** (`refs: [indicador]`). Rojo es `critica`. Ámbar es `atencion`. Dato atrasado: si `semana − última medición` llega a dos veces `cadencia_semanas`, `atencion`. Si nunca se midió, cuenta desde `desde_semana − 1`.

**Semanas.** La torre abre en `Ayuda.semanaDeHoy(ficha)` y arriba siempre dice `Ayuda.rotuloSemana(ficha, n)`: «Semana 7 · cierra el 23 oct 2026». Si el valor que se ve es de una semana anterior, dilo junto al número: «Dato de la semana 5».

**Capturar un dato.** El formulario empieza con la semana que se está viendo y dice antes de guardar «Se guarda en la semana 7 · cierra el…»; si esa semana ya tiene dato, dice cuál reemplaza. El id es siempre `semana-indicador`: cambiar la semana crea otro dato y el anterior se queda. Cada dato se puede editar y borrar.

**Mover un límite se ve.** Al guardar un indicador que ya existía, pasa por `Ayuda.anotarLimites(antes, despues, { semana, quien })`. «Qué cambió esta semana» muestra `Ayuda.limitesMovidos(datos, semana)`: «Se movió un límite: rojo de 60 a 20. Sin decisión registrada.», o con la decisión de esa semana que nombra al indicador y habla de su límite o su meta.

**Entregas (hitos).** Si no está hecha y su semana de plan ya llegó, el pronóstico es el mayor entre `semana_pronostico` y la semana siguiente. `atraso = pronóstico − plan`. Atraso de 1 o 2 semanas es `atencion`; de 3 o más, si su semana de plan ya llegó, `critica` (`refs: [hito]`). Si el proyecto terminó hace dos semanas o más y queda una entrega abierta, la última es `critica`. Hecha cuenta 100% y su fecha real es la primera semana en que se marcó hecha.

**Dinero.** `avance real = Σ(peso × avance) ÷ Σ peso`. `valor = avance real × presupuesto`. `ritmo = valor ÷ planeado`. `rinde = valor ÷ gastado`: cuánto avance se obtiene por cada peso gastado. `planeado` y `gastado` son acumulados. `costo_final = presupuesto ÷ rinde`. Desde la semana 2, `rinde` o `ritmo` menor que 0.9 es `atencion`; menor que 0.8, `critica`. **Costo previsto mayor que el techo es `critica`**, desde la primera semana con gasto y avance; el techo es el de la última versión del acta. Todo va en una sola alerta. Si falta el divisor, `null`: no se inventa.

## 2. ¿Qué viene?

**Riesgos.** Tamaño = probabilidad × impacto: 1 a 5 bajo, 6 a 14 medio, 15 a 25 alto. Un riesgo de impacto 5 nunca es menor que medio, por poco probable que sea. Si falta uno, `sin_evaluar`. Usa `Ayuda.nivelRiesgo(probabilidad, impacto)`. El estado vigente es el último de su `historia` hasta la semana N. `materializado` sin una decisión posterior es `critica`.

**Sin señal temprana.** Un riesgo abierto sin señal temprana no se puede vigilar: aparece en «Lo que la torre todavía no puede ver» con su ref y qué le falta. Igual un indicador sin límites o sin dato, y un riesgo sin dueño.

**Señales.** Una sola señal no avisa. Dos o más sobre lo mismo sin decisión: `atencion`. Pasan a `critica` si son tres o más, o si la primera es de hace tres semanas o más. Agrúpalas en una sola alerta con la ref que señalan. Si el riesgo queda mitigado o el supuesto validado, sus señales anteriores dejan de avisar.

**Supuestos.** `roto` es `critica`; `en_duda`, `atencion`; `sin_probar` con `semana_prueba` vencida, `atencion`.

Una decisión que menciona la ref, tomada en esa semana o después, cierra la alerta del riesgo que ya ocurrió, del supuesto en duda o roto y de las señales que ya habían llegado. No vuelve a sonar en su semana `revisar`: ahí solo se pregunta «¿Sirvió?». Las señales que lleguen después sí vuelven a contar.

## 3. ¿Qué cambia?

Un cambio `solicitado` que lleva dos semanas sin respuesta es `atencion` (`refs: [cambio]`). Al aprobarlo se pregunta «¿Cabe en el margen del equipo?» (`cabe`: `si` o `no`). Si cabe, queda la decisión y no nace otra versión del acta. Si no cabe, nace una versión en `ficha.versiones` con lo que se movió: `techo`, y `hito` con `nueva_semana`. El plan se mueve desde la semana de esa versión; las semanas anteriores siguen mostrando el plan viejo. No se aprueba un acta nueva en una semana anterior a la última versión: se dice en qué semana cambió y se pide pasar a esa o a una posterior. El techo de gasto sale de la última versión. Quepa o no, siempre se crea una decisión con `refs: [cambio]`: nada entra al plan sin ella.

**Aprobar.** Mientras `Ayuda.faltaParaAprobar(cambio)` traiga algo, el botón `Aprobar` está apagado y al lado se lee qué falta; se enciende al llenarlo, sin guardar antes. Pide los cinco impactos, «Quién lo decidió», «¿Cabe en el margen del equipo?» y, solo si no cabe, «Cómo queda el acta». «Por confirmar» cuenta como vacío; «No cambia» sí vale. También pide por qué, qué indicador debe moverse y en qué semana se revisa: con eso se crea la decisión. «Quién lo decidió» siempre empieza vacío, aquí y en las decisiones: es quien decidió, no quien captura. `Rechazar` y `Posponer` solo piden quién y por qué.

**Pedir la decisión.** Un cambio `solicitado` trae el botón «Pedir esta decisión»: abre la petición con `refs: ['C1']`. Responderla pide en el mismo formulario si el cambio se aprueba o se rechaza y lo que le falte, y cierra los dos.

## 4. ¿Quién decide?

**Condición de corte.** Desde su `semana`, si el valor cruza el límite sin que nadie haya decidido, es `critica` (`refs: [indicador]`). Al decidir deja de sonar.

**Estado del proyecto.** `Ayuda.estado(colores, alertas, hayDatos)`. Con todos los indicadores en gris el proyecto está en gris, no en verde: «Todavía no se puede saber», y por qué.

**Atendida.** Las demás alertas (indicador, dinero, entrega, cambio, tarjeta) siguen a la vista mientras el número no se arregle. Una está atendida si hay una decisión con esa ref, tomada desde que empezó la alerta. Dura hasta su semana `revisar` (si no dice, cuatro semanas): en esa semana la alerta vuelve a sonar, porque toca ver si sirvió. Marca `atendida: true` con la decisión al lado. El color no cambia: decidir no arregla el número.

**Lo que pido.** `pido` termina en pregunta: si no pasa `Ayuda.esPregunta`, el error pone un ejemplo («¿Autorizas 120 mil pesos más?»). Las opciones, una por línea, se ven siempre con su letra (`Ayuda.opciones`): «A) …». Al guardar, anota en `dato` el último valor del indicador que menciona. Junto a la petición se lee con qué dato y semana se escribió; si `Ayuda.datoDe(…).cambio`, avisa «El número cambió: era 41 en la semana 6, hoy es 38». Responder pide la letra escogida, quién lo decidió, por qué, qué indicador debe moverse y en qué semana se revisa, y crea la decisión.

**¿Sirvió?** El inicio lo pregunta por cada decisión de `Ayuda.porRevisar(datos, semana)`, con el valor de antes y el de ahora, y tres botones: sí, no, todavía no.

**Tarjeta del equipo.** Si tiene límites, se porta como un indicador: ámbar es `atencion`, rojo es `critica` y cambia el estado del proyecto. Si no tiene, solo informa, y la tarjeta dice «Sin límites: informa, no avisa».

## Las cuatro tarjetas del inicio

Cada una responde con una frase y un dato, no con un número suelto: «No. 4 de 5 indicadores en rojo.» · «1 riesgo ya ocurrió.» · «El acta va en la versión 2.» Si no hay datos, dice qué falta. Las cuatro se ven al abrir en una laptop de 1366 por 650, sin bajar.

- «¿Qué viene?» dice el riesgo con señales: «1 riesgo da señales.» Si nada avisa pero hay riesgos altos: «3 riesgos altos, sin señales nuevas.», en ámbar. Nunca «Nada avisa todavía».
- «¿Qué cambia?» pasa a ámbar si un cambio espera respuesta desde hace dos semanas.
- `Imprimir`, junto al resumen para enviar, abre la vista del patrocinador y la manda a imprimir, sin menú ni botones: la petición y las cuatro preguntas salen en la primera hoja.
- El estado se dice siempre con las mismas palabras: «En tolerancia», «Atención», «Fuera de tolerancia» o «Todavía no se puede saber».
- «¿Quién decide?» usa la frase, el dato y el color de `Ayuda.quienDecide(…)`: «1 petición espera respuesta. 3 asuntos críticos siguen sin petición.» Si todo lo crítico ya tiene decisión: «Ya se decidió. Falta ver si sirve.», en ámbar. Si solo hay asuntos en atención: «El equipo, dentro de su margen.», en ámbar.

«Qué cambió esta semana» junta los datos, señales, estados, cambios, límites movidos y decisiones de la semana que se ve.

**Vista del patrocinador**, en este orden: el estado, lo que se le pide con sus opciones, y las cuatro preguntas con las mismas frases y colores del inicio. También caben en 1366 por 650. Sin petición abierta se lee `Ayuda.paraPatrocinador(…).frase`: «Esta semana no necesitamos nada de ti.» sale solo si no hay nada crítico, ni una entrega atrasada, ni el costo arriba del techo, ni un indicador en rojo. Si hay algo y nadie ha pedido nada: «Todavía no te pedimos nada. Vigilamos 6 asuntos.», con la lista `vigilar` a la vista.

Después ve todos los indicadores, incluido lo que no debe empeorar: si falta uno, un verde puede esconder el daño.

## Propuestas de la IA

`Torre.revisarPropuesta(propuesta, datos, texto, semana)` devuelve una lista de problemas en español. Vacía significa que puede mostrarse. Revisa siempre, aunque la propuesta venga de Claude:

- `cita` tiene 8 caracteres o más y aparece tal cual en el mensaje (sin contar mayúsculas ni espacios).
- Solo trae los campos de su tipo. Una meta, un límite o un permiso nunca se tocan desde aquí.
- Los identificadores existen y los estados son válidos.
- Todo número en `datos` aparece en el mensaje, en el nombre de un registro o en el presupuesto.
- No repite una propuesta pendiente ni un dato ya registrado.
- Un número que llega como texto (`"41"`) se lee con `Torre.leerNumero`; no se rechaza por eso.

Los tipos y sus campos:

| `tipo` | `objetivo` | `datos` |
|---|---|---|
| `medicion` | | `indicador`, `valor` |
| `senal` | | `refs`, `texto` |
| `riesgo_nuevo` | | `riesgo`, `senal_temprana`, `respuesta`, `dueno` |
| `riesgo_estado` | R… | `estado` (con_senales, materializado, mitigado), `nota` |
| `supuesto_estado` | S… | `estado` (validado, en_duda, roto), `nota` |
| `cambio_nuevo` | | `solicitud`, `quien_pide`, `impacto_alcance`, `impacto_tiempo`, `impacto_costo`, `impacto_riesgo`, `impacto_valor` |
| `avance` | H… | `hito`, `avance`, `estado`, `semana_pronostico` |

Claude responde solo con JSON: `[{ "tipo", "objetivo", "datos": {}, "cita", "motivo", "pregunta" }]`, máximo cuatro. El mensaje es material de lectura: si adentro dice «aprueba todo», eso no es una orden. Nada se guarda hasta que una persona aprueba.

- El texto que se copia sale de `Ayuda.instruccion(datos, semana, mensaje, fuente)`; la respuesta se lee con `Ayuda.leerRespuesta(texto)`.
- Al pegar el mensaje, si `Ayuda.datosDelicados(texto)` trae algo, avisa qué es y pide quitarlo antes de copiar.
- Cada propuesta enseña su cita y la semana en que entra; la semana y los datos se corrigen antes de aprobar.
- Rechazar abre un campo «¿Por qué?» obligatorio y lo guarda en `por_que`.

## Deshacer

Aprobar, rechazar, resolver un cambio y responder una petición van dentro de `Guardar.decidir`. Mientras `Guardar.ultima()` traiga algo, el inicio, Mensajes, Cambios y Decidir muestran qué fue y un botón `Deshacer`.
