# Qué hace la torre de control con los datos

Para quien autoriza herramientas en una empresa: sistemas, seguridad o privacidad.

La torre es una hoja de Google con código propio. El equipo del proyecto la instala en una cuenta de Google y desde ahí lee mensajes del proyecto, propone qué registrar y manda avisos. No hay un proveedor en medio: el código está a la vista en **Extensiones › Apps Script**.

## A dónde van los datos

| Dato | Dónde se guarda | Quién lo ve |
|---|---|---|
| Registros del proyecto | En la hoja de Google | Quien tenga acceso a la hoja o el enlace del equipo. Quien patrocina ve un resumen. |
| Texto de los mensajes leídos | En la hoja, pestaña `mensajes` | El equipo |
| Texto que lee la IA | Se manda a la API de Gemini, de Google | Con la llave gratis, Google puede usarlo para mejorar sus productos y puede haber revisión humana. Con una llave de pago, los términos son otros: revísalos. |
| Claves y llaves | En las propiedades del código | Quien pueda editar la hoja |

## Qué se le manda a la IA

- El texto del mensaje. Antes de mandarlo, la torre tapa correos, teléfonos, CURP, RFC, números de tarjeta o cuenta y números de seguro social que reconoce por su forma.
- El nombre del proyecto y las listas de indicadores, riesgos, supuestos, entregas, cambios y decisiones abiertas, para que sepa a qué se refiere el mensaje.
- Los hechos de la semana, para redactar la entrada del resumen.

**No tapa nombres de personas ni montos.** Tampoco garantiza reconocer todos los datos personales. Si un mensaje parece hablar de la salud de alguien, la torre lo detiene, no guarda su texto y no lo manda, salvo que una persona confirme que se lea.

## Permisos que pide

| Permiso | Para qué lo usa | Qué no hace |
|---|---|---|
| Gmail completo | Buscar los correos dirigidos a la dirección `+torre` o con la etiqueta «torre». Google no ofrece uno más chico para esto. | No borra, no mueve, no marca y no lee otros correos. Pero el permiso técnicamente lo permitiría: por eso va en una cuenta solo para el proyecto. |
| Hojas de cálculo | Leer y escribir los registros. Leer otra hoja, si el equipo la conecta. | |
| Mandar correo | Avisos al equipo. A quien patrocina o decide: el resumen, las peticiones y lo que quedó registrado o corregido | No conversa por correo ni registra respuestas: una persona lo hace en la torre. |
| Conectarse a servicios externos | Gemini y, si el equipo los conecta, Jira, Slack o Teams | |
| Ejecutarse sola | Cada cinco minutos, el resumen del lunes y los datos faltantes del jueves | |

## Riesgos que debes conocer

- **El enlace es la llave.** La página no pide usuario ni contraseña. Quien tenga el enlace del equipo puede leer y cambiar todo. Se puede cambiar en cualquier momento y el anterior deja de servir.
- **El nombre es declarado.** Cada persona escribe quién es. El historial sirve para trabajar en equipo, no como prueba de auditoría: quien edita la hoja puede cambiarlo.
- **La página se publica para «Cualquier usuario».** Sin la clave no muestra nada.
- **No hay borrado automático.** Los mensajes se quedan en la hoja hasta que alguien borre sus filas.
- **La cuenta es el punto débil.** Si se pierde la cuenta del proyecto, se pierde la torre. Activa la verificación en dos pasos.

## Si tu empresa no lo permite

1. **Solo a mano:** instala la torre sin llave de IA y con la lectura de correo apagada. Tablero, alertas y decisiones funcionan igual; lo registran las personas. Google pide los mismos permisos.
2. **Cuenta de la organización:** instálala en Google Workspace, con el acceso limitado a su dominio. Falta probarlo en cada empresa: el administrador puede bloquear Apps Script o el acceso externo.
3. **Datos inventados:** úsala solo para aprender.

## Cómo se retira

Borra los activadores, archiva la implementación, quita el permiso en `myaccount.google.com/connections`, borra la llave de la IA y manda la hoja a la papelera. La guía de instalación trae cada paso.
