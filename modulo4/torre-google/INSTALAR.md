# Instala tu torre de control en Google

Al terminar tienes una hoja de Google con los datos, una página web que tu equipo abre con un enlace, y una torre que cada cinco minutos lee el correo del proyecto y propone qué registrar. Nada se registra hasta que una persona lo aprueba.

Se instala una sola vez por equipo, en una sola computadora.

## Quién hace qué

Repartan estos cuatro puestos. La computadora y la cuenta no cambian: cambian las personas.

| Puesto | Qué hace |
|---|---|
| **Instala** | Usa el teclado. Dice en voz alta qué va a apretar antes de apretarlo. |
| **Lleva la lista y el código** | Lee cada paso y lo palomea. Compara cada archivo pegado con el primer renglón, el último y el número que dice su botón. Anota dónde se atoraron. |
| **Prueba** | Escribe en papel un mensaje de prueba sobre Faro, la aseguradora del ejemplo, y predice qué propondrá la IA. Se usan en el paso 7. |
| **Revisa y decide** | Comprueba «Cómo sabes que quedó» y dice si se avanza. En el paso 7 aprueba, corrige o rechaza. |

**Cambien de puesto** donde lo diga la guía: antes de los pasos 3, 5 y 7. Quien instala pasa a llevar la lista, quien lleva la lista pasa a probar, quien prueba pasa a revisar y quien revisa pasa a instalar. Así las cuatro personas instalan una parte y escriben un mensaje.

Cada mensaje de prueba es distinto. Conforme les toque:

1. Uno con una cifra clara y el nombre del indicador.
2. Uno dudoso: «ya casi», «entre 8 y 12».
3. Uno que pide algo nuevo que nadie había acordado.
4. Uno amable que no trae nada que registrar.

¿Son tres? Quien lleva la lista también revisa. ¿Están a distancia? No se pasen la contraseña: instala siempre la misma persona, con la pantalla compartida, y quien tenga el turno le dicta los pasos.

## Antes de empezar

- **Una cuenta de Google nueva, solo para la torre.** La torre va a leer y mandar correo de esa cuenta. No uses la tuya ni la de tu trabajo. Para crearla: entra a `accounts.google.com/signup`, elige **Para uso personal** si lo pregunta, ponle un nombre del proyecto y guarda la contraseña en un lugar seguro. Google puede pedir un teléfono para verificarla.
- **Una ventana de incógnito** donde solo esté abierta esa cuenta. Con varias cuentas abiertas, Google a veces usa la que no es.
- **Datos inventados o sin nombres.** Con la llave gratis de la IA, Google puede usar lo que lee y una persona puede revisarlo.
- **¿Te va a preguntar el área de sistemas?** Dale la hoja `PARA-SISTEMAS.md`.

## 1. Crea la hoja

1. Entra a `sheets.new` y ponle el nombre de tu proyecto.
2. Abre **Archivo › Configuración** y revisa que la zona horaria sea la tuya. De ella salen las horas de los avisos.

## 2. Pega los cuatro archivos

En la hoja abre **Extensiones › Apps Script**. Se abre otra pestaña con un archivo llamado `Código.gs`. Haz los cuatro en este orden, cada uno con su botón «Copiar Codigo», «Copiar Fuentes», «Copiar Pagina» y «Copiar Tarjetas»:

| Copia | Dónde va |
|---|---|
| `para-pegar/Codigo.gs` | En `Código.gs`, que ya existe. |
| `para-pegar/Fuentes.gs` | **+ › Secuencia de comandos**. Nómbralo `Fuentes`. |
| `para-pegar/Pagina.html` | **+ › HTML**. Nómbralo `Pagina`, sin acento. |
| `para-pegar/Tarjetas.html` | **+ › HTML**. Nómbralo `Tarjetas`. |

En cada uno: haz clic dentro del archivo, selecciona todo lo que trae (Ctrl+A; en Mac, Cmd+A), pega encima (Ctrl+V o Cmd+V) y guarda (Ctrl+S o Cmd+S). Escribe los nombres sin terminación: Google agrega `.gs` o `.html`. ¿Quedó con otro nombre? Junto al archivo, abre los tres puntitos › **Cambiar nombre**.

`Pagina` y `Codigo` son largos y tardan unos segundos en pegarse.

**Cómo sabes que quedó:** revisa los cuatro, uno por uno. Que aparezca el menú solo prueba el primero.

