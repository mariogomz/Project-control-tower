# Dónde viven los datos

La torre guarda todo con la pieza `Guardar`, que ya viene en `torre.html`. No escribas otra forma de guardar y no uses `localStorage` directo.

```js
Guardar.datos                    // { ficha: {…}, indicadores: { I1: {…} }, riesgos: { R1: {…} }, … }
Guardar.modo                     // 'navegador' (solo este equipo) o 'compartida' (publicada en claude.ai)
await Guardar.crear('riesgos', { riesgo: '…' }, { quien: 'Ana', accion: 'Agregó un riesgo' })       // pone R1, R2…
await Guardar.guardar('riesgos', 'R1', nuevo, { quien, accion, version: Guardar.version('riesgos', 'R1') })
await Guardar.borrar('riesgos', 'R1', { quien, accion })
await Guardar.reemplazar(datos, { quien, accion })   // traer un respaldo: borra lo anterior
// Una decisión que toca varios registros: se guarda completa o no se guarda, y se deshace de una vez
await Guardar.decidir({ quien, accion: 'Aprobó el cambio C1' }, async () => { await Guardar.guardar(…); await Guardar.crear(…); })
Guardar.ultima()                 // { accion, quien, cuando } de la última que se puede deshacer, o null
await Guardar.deshacer({ quien })
Guardar.respaldo(semana)         // { formato: 'torre-1', fecha, semana, datos }; semana: la que está en pantalla
Guardar.descargar(semana)        // respaldo-<proyecto>-<fecha>.json. false si está dentro de claude.ai: ahí muestra el texto para copiar
```

- `guardar` reemplaza el registro completo: parte de una copia del que ya existe.
- Toma `version` al abrir el formulario, no al guardar. Si alguien cambió el registro mientras tanto, lanza `Guardar.Conflicto`: `message` dice quién lo cambió y `actual` trae cómo quedó. Muestra las dos versiones y deja escoger; no pierdas lo escrito.
- Todas pueden fallar: muestra `error.message` y conserva lo que la persona escribió.
- `alCambiar` ya vuelve a pintar la página. No borres un formulario abierto cuando eso pase.
- Una colección nueva para una tarjeta nueva: agrégala en `colecciones` al llamar a `Guardar.abrir`, con una letra libre.
- El identificador va también adentro del registro como `id`.

## La pieza `Ayuda`

Funciones que no tocan la pantalla. `reglas.md` dice cuándo va cada una.

```js
Ayuda.leerNumero(texto, esDinero)            // { valor, error, propone, escrito }
Ayuda.semanaDeHoy(ficha)  Ayuda.rotuloSemana(ficha, 7)  Ayuda.cierre(inicio, 7)  Ayuda.fecha('2026-10-23')   // «23 oct 2026»
Ayuda.color(indicador, valor, semana)        // verde ambar rojo · grises: sin_dato sin_meta sin_limites no_aplica (Ayuda.GRISES)
Ayuda.porQueGris(color, indicador)           // «Todavía no se puede saber: faltan los límites.»
Ayuda.estado(colores, alertas, hayDatos)     // colores: lista; hayDatos: hay medición, avance o gasto
Ayuda.ultimoDato(datos, 'I1', semana)        // la medición vigente, o null
Ayuda.opciones(texto)                        // [{ letra: 'A', texto }]
Ayuda.esPregunta(texto)
Ayuda.datoDe(peticion, datos, semana)        // { indicador, valor, semana, ahora, semana_ahora, cambio } o null
Ayuda.faltaParaAprobar(cambio)               // ['el impacto en el costo', 'quién lo decidió'] o []
Ayuda.quienDecide(datos, calculado, semana)  // { abiertas, sin_pedir, frase, dato, color }; calculado = Torre.calcular(…)
Ayuda.paraPatrocinador(datos, calculado, semana)   // { abiertas, frase, vigilar }; frase vacía si hay una petición abierta
Ayuda.juntar(alertas)                        // un registro, una alerta. calcular la usa al final
Ayuda.nivelRiesgo(probabilidad, impacto)     // bajo medio alto sin_evaluar
Ayuda.anotarLimites(antes, despues, { semana, quien })   // el indicador listo para guardar, con lo que se movió
Ayuda.limitesMovidos(datos, semana)          // [{ indicador, nombre, texto, decision }]
Ayuda.sinDecir(texto)                        // true si está vacío o dice «por confirmar»
Ayuda.porRevisar(datos, semana)              // [{ …decisión, antes, ahora }]
Ayuda.datosDelicados(texto)                  // ['un correo', 'un teléfono', 'datos de salud'] o []
Ayuda.instruccion(datos, semana, mensaje, fuente)   Ayuda.leerRespuesta(texto)   // lanza un error que la persona entiende
Ayuda.ejemplo()                              // los datos de Faro, para Guardar.reemplazar
```

## Colecciones

`ficha` es un solo registro con id `principal`: `Guardar.guardar('ficha', 'principal', {…})`. Las demás son listas por identificador. `*` es obligatorio al capturar.

