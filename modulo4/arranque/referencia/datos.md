# Dónde viven los datos

La torre guarda todo con la pieza `Guardar`, que ya viene en `torre.html`. No escribas otra forma de guardar y no uses `localStorage` directo.

```js
Guardar.datos                    // { ficha: {…}, indicadores: { I1: {…} }, riesgos: { R1: {…} }, … }
Guardar.modo                     // 'navegador' (solo este equipo) o 'compartida' (publicada en claude.ai)
await Guardar.crear('riesgos', { riesgo: '…' }, { quien: 'Ana', accion: 'Agregó un riesgo' })       // pone R1, R2…
await Guardar.guardar('riesgos', 'R1', nuevo, { quien, accion, version: Guardar.version('riesgos', 'R1') })
await Guardar.borrar('riesgos', 'R1', { quien, accion })
await Guardar.reemplazar(datos, { quien, accion })   // traer un respaldo: borra lo anterior
Guardar.respaldo()               // { formato: 'torre-1', fecha, datos }
Guardar.descargar('respaldo.json')   // false si está dentro de claude.ai: ahí muestra el texto para copiar
```

- `guardar` reemplaza el registro completo: parte de una copia del que ya existe.
- Toma `version` al abrir el formulario, no al guardar. Si alguien cambió el registro mientras tanto, lanza `Guardar.Conflicto` con un mensaje para la persona.
- Todas pueden fallar: muestra `error.message` y conserva lo que la persona escribió.
- `alCambiar` ya vuelve a pintar la página. No borres un formulario abierto cuando eso pase.
- Una colección nueva para una tarjeta nueva: agrégala en `colecciones` al llamar a `Guardar.abrir`, con una letra libre.
- El identificador va también adentro del registro como `id`.

## Colecciones

`ficha` es un solo registro con id `principal`: `Guardar.guardar('ficha', 'principal', {…})`. Las demás son listas por identificador. `*` es obligatorio al capturar.

| Colección | Id | Campos |
|---|---|---|
| `ficha` | principal | proyecto*, organizacion, equipo, sponsor, decide, vetos, pm, a, b, dentro, fuera, restricciones, inicio (AAAA-MM-DD), semanas, moneda, presupuesto, condiciones_corte [{texto, indicador, si `<` o `>`, valor, semana}], versiones [{version, semana, cambio, techo, hito, nueva_semana, que, por}] |
| `indicadores` | I1 | nombre*, unidad, sentido* (sube, baja), linea_base, meta, ambar, rojo, fuente, dueno, cadencia_semanas, desde_semana |
| `mediciones` | `6-I1` | semana*, indicador*, valor*, fuente* |
| `hitos` | H1 | hito*, semana_plan*, peso, dueno |
| `avance` | `6-H1` | semana*, hito*, estado* (pendiente, en_curso, hecho, bloqueado), avance* (0 a 100), semana_pronostico |
| `gasto` | `6` | semana*, planeado, gastado (acumulados) |
| `riesgos` | R1 | riesgo*, senal_temprana, probabilidad (1 a 5), impacto (1 a 5), dueno, respuesta, historia [{semana, estado, nota}] (con_senales, materializado, mitigado) |
| `supuestos` | S1 | supuesto*, si_falla, prueba, dueno, semana_prueba, historia [{semana, estado, nota}] (validado, en_duda, roto) |
| `senales` | N1 | semana*, refs*, texto*, fuente* |
| `cambios` | C1 | semana*, solicitud*, quien_pide*, impacto_alcance, impacto_tiempo, impacto_costo, impacto_riesgo, impacto_valor, estado (solicitado, aprobado, rechazado), decide, semana_decision, por_que |
| `peticiones` | Q1 | semana, pido*, a_quien*, para_cuando* (número de semana), opciones* (una por línea), recomendacion*, refs, estado (abierta, decidida), decision |
| `decisiones` | D1 | semana*, decision*, decide*, por_que*, refs, indicador, revisar (número de semana) |
| `permisos` | P1 | accion*, nivel* (puede, pregunta, nunca), nota |
| `propuestas` | X1 | semana, tipo, objetivo, datos, cita, motivo, fuente, estado (pendiente, aprobada, rechazada) |

`a` es «hoy estamos aquí» y `b` es «queremos llegar aquí». Los números se guardan como número, no como texto. `refs` es una lista de identificadores.

## Traer lo que el equipo ya tiene

- **Respaldo:** `{ "formato": "torre-1", "datos": {…} }` entra con `Guardar.reemplazar(x.datos, …)`. `datos/ejemplo-faro.json` tiene ese formato.
- **Bloque POS del equipo:** `proyecto.nombre` → proyecto; `a`, `b`, `equipo`, `organizacion` → igual; `acta.decide`, `acta.vetos`, `acta.dentro`, `acta.fuera`, `acta.restricciones` → ficha; `exito.indicadores[]` {indicador, linea_base, meta, fuente} y `exito.guardrail` → indicadores; `premortem[]` → riesgos; `supuesto_clave` y `supuestos[]` → supuestos; `decision` → decisiones. Un `[POR CONFIRMAR…]` queda vacío. Los límites `ambar` y `rojo` quedan vacíos: los pone el equipo.

Antes de reemplazar, muestra qué va a entrar y cuántos registros hay hoy, y pide confirmación en la página.

## Para que se pueda probar

- Cada campo de formulario lleva `name` igual al nombre de esta tabla y una `<label>`.
- El botón que guarda dice `Guardar`. El que trae datos usa `<input type="file">`.
- Cada pantalla abre con su dirección: `#inicio`, `#indicadores`, `#riesgos`, `#cambios`, `#decidir`, `#mensajes`, `#datos`, `#patrocinador`.
- Cada registro en pantalla lleva `data-id="I1"`. Los indicadores, además, `data-estado="rojo"` con su color.
- La semana que se ve está en `document.body.dataset.semana`.