1. A la izquierda se ven cuatro archivos: `Código.gs`, `Fuentes.gs`, `Pagina.html` y `Tarjetas.html`.
2. En cada uno, el primer renglón, el último y el número del último renglón son los que dice su botón de copiar. Si el número es casi el doble, lo pegaste dos veces: bórralo todo y pega una vez.
3. Regresa a la hoja y recárgala. En unos segundos aparece el menú **Torre de control**, junto a Ayuda.

«Preparar la torre», en el paso que sigue, vuelve a revisar los archivos por ti y, si uno está mal, te dice cuál.

## 3. Prepara la torre

**Cambio de puestos.** Todas las personas avanzan un lugar.

1. **Torre de control › 1. Preparar la torre**.
2. Google pide permiso. Elige la cuenta del proyecto.
3. Verás «Google no verificó esta aplicación». Es normal: la aplicación la acabas de crear tú y Google no la conoce. **Configuración avanzada › Ir a … (no seguro) › Permitir**.
4. Si después del permiso no pasa nada, vuelve a elegir **1. Preparar la torre**. Si cancelaste, no pasó nada: también se arregla así.
5. Si dice que un archivo no está en su lugar, arréglalo como indica y vuelve a elegir **1. Preparar la torre**.

El permiso de Gmail suena enorme porque Google no ofrece uno más chico para leer y mandar. La torre solo busca los correos dirigidos a su dirección o con la etiqueta «torre». No borra, no mueve ni marca ninguno.

**Cómo sabes que quedó:** aparece «Lista. La torre ya revisa sola cada cinco minutos y los cuatro archivos están en su lugar» y la hoja tiene pestañas nuevas.

## 4. Pon la llave de la IA

1. Entra a `aistudio.google.com/apikey` con la misma cuenta y crea una llave. A algunas cuentas les pide verificar un teléfono.
2. **Torre de control › 2. Llave de la IA**. Pégala ahí. No la pongas en una celda, en un chat ni en una diapositiva.

Cada equipo usa su propia llave: el límite gratis es por proyecto de Google y se agota si varios la comparten.

**Cómo sabes que quedó:** la torre contesta qué modelo respondió y cuáles usará si ese falla. Elige entre los modelos Gemini Flash que tu llave permite y cambia sola de uno a otro cuando uno está saturado o deja de existir.

## 5. Di a quién avisar

**Cambio de puestos.** Todas las personas avanzan un lugar.

**Torre de control › 3. A quién avisar**. Primero los correos del equipo, separados por comas; después el de quien patrocina.

| Quién | Qué le llega |
|---|---|
| El equipo | Propuestas por aprobar, alertas nuevas y respuestas de quien patrocina. Los lunes, el resumen; los jueves, los datos que faltan. |
| Quien patrocina | El resumen y las decisiones que le pidan, solo cuando alguien del equipo aprieta **Enviar**. Cuando el equipo registra o corrige su decisión, un aviso con lo que quedó escrito. |

Los avisos salen de 7 a 21 horas. El primero junta todo lo que ya estaba pendiente; los siguientes solo traen lo nuevo.

## 6. Publica la página

1. En Apps Script: **Implementar › Nueva implementación**. En el engrane, elige **Aplicación web**.
2. **Ejecutar como:** tu cuenta. **Quién tiene acceso:** Cualquier usuario. Sin esa opción, tu equipo no puede entrar.
3. **Implementar** y copia la dirección que termina en `/exec`.
4. En la hoja: **Torre de control › 4. Ver mis enlaces**. Si te pide la dirección, pégala.
5. **No te saltes este:** abre el enlace del equipo en una ventana de incógnito sin ninguna cuenta abierta, o en otro teléfono. Tiene que abrir la torre sin pedir cuenta ni permiso. La torre no puede comprobar esto sola.
6. Manda el enlace del equipo a cada persona, hoy. Cada quien lo abre una vez en el navegador que usa. Si no, cuando llegue el primer aviso su botón no abrirá la torre.

En esa ventana cada dirección tiene su botón **Copiar**, también la del correo `+torre`. Son tres enlaces:

- **Equipo:** puede cambiar todo. Quien lo tenga puede escribir en tu torre; no lo compartas fuera del equipo.
- **Quien patrocina:** solo lee.
- **Otras herramientas:** para que otra aplicación mande datos.

