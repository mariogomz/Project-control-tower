# Qué hace la torre de control con los datos

Para quien autoriza herramientas en una empresa: sistemas, seguridad o privacidad.

La torre es una hoja de Google con código propio. El equipo del proyecto la instala en una cuenta de Google y desde ahí lee mensajes del proyecto, propone qué registrar y manda avisos. Fuera de Google y de lo que el equipo conecte, no hay otro proveedor en medio: el código está a la vista en **Extensiones › Apps Script**.

## A dónde van los datos

| Dato | Dónde se guarda | Quién lo ve |
|---|---|---|
| Registros del proyecto | En la hoja de Google | Quien tenga acceso a la hoja o el enlace del equipo. El enlace de quien patrocina solo lee: recibe los registros, sin mensajes, propuestas, historial, avisos ni permisos. |
| Texto de los mensajes leídos | En la hoja, pestaña `mensajes`, con los datos que reconoce ya tapados. Sí guarda el nombre y la dirección de quien escribió. El original sigue en el buzón o en su herramienta. | Quien tenga acceso a la hoja o el enlace del equipo |
| Nombres y correos del equipo y de quien patrocina | En la hoja y en las propiedades del código | Quien tenga acceso a la hoja o el enlace del equipo |
| Avisos y resúmenes | En el correo de quien los recibe y, si se conecta, en un canal de Teams o Slack | Quien esté en ese buzón o canal |
| Texto que lee la IA | Se manda a la API de Gemini, de Google | Con la llave gratis, Google puede usarlo para mejorar sus productos y puede haber revisión humana. Con una llave de pago, los términos son otros: revísalos. |
| Claves y llaves | En las propiedades del código, sin cifrar | Quien pueda editar la hoja puede abrir el código y verlas |

## Qué se le manda a la IA

- El texto del mensaje. Antes de mandarlo, la torre tapa correos, teléfonos, CURP, RFC, números de tarjeta o cuenta y números de seguro social que reconoce por su forma.
- El nombre del proyecto y las listas de indicadores, riesgos, supuestos, entregas, cambios y decisiones abiertas, y lo que el equipo marcó como «nunca» en sus permisos, para que sepa a qué se refiere el mensaje.
- Las reglas de la torre y, si el equipo las escribió, sus propias indicaciones. No pueden quitar las reglas.
- Los hechos de la semana, para escoger qué renglones abren el resumen.

El equipo puede leer el pedido completo en **Conexiones › Ver lo que se le pide a la IA**.

**A qué modelos.** Usa los modelos Gemini Flash que la llave permite: hasta tres, y cambia sola de uno a otro si uno falla o deja de existir. La torre dice cuáles al probar la conexión de la IA. Están en la propiedad `MODELOS` del código.

**No tapa nombres de personas ni montos.** Los nombres del equipo también van en las decisiones abiertas. Tampoco garantiza reconocer todos los datos personales. Si un mensaje parece hablar de la salud de alguien, la torre lo detiene, no guarda su texto y no lo manda, salvo que una persona confirme que se lea.

## Permisos que pide

| Permiso | Para qué lo usa | Qué no hace |
|---|---|---|
| Gmail completo | Buscar los correos dirigidos a la dirección `+torre` o con la etiqueta «torre». Google no ofrece uno más chico para esto. | No borra, no mueve, no marca y no lee otros correos. Pero el permiso técnicamente lo permitiría: por eso va en una cuenta solo para el proyecto. |
| Hojas de cálculo | Leer y escribir los registros. Leer otra hoja, si el equipo la conecta. | |
| Mandar correo | Avisos al equipo. A quien patrocina o decide: el resumen, las peticiones y lo que quedó registrado o corregido | No conversa por correo ni registra respuestas: una persona lo hace en la torre. Sola, solo manda tres cosas más: a quien contestó una decisión que se le pidió, un aviso de que quedó registrada o se corrigió; los jueves, a cada responsable, los datos que faltan; y los lunes, el resumen al equipo. |
| Conectarse a servicios externos | Gemini y, si el equipo los conecta, Jira, Slack o Teams | Lo que el equipo agregue en el archivo `Fuentes` puede ir a otros sitios: revísalo. |
| Ejecutarse sola | Cada cinco minutos, el resumen del lunes y los datos faltantes del jueves | |

## Riesgos que debes conocer

- **El enlace es la llave.** La página no pide usuario ni contraseña. Quien tenga el enlace del equipo puede leer y cambiar todo. Se puede cambiar en cualquier momento y el anterior deja de servir. Los avisos al equipo, por correo o en un canal de Teams o Slack, no llevan la clave.
- **El nombre es declarado.** Cada persona escribe quién es. El historial sirve para trabajar en equipo, no como prueba de auditoría: quien edita la hoja puede cambiarlo.
- **Se puede corregir a mano en la hoja.** El cambio queda en el historial como «Alguien en la hoja», sin nombre. Si el dato venía de un mensaje, se marca «Cambiado a mano en la hoja; ya no coincide con su fuente». El historial de versiones de la hoja de Google suele decir desde qué cuenta fue.
- **La página se publica para «Cualquier usuario».** Sin la clave no muestra ningún dato.
- **No hay borrado automático.** Los mensajes se quedan en la hoja hasta que alguien use **Olvidar este mensaje**. Eso borra su texto, sus citas en el historial y lo que propuso sin decidir. El original sigue en el buzón o en su herramienta, y el historial de versiones de la hoja de Google todavía puede guardarlo.
- **La cuenta es el punto débil.** Si se pierde la cuenta del proyecto, se pierde la torre. Activa la verificación en dos pasos.

## Si tu empresa no lo permite

1. **Solo a mano:** instala la torre sin llave de IA y con la lectura de correo apagada. Tablero, alertas y decisiones funcionan igual; lo registran las personas. Google pide los mismos permisos.
2. **Cuenta de la organización:** instálala en Google Workspace, con el acceso limitado a su dominio. Falta probarlo en cada empresa: el administrador puede bloquear Apps Script o el acceso externo.
3. **Datos inventados:** úsala solo para aprender.

## Cómo se retira

Es la misma lista de la guía de instalación.

1. **Activadores:** en Apps Script, abre **Activadores** (el reloj) y borra los tres. La torre deja de leer y de avisar.
2. **Página:** **Implementar › Administrar implementaciones › Archivar**. Los tres enlaces dejan de abrir.
3. **Permiso:** en `myaccount.google.com/connections`, busca tu torre y elimina la conexión.
4. **Llaves:** borra la de la IA en `aistudio.google.com/apikey`. Si conectaste Jira, Slack o Teams, retira también esa llave o ese canal de entrada en cada herramienta.
5. **Hoja:** mándala a la papelera de Google Drive y vacía la papelera. Ahí van los registros, los mensajes, el historial y el código.
6. **Correos en la cuenta:** los que llegaron a `+torre` y los que mandó la torre siguen en Recibidos y Enviados. Bórralos, o cierra la cuenta si era solo para esto.
7. **Avisos que ya salieron:** los correos y los mensajes de Teams o Slack siguen con quien los recibió. No se pueden retirar desde aquí.
8. **Respaldos:** los archivos que alguien descargó con «Descargar respaldo» y las copias de la hoja traen todos los datos. Pide que los borren.
9. **Constancia:** anota la fecha y quién la retiró. Fecha: ____ Responsable: ____
