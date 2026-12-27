# La misma torre con otras herramientas

Para quien pregunta «en mi empresa no usamos Google, ¿me sirve?». Sí: lo que aprendes son las piezas y para qué está cada una. Cambia el nombre del botón.

En clase la torre vive en una cuenta de Google de práctica, con datos inventados. No hace falta que tu empresa use Google ni que te dé permiso para aprender. Llevarla a tu trabajo es otra decisión, y se toma con el área de sistemas.

**Qué tan seguro es esto:** la columna de Google es la torre que instalas. Las otras dos son una orientación: nadie las ha construido ni probado en este curso. Lo que dice «por comprobar» depende de tu licencia o de tu empresa, o no lo hemos confirmado: pregúntalo antes de prometerlo. Los nombres de los botones pueden ser otros en español.

| Pieza | En Google Apps Script | En Microsoft 365 | En Cloudflare |
|---|---|---|---|
| **Dónde entra el correo** | Gmail: la dirección `+torre` o la etiqueta `torre` | Power Automate, con el flujo que empieza «Cuando llega un correo nuevo» de Outlook | Una dirección de correo que activa tu programa. Necesita un dominio propio |
| **Reloj** | Un activador, cada cinco minutos | Un flujo programado de Power Automate. Cada cuánto puede correr: por comprobar | Un programa con horario (Cron Triggers) |
| **Tabla** | La hoja de Google | Una lista de Microsoft Lists o una tabla de Excel en SharePoint | Una base de datos (D1). No se abre como una hoja |
| **IA que lee y propone** | Gemini, con tu llave | Una instrucción de AI Builder dentro del flujo (la acción «Run a prompt»). Si tu licencia la incluye y si Copilot sirve para esto: por comprobar | Gemini con la misma llave, u otra IA |
| **Reglas y cuentas** | El archivo `Codigo` | Fórmulas de Excel o condiciones del flujo. Si alcanzan para todas las reglas de la torre: por comprobar | Las mismas cuentas de la torre, casi sin cambios |
| **Aprobación** | La pantalla **Mensajes**: aprobar, corregir o rechazar | Aprobaciones de Power Automate, dentro de Teams. Cómo se contestan y si se puede corregir la propuesta antes de aprobarla: por comprobar | La misma pantalla de la torre |
| **Avisos** | Correo desde Gmail. También a un canal de Teams o Slack | Un mensaje en Teams o un correo de Outlook | Un canal de Teams o Slack. Mandar correo a cualquier dirección pide un plan de pago |
| **Página** | La aplicación web que publicas | Una página de SharePoint, un tablero de Power BI o una aplicación de Power Apps. Cuál permite tu licencia: por comprobar | Una página web en tu propia dirección |
| **Permisos** | Quien tiene el enlace entra. No hay contraseña | La cuenta de trabajo de cada persona y lo que sistemas le permita | Un código que llega al correo de cada persona |

## Lo que no cambia

1. Un mensaje entra solo.
2. La IA propone y cita la frase de donde lo sacó.
3. Una regla revisa que la frase exista.
4. Una persona decide.
5. Queda escrito quién aprobó y cuándo.
6. Las cuentas y los colores salen de reglas, nunca de la IA.

Si a tu versión le falta uno de los seis, ya no es la misma torre. El más fácil de perder es el tercero: en otra herramienta hay que construirlo.

## Si quieres llevarla a tu trabajo

- **Empieza por una sola cadena:** un correo entra, la IA propone, tú apruebas y se agrega un renglón a la tabla. Lo demás viene después.
- **Pregunta tres cosas a sistemas:** qué herramienta de automatización está permitida, qué IA puede leer datos del proyecto y quién debe poder ver la tabla.
- **No conectes la torre de clase al correo de tu empresa** sin ese permiso. Mientras tanto, usa datos inventados.
