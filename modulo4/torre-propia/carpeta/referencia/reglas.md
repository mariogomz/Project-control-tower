# Cómo sale cada color y cada alerta

`calcular(datos, semana)` recibe las pestañas como las da `leerTodo` y devuelve:

```js
{
  estado: 'verde' | 'ambar' | 'rojo' | 'gris',
  respuestas: {                       // color y una frase por pregunta
    vamos:  { color, frase },
    viene:  { color, frase },
    cambia: { color, frase },
    decide: { color, frase }
  },
  alertas: [{ clave, gravedad: 'critica' | 'atencion', titulo, detalle, atendida }],
  indicadores: { I1: { color, valor, semana, tendencia } },   // tendencia: mejora, empeora, igual o null
  dinero: { gastado, avance, rinde, costo_final }             // null: todo `dinero`, cuando falta un dato
}
```

No usa la fecha de hoy ni servicios de Google. Solo cuenta lo que tiene semana menor o igual a `semana`. Los números pueden llegar como número o como texto; una celda vacía es «falta», no cero.

**Semana.** La 1 empieza el lunes `inicio`. Antes de esa fecha es la 0.

**Un asunto, una alerta.** `clave` es el id (`I2`, `H7`, `R4`, `C1`, `Q1`, `D3`) o `dinero`. Si algo suena por dos motivos queda una sola alerta con la gravedad mayor y los dos motivos en `detalle`. Primero van las críticas.

## ¿Vamos bien? — `I`, `H` y `dinero`

- **Color del indicador.** Si `sube`: verde desde `ambar`, ámbar desde `rojo`, rojo debajo. Si `baja`: verde hasta `ambar`, ámbar hasta `rojo`, rojo arriba. Justo en el límite conserva el color mejor. Gris si falta el dato o un límite, o si la semana es menor que `desde_semana`. Vale el último dato, aunque sea de otra semana, y se dice de cuál.
- Rojo es `critica`; ámbar, `atencion`. Sin dato nuevo durante el doble de `cadencia_semanas` o más es `atencion`: si nunca se midió, cuenta desde `desde_semana`.
- **Entregas.** Sin terminar, el pronóstico es el mayor entre `semana_pronostico`, `semana_plan` y, si el plan ya pasó, la semana actual. Atraso es pronóstico menos plan: 1 o 2 semanas es `atencion`, 3 o más `critica`.
- **Dinero.** `gastado` suma los gastos. `avance` es la suma de `peso × avance` entre la suma de `peso`, de 0 a 1. `rinde = avance × presupuesto ÷ gastado`. `costo_final = presupuesto ÷ rinde`. `critica` si `costo_final` o `gastado` pasa del `techo`, o si `rinde` es menor que 0.8; `atencion` si es menor que 0.9. Si falta algo o el gasto es cero, `null` y sin alerta.

## ¿Qué viene? — `R`

- **Tamaño** es probabilidad × impacto: de 1 a 5 bajo, de 6 a 14 medio, de 15 a 25 alto. Con impacto 5 nunca es bajo. Si falta uno, sin evaluar.
- Un riesgo `materializado` es `critica`. Uno alto y `abierto` sin `dueno` o sin `respuesta` es `atencion`.
- **Señales.** Una sola no avisa. Dos `en_contra` sobre el mismo registro es `atencion`; tres o más, `critica`. Cuentan solo las de una semana posterior a la de la última decisión sobre él. No suenan las de un riesgo `mitigado` o `cerrado`. Suenan con la clave de lo que señalan.

## ¿Qué cambia? — `C`

Un cambio `solicitado` con dos semanas o más sin respuesta es `atencion`.

## ¿Quién decide? — `Q` y `D`

Una petición `abierta` es `atencion`; si ya pasó su `para_semana`, `critica`. Una decisión que llegó a su semana `revisar` con `sirvio` vacío es `atencion`: «¿Sirvió?».

## Atendida

Una alerta de `I`, `H`, `R`, `C` o `dinero` va con `atendida: true` si hay una decisión con esa clave en `sobre`, de esta semana o de las cuatro anteriores, que todavía no llega a su semana `revisar`. Se sigue viendo con la decisión al lado: decidir no arregla el número.

## Color de cada pregunta y del proyecto

Una crítica sin atender la pinta de rojo. Una crítica atendida o una `atencion`, de ámbar. Si no hay, verde. `vamos` es gris si ningún indicador tiene color y nada suyo está en rojo, y `viene` es gris si no hay ningún riesgo registrado: una lista vacía no es una buena noticia. El estado del proyecto es el peor de los cuatro, sin contar un `viene` gris; si `vamos` es gris y ninguna es roja, es gris.

**La frase** nombra lo peor primero y cabe en una línea: «Fuera de tolerancia: Abandono de llamadas (19%, límite 17%).» Con todo bien: «Todo en tolerancia.» En gris dice qué falta: «Todavía no se puede saber: ningún indicador tiene dato.» En pantalla, verde se lee «En tolerancia», ámbar «Atención», rojo «Fuera de tolerancia» y gris «Todavía no se puede saber».