Si un enlace se escapó: **Torre de control › Cambiar los enlaces**. Los anteriores dejan de servir. Los correos al equipo llevan la dirección de la página, no la clave: cada persona guarda su enlace. Los avisos a un canal de Teams o Slack tampoco llevan la clave, pero lo que dicen lo lee todo el canal: usa uno donde solo esté el equipo. Los correos de quien patrocina sí llevan el suyo, que solo lee.

Google pone arriba de la página un letrero que dice que la creó un usuario de Apps Script. No se puede quitar.

## 7. Compruébalo

**Cambio de puestos.** Es el último.

1. Abre el enlace del equipo y carga **Semana 6** del ejemplo de Faro, una aseguradora inventada.
2. Desde otro correo, escribe a la dirección de la torre. Está en **Conexiones**: es la de tu cuenta con `+torre` antes de la arroba. Manda este texto:

> El abandono de llamadas de esta semana fue de 12%. Además, Seguridad no nos da acceso a la base de siniestros y eso frena los avisos.

3. En la página: **Conexiones › Leer ahora**.
4. En **Mensajes** aparecen propuestas con la frase del correo de donde salieron. Aprueba la del 12% y búscala en **¿Vamos bien?**.

5. Manden ahora sus mensajes de prueba, uno por uno, y vuelvan a **Leer ahora**. Antes de abrir cada propuesta, quien escribió el mensaje dice qué espera ver. Quien revisa decide.
6. Comparen lo que predijeron con lo que propuso la IA. Donde no coincida, vean si el mensaje era confuso o si la IA leyó mal. Tú decides: la IA solo propone.

### Ejercicio: cuenta qué tan bien lee

1. Inventen diez mensajes como los de su proyecto. Que tres no traigan nada que registrar. No usen nombres ni datos reales.
2. Antes de mandarlos, escriban junto a cada uno qué debe proponer la torre, o «nada». Ya no lo cambien.
3. Mándenlos, usen **Leer ahora** y comparen cada propuesta con lo escrito.

| Cuenta | Cuándo se suma |
|---|---|
| Aciertos | Propuso lo que escribieron. |
| Falsos | Propuso algo que no escribieron, o con otro dato. |
| Omitidos | Escribieron algo y no lo propuso. |

Si propuso lo correcto con otro dato, súmalo en falsos y en omitidos. Una pregunta de la torre en vez de un dato dudoso no es un falso: anótala aparte. Los omitidos son los que más importan, porque nadie los ve si no los busca. Al terminar, rechacen las propuestas de prueba.

Si llegaste hasta aquí, la torre funciona. **Datos** tiene los botones para traer tu bloque POS o empezar de cero.

A veces un mensaje dice «Nada que registrar». La IA lo leyó y no encontró un número, un avance, un riesgo ni un cambio de tu proyecto. Con una cifra y el nombre del indicador, tal como está en tu torre, casi siempre lo encuentra. También puedes registrarlo a mano.

## Haz que te lleguen los mensajes de tu trabajo

- **Uno por uno:** reenvía el correo a la dirección `+torre`.
- **Outlook, siempre:** **Configuración › Correo › Reglas › Agregar regla**. Elige la condición, por ejemplo el asunto incluye el nombre del proyecto, y la acción **Reenviar a** con la dirección `+torre`. Muchas empresas bloquean el reenvío hacia afuera. Si no llega, pregunta a sistemas; no busques cómo saltarte el bloqueo.
- **Lo que ya está en el Gmail del proyecto:** ponle la etiqueta `torre`. Si no existe, créala con ese nombre.

La torre lee el texto del correo. No lee adjuntos, fotos ni PDF.

## Qué camino sigue un mensaje

1. **Llega** un correo, un mensaje de Slack o lo que mande otra herramienta. La torre lo busca cada cinco minutos.
2. **La IA lo lee** junto con las reglas y un resumen del proyecto, y propone qué registrar. Cada propuesta cita la frase de donde salió.
3. **La torre revisa** la propuesta: si la frase no está en el mensaje, la descarta.
4. **Una persona decide** en **Mensajes**: aprueba, corrige o rechaza.
5. **Se registra** en la hoja, con quién lo aprobó y cuándo.
6. **La torre vuelve a hacer las cuentas** y, si algo cruzó un límite, sale una alerta en la página y un aviso.

