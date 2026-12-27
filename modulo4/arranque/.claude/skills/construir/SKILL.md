---
name: construir
description: Construye la torre en torre.html a partir de SPEC.md, completa o por partes. Úsala con «construir todo», «construir indicadores», «construir riesgos», «construir cambios», «construir decidir» o cuando pidan hacer la torre.
argument-hint: "todo | indicadores | riesgos | cambios | decidir | mensajes"
---

Parte pedida: $ARGUMENTS (si está vacío, `todo`).

1. Lee completos `SPEC.md`, `referencia/reglas.md` y `referencia/datos.md`. De `torre.html` lee desde `TU TORRE` hasta el final; las piezas ya están explicadas en `datos.md`. Mira `referencia/aspecto.html` para saber qué clase va con qué.
2. Di en cuatro líneas qué va a poder hacer la persona al terminar y qué supones. Luego construye sin esperar, salvo que falte algo que cambie lo que haces.
3. Trabaja en este orden: cálculos en `window.Torre`; `#datos` con la ficha y la importación, para tener con qué probar; la pantalla pedida con sus formularios; el inicio, que la resume.
   - `indicadores`: indicadores, mediciones, entregas y dinero.
   - `riesgos`: riesgos, supuestos y señales.
   - `cambios`: solicitudes, resolución con «¿Cabe en el margen del equipo?», «Pedir esta decisión» y versiones del acta.
   - `decidir`: alertas, peticiones y su respuesta, decisiones, «¿Sirvió?», deshacer, resumen y vista del patrocinador.
   - `mensajes`: instrucción para copiar, pegar la respuesta, revisar, aprobar o corregir, permisos.
   - `todo`: las cinco, en ese orden.
4. Escribe para la persona que la usa: títulos que contestan la pregunta, errores junto al campo que dicen qué hacer, pantallas vacías que dicen cuál es el primer paso.
5. En Mensajes hay dos rutas y las dos pasan por `Torre.revisarPropuesta`. Publicada en claude.ai: `const preguntar = window.claude?.use ? await window.claude.use('sample').catch(() => null) : null;` y luego `(await preguntar(texto)).text`. Abierta como archivo, `preguntar` es `null`: botón «Copiar instrucción para Claude» y un cuadro para pegar la respuesta.
6. Corre la skill `verificar` y corrige hasta que pase. Lo que construiste antes tiene que seguir funcionando.

Con `todo`, deja además `datos/mi-torre.json`: un respaldo `torre-1` con todo lo que el equipo ya confirmó en `SPEC.md` y en su bloque (ficha, indicadores con sus límites, riesgos, entregas, techo, condición de corte). Pruébalo importándolo. Así la torre abre con su proyecto y nadie vuelve a teclear. Lo que dice `[POR CONFIRMAR]` va vacío: ni una condición de corte ni un límite que nadie dijo.

Termina con máximo cinco renglones. Primero «Supuse esto; confírmenlo:», con lo que decidiste tú. Luego: que en Datos traigan `datos/mi-torre.json`, qué le falta a la torre y qué debería probar la persona con sus manos.
