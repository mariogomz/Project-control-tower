# Los mensajes que escribes

Copia, cambia lo que está entre corchetes y envía. La torre se hace con tres mensajes; los demás la mejoran.

## 1 · Que Claude te entreviste

> /entrevista
> En `datos/` está el bloque POS de mi equipo. Pregúntame lo que falte.

## 2 · Que la construya (sesión nueva)

> /construir todo
> Constrúyela completa según SPEC.md. Ábrela, úsala como la usaría yo y no me digas que terminaste hasta que pase «Queda terminado cuando».

Si vas a trabajar una sesión por pregunta, cambia `todo` por `indicadores`, `riesgos`, `cambios`, `decidir` o `mensajes`.

## 3 · Que alguien que no la hizo la critique

> /critica

Antes descarga tu respaldo en Datos y muévelo a `datos/`: Claude no ve lo que está en tu navegador. También puedes guardar ahí una captura y decir cuál es:

> /critica datos/captura.png

## Cuando algo no quedó

> Esperaba [qué] y pasó [qué]. Lo hice así: [pasos]. Encuentra la causa, corrígela y pruébala tú antes de avisarme.

Si a la segunda no queda, abre una sesión nueva. Ella no vio lo que pasó: cuéntaselo primero.

> Esperaba [qué] y pasó [qué]. Ya se corrigió dos veces y no quedó. Busca la causa, pero no cambies nada todavía. ¿Qué hacía falta saber para hacerlo bien a la primera?

Si la respuesta es una regla y no una disculpa:

> Guarda esa regla en MEMORIA.md para que no vuelva a pasar.

## Cuando quieres algo tuyo

> /tarjeta Quiero vigilar [qué] porque cuando falla decidimos [qué].

Te va a preguntar desde qué número harían algo distinto. Ese límite lo pone el equipo.

## Cada semana

La rutina completa está en `tu-lunes.md`. Con el respaldo de hoy en `datos/`:

> /semana
> Es la semana [número]. Los mensajes están en `datos/mensajes/`.

## Para enseñarla

> Publica torre.html como una página privada mía, con datos compartidos y permiso para usar Claude dentro de la página. Dime el enlace y cómo la comparto con mi equipo.