| Archivo | Qué hace | ¿Lo cambias? |
|---|---|---|
| `Codigo` | Lee los mensajes, pregunta a la IA, guarda en la hoja y manda avisos | No |
| `Pagina` | Lo que se ve al abrir el enlace, y las cuentas | No |
| `Fuentes` | De dónde más llegan mensajes, tus reglas de aviso y tus indicaciones para la IA | Sí |
| `Tarjetas` | Lo que tu proyecto necesita ver y la torre no trae | Sí |

## Explícale a la IA cómo habla tu proyecto

La torre se usa sin un chat de IA. Aun así, tú puedes ver y afinar lo que ella le pide a la IA.

1. Abre **Conexiones › Ver lo que se le pide a la IA**. Lee las reglas, lo que sabe de tu proyecto y el mensaje.
2. En `Fuentes`, busca `instruccionesPropias_`. Escribe lo que una persona nueva necesitaría saber: siglas, apodos, nombres que se confunden y qué no cuenta como noticia. El archivo trae un ejemplo. Caben 2000 letras.
3. Guarda, publica una versión nueva y vuelve a mirar el pedido: ahí están tus indicaciones.
4. Manda dos veces el mismo tipo de mensaje, antes y después del cambio, y compara lo que propone. Cambia una sola cosa a la vez.

Tus indicaciones ayudan a entender. No cambian las reglas: la IA sigue sin poder inventar cifras y nada se registra sin una persona. Si copias la instrucción para usarla en otro chat, ahí no van incluidas.

## Cuando cambies el código

- **Guardar** deja tu cambio en Apps Script. Lo que corre solo (leer, avisar) ya lo usa; la página que abre tu equipo, no.
- **Una versión** es una foto del código en ese momento. Las anteriores se quedan y puedes volver a ellas.
- **Implementar** decide qué versión ve tu equipo al abrir el enlace.

Después de tocar `Tarjetas` o `Fuentes`:

1. Guarda.
2. **Implementar › Administrar implementaciones › lápiz › Versión: Nueva versión › Implementar**.

El enlace no cambia. No uses «Nueva implementación» otra vez: da otra dirección y la anterior se queda con lo viejo.

**Si el cambio rompió algo:** en esa misma ventana elige la versión anterior e implementa. La página vuelve a como estaba. Luego corrige el archivo con calma. Antes de cambiar un archivo, guarda una copia de su texto.

## Agrégale algo tuyo

Para usar la torre no hace falta un chat de IA. Para agregarle una tarjeta, una fuente o una regla, lo más fácil es pedírselo a uno que escriba código, y revisar tú lo que entrega.

1. **Qué pedir:** qué quieres ver, para quién y qué decisión ayuda a tomar. Una sola cosa a la vez.
2. **Qué darle:** el archivo completo que va a cambiar, `Tarjetas` o `Fuentes`, y el texto de abajo. Antes, guarda una copia de tu archivo.
3. **Cómo revisarlo:** compara sus números con los de la torre, contando a mano dos o tres casos. Si la tarjeta enseña menos renglones que la torre, pregunta cuáles dejó fuera y por qué.
4. **Cómo volver atrás:** elige la versión anterior en **Administrar implementaciones** y pega tu copia en el archivo.

Si una tarjeta no tiene nada que enseñar, no aparece, ni siquiera su título. Pide que diga qué falta en lugar de desaparecer.

Dale a tu chat de IA el texto de `DATOS-PARA-TU-IA.md` y pídelo.

## Si algo falla

Empieza por **Torre de control › Revisar todo**: revisa los archivos, los permisos y las conexiones, y dice cómo arreglar cada cosa.