| Colección | Id | Campos |
|---|---|---|
| `ficha` | principal | proyecto*, organizacion, equipo, sponsor, decide, vetos, pm, a, b, dentro, fuera, restricciones, inicio (AAAA-MM-DD), semanas, moneda, presupuesto, condiciones_corte [{texto, indicador, si `<` o `>`, valor, semana}], versiones [{version, semana, cambio, techo, hito, nueva_semana, que, por}] |
| `indicadores` | I1 | nombre*, unidad, sentido* (sube, baja; sin valor por omisión), linea_base, meta, ambar, rojo, si_rojo, fuente, dueno, cadencia_semanas, desde_semana, limites_movidos (lo llena `Ayuda.anotarLimites`) |
| `mediciones` | `6-I1` | semana*, indicador*, valor*, fuente*, escrito |
| `hitos` | H1 | hito*, semana_plan*, peso, dueno |
| `avance` | `6-H1` | semana*, hito*, estado* (pendiente, en_curso, hecho, bloqueado), avance* (0 a 100), semana_pronostico |
| `gasto` | `6` | semana*, planeado, gastado (acumulados) |
| `riesgos` | R1 | riesgo*, senal_temprana, probabilidad (1 a 5), impacto (1 a 5), dueno, respuesta, historia [{semana, estado, nota}] (con_senales, materializado, mitigado) |
| `supuestos` | S1 | supuesto*, si_falla, prueba, dueno, semana_prueba, historia [{semana, estado, nota}] (validado, en_duda, roto) |
| `senales` | N1 | semana*, refs*, texto*, fuente* |
| `cambios` | C1 | semana*, solicitud*, quien_pide*, impacto_alcance, impacto_tiempo, impacto_costo, impacto_riesgo, impacto_valor, estado (solicitado, aprobado, rechazado, pospuesto), decide, semana_decision, por_que, cabe (si, no), acta |
| `peticiones` | Q1 | semana, pido*, a_quien*, para_cuando* (número de semana), opciones* (una por línea), recomendacion*, refs, dato {indicador, valor, semana}, estado (abierta, decidida), respuesta (A, B…), semana_cierre, decision |
| `decisiones` | D1 | semana*, decision*, decide*, por_que*, refs, indicador, revisar (número de semana), sirvio (si, no, todavia_no), sirvio_nota, sirvio_semana |
| `permisos` | P1 | accion*, nivel* (puede, pregunta, nunca), nota |
| `propuestas` | X1 | semana, tipo, objetivo, datos, cita, motivo (el de la IA), fuente, estado (pendiente, aprobada, rechazada), por_que (el de quien rechaza) |

`a` es «hoy estamos aquí» y `b` es «queremos llegar aquí». Los números se guardan como número, no como texto. `refs` es una lista de identificadores.

Etiquetas que ya conocen: `ambar` «Ámbar desde», `rojo` «Rojo desde», `si_rojo` «Si se pone rojo pedimos que…», `desde_semana` «Los límites cuentan desde la semana…», `decide` «Quién lo decidió», `cabe` «¿Cabe en el margen del equipo?», `acta` «Cómo queda el acta», `pido` «¿Qué pides?».

## Traer lo que el equipo ya tiene

- **Respaldo:** `{ "formato": "torre-1", "datos": {…} }` entra con `Guardar.reemplazar(x.datos, …)`. `datos/ejemplo-faro.json` tiene ese formato. Si trae `semana`, la torre abre en ella; si no la trae, también abre.
- **Bloque POS del equipo:** `proyecto.nombre` → proyecto; `a`, `b`, `equipo`, `organizacion` → igual; `acta.decide`, `acta.vetos`, `acta.dentro`, `acta.fuera`, `acta.restricciones` → ficha; `exito.indicadores[]` {indicador, linea_base, meta, fuente} y `exito.guardrail` → indicadores; `premortem[]` → riesgos; `supuesto_clave` y `supuestos[]` → supuestos; `decision` → decisiones. Un `[POR CONFIRMAR…]` queda vacío. Los límites `ambar` y `rojo` quedan vacíos: los pone el equipo.
- **Ejemplo:** el botón «Ver el ejemplo de Faro» está siempre en Datos, haya o no registros.

Antes de reemplazar, muestra qué va a entrar y cuántos registros hay hoy, ofrece «Descargar mi respaldo primero» y pide confirmación en la página.

## Para que se pueda probar

- Cada campo de formulario lleva `name` igual al nombre de esta tabla y una `<label>`.
- El botón que guarda dice `Guardar`. Los que deciden dicen `Aprobar`, `Rechazar`, `Posponer`, `Responder`, `Pedir una decisión` y `Deshacer`. El que trae datos usa `<input type="file">`.
- En la tarjeta de un cambio, `Resolver` abre un formulario con los campos que faltan y los botones `Aprobar` (con `disabled` mientras falte algo), `Rechazar` y `Posponer`. Pide además `cabe`, `por_que`, `indicador` y `revisar`; `acta` aparece solo con `cabe` en `no`. En la de una petición, `Responder` abre `respuesta`, `decide`, `por_que`, `indicador`, `revisar` y, si viene de un cambio, `estado` (aprobado, rechazado), `cabe` y `acta`.
- `Rechazar` una propuesta abre `por_que` en su misma tarjeta.
- Cada pantalla abre con su dirección: `#inicio`, `#indicadores`, `#riesgos`, `#cambios`, `#decidir`, `#mensajes`, `#datos`, `#patrocinador`.
- Cada registro en pantalla lleva `data-id="I1"`. Los indicadores, además, `data-estado="rojo"` con su color.
- La semana que se ve está en `document.body.dataset.semana`.
