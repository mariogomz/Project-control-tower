---
name: verificar
description: Prueba torre.html usándola como una persona y dice qué falla. Úsala después de construir o cambiar cualquier cosa, o cuando pregunten «¿ya funciona?».
---

Usar la página, no leer el código. Si puedes abrir un navegador (el del panel, u otro que tengas), haz el recorrido. Si no puedes, dilo y pide a la persona los pasos del final: no afirmes que funciona.

1. Protege los datos del equipo: traer un archivo reemplaza todo. Prueba en una ventana o perfil de navegador vacío. Si solo tienes el mismo, descarga antes el respaldo, comprueba que el archivo existe y al final tráelo de vuelta y dilo.
2. Abre `torre.html#revision`. Las fallas se corrigen; las pendientes de una parte que ya construiste también son fallas.
3. Con el ejemplo de Faro, recorre cada pantalla en las semanas 1, 7 y 12: gris, rojo y ámbar.
4. Con los datos del equipo (su respaldo más reciente en `datos/`, o `mi-torre.json`), recorre las mismas pantallas: nombres largos, huecos y su tarjeta propia. No escribas sobre esos archivos.
5. Por cada formulario nuevo: guárdalo vacío (debe explicar qué falta), guárdalo bien, recarga y comprueba que sigue ahí. Edítalo y bórralo.
6. Repasa «Queda terminado cuando» de `SPEC.md` y marca cada punto: pasa, falla o todavía no existe. Los que más fallan: gris que salió verde, rechazar sin motivo, «Aprobar» encendido con impactos vacíos o «por confirmar», «no necesitamos nada de ti» con algo en rojo y un dato que se movió de semana.
7. Con Faro en la semana 12, abre cada pantalla en 390 px de ancho: `document.documentElement.scrollWidth` no pasa de 390 en ninguna. Y que la consola no tenga errores.
8. Corrige y repite solo lo que falló. Si algo falla dos veces por la misma razón, detente y explica.

Borra lo que agregaste para probar. Responde con una tabla corta: qué probé, qué pasó. Sin navegador, pide esto a la persona: abrir la página, agregar un registro, recargar, abrir `#revision`, decir qué cuenta sale y borrar el registro.