| Qué ves | Qué haces |
|---|---|
| No aparece el menú | Recarga la hoja y espera diez segundos. Si sigue sin salir, abre `Código.gs`: debe tener todo el contenido y estar guardado. |
| Google marca un error de sintaxis al guardar | El archivo quedó a medias, está dos veces o es el de otro lugar. Selecciona todo, borra y pega otra vez el suyo. |
| La torre dice «En Tarjetas está pegado el texto de Pagina», o algo parecido | Abre ese archivo, bórralo todo, copia el suyo otra vez desde esta guía, pega, guarda y publica una versión nueva. |
| La página se queda en «Abriendo los datos…» | Copia `Tarjetas` otra vez desde esta guía, pégalo completo, guarda y publica una versión nueva. Si sigue igual, haz lo mismo con `Pagina`. Solo si tú habías cambiado `Tarjetas`, pega el mensaje y tu archivo en tu chat de IA. |
| La página sale en blanco | Falta contenido en `Pagina` o tu `Tarjetas` tiene un error. Pega de nuevo y publica una versión nueva. |
| La página muestra código en lugar de la torre | Pegaste un archivo donde va otro. `Pagina` y `Tarjetas` son HTML; `Código` y `Fuentes` son secuencias de comandos. |
| «No se encontró la función doGet» | Publicaste antes de guardar. Guarda y publica una versión nueva. |
| «No se encontró el archivo HTML Pagina» | El archivo se llama distinto. Debe ser `Pagina`, sin acento. Corrígelo y publica una versión nueva. |
| Google pide iniciar sesión al abrir el enlace | El acceso no quedó en «Cualquier usuario». Edita la implementación. Si esa opción no aparece, la cuenta es de una organización que no lo permite. |
| «Necesitas acceso» al abrir el enlace | Lo mismo: **Implementar › Administrar implementaciones › lápiz**, «Quién tiene acceso: Cualquier usuario», versión nueva. Compruébalo en incógnito. Si copiaste la dirección de la hoja o de Apps Script, no es esa: usa la de **4. Ver mis enlaces**. |
| «Este navegador todavía no tiene tu enlace» | Abriste un aviso sin haber entrado antes con tu enlace del equipo en ese navegador. Pídelo a quien instaló la torre y ábrelo una vez. |
| «No se puede abrir el archivo en este momento» | Hay varias cuentas abiertas. Usa una ventana de incógnito. |
| La página dice que el enlace no sirve | Cópialo completo desde **4. Ver mis enlaces**; se cortó lo que va después de `?k=`. |
| La IA dice que hay que esperar | Se acabaron las lecturas gratis de este minuto. La torre lo intenta otra vez en el siguiente ciclo. |
| Mandé un correo y no aparece | Revisa que la dirección lleve `+torre`, o ponle la etiqueta `torre` en el Gmail del proyecto. Luego, **Conexiones › Leer ahora**. |
| Una conexión sale en rojo | **Conexiones › Probar** dice qué falta y dónde se arregla. |
| Tu tarjeta no aparece | Falta publicar una versión nueva: mira «Cuando cambies el código». Si ya la publicaste, la tarjeta no tiene nada que enseñar y por eso se esconde. |

## Lo que conviene saber de los datos

- **Cambiar algo en la hoja:** la torre lo apunta en el historial como «Alguien en la hoja». Si ese dato venía de un mensaje, queda marcado «Cambiado a mano en la hoja; ya no coincide con su fuente».
- **Olvidar un mensaje:** en **Mensajes › Olvidar este mensaje** se borra su texto de la torre. El original sigue en el buzón o en la herramienta de donde vino, y el historial de versiones de la hoja de Google todavía puede guardarlo.

## Para apagarla

Los pasos 1 y 2 la detienen y conservan los datos. Del 3 en adelante, la retiran.

1. **Activadores:** en Apps Script, abre **Activadores** (el reloj) y borra los tres. La torre deja de leer y de avisar.
2. **Página:** **Implementar › Administrar implementaciones › Archivar**. Los tres enlaces dejan de abrir.
3. **Permiso:** en `myaccount.google.com/connections`, busca tu torre y elimina la conexión.
4. **Llaves:** borra la de la IA en `aistudio.google.com/apikey`. Si conectaste Jira, Slack o Teams, retira también esa llave o ese canal de entrada en cada herramienta.
5. **Hoja:** mándala a la papelera de Google Drive y vacía la papelera. Ahí van los registros, los mensajes, el historial y el código.
6. **Correos en la cuenta:** los que llegaron a `+torre` y los que mandó la torre siguen en Recibidos y Enviados. Bórralos, o cierra la cuenta si era solo para esto.
7. **Avisos que ya salieron:** los correos y los mensajes de Teams o Slack siguen con quien los recibió. No se pueden retirar desde aquí.
8. **Respaldos:** los archivos que alguien descargó con «Descargar respaldo» y las copias de la hoja traen todos los datos. Pide que los borren.
9. **Constancia:** anota la fecha y quién la retiró. Fecha: ____ Responsable: ____

## ¿En tu trabajo no usan Google?

Las piezas son las mismas con otro nombre. En `EQUIVALENCIAS.md` está cada una en Google, en Microsoft 365 y en Cloudflare, y lo que falta comprobar.
