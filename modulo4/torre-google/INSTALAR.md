# Instala tu torre de control en Google

Al terminar tienes una hoja de Google con los datos, una página web que tu equipo abre con un enlace, y una torre que cada cinco minutos lee el correo del proyecto y propone qué registrar. Una persona del equipo hace la instalación en una computadora, no en el teléfono; las demás miran.

## Antes de empezar

- **Una cuenta de Google solo para el proyecto.** La torre pide permiso para leer y mandar correo de esa cuenta. No uses tu cuenta personal ni la de tu trabajo.
- **Una ventana de incógnito** donde solo esté abierta esa cuenta. Con varias cuentas abiertas, Google a veces abre la página con la que no es.
- **Los cuatro archivos** de la carpeta `para-pegar/`.
- **Datos inventados o sin nombres.** Con la llave gratis de Google, lo que lee la IA puede ser usado por Google y revisado por personas.

## 1. Crea la hoja

1. Entra a `sheets.new` y ponle el nombre de tu proyecto.
2. Abre **Archivo › Configuración** y revisa que la zona horaria sea la tuya.

## 2. Pega los cuatro archivos

Abre **Extensiones › Apps Script**. Se abre otra pestaña con un archivo llamado `Código.gs`.

| Archivo que te dimos | Qué haces |
|---|---|
| `Codigo.gs` | Abre `Código.gs`, borra lo que trae y pega todo el contenido. |
| `Fuentes.gs` | **+ › Secuencia de comandos**. Nómbralo `Fuentes`. Borra lo que trae y pega. |
| `Pagina.html` | **+ › HTML**. Nómbralo `Pagina`, sin acento. Borra lo que trae y pega. |
| `Tarjetas.html` | **+ › HTML**. Nómbralo `Tarjetas`. Borra lo que trae y pega. |

Google agrega solo la terminación `.gs` o `.html`. Los nombres `Pagina` y `Tarjetas` van exactos, con mayúscula: la torre los busca así.

Para copiar un archivo completo: ábrelo, Ctrl+A y Ctrl+C (en Mac, Cmd+A y Cmd+C). `Pagina.html` es largo y puede tardar unos segundos en pegarse.

Guarda con el ícono del disco.

**Cómo sabes que quedó:** regresa a la hoja y recárgala. En unos segundos aparece el menú **Torre de control**, junto a Ayuda.

## 3. Prepara la torre

1. **Torre de control › 1. Preparar la torre**.
2. Google pide permiso. Elige la cuenta del proyecto. Verás «Google no verificó esta aplicación»: es normal, porque la aplicación la acabas de crear tú. **Configuración avanzada › Ir a … (no seguro) › Permitir**.
3. Si después del permiso no pasa nada, vuelve a elegir **1. Preparar la torre**.

**Cómo sabes que quedó:** aparece «Lista. La torre ya revisa sola cada cinco minutos» y la hoja tiene pestañas nuevas.

## 4. Pon la llave de la IA

1. Entra a `aistudio.google.com/apikey` con la misma cuenta y crea una llave. A algunas cuentas les pide verificar un teléfono.
2. **Torre de control › 2. Llave de la IA**. Pégala ahí. No la pegues en una celda, en un chat ni en una diapositiva.

Cada equipo usa su propia llave: el límite gratis es por proyecto de Google y se agota si varios la comparten.

**Cómo sabes que quedó:** la torre contesta qué modelo respondió.

## 5. Publica la página

1. En Apps Script: **Implementar › Nueva implementación**. En el engrane, elige **Aplicación web**.
2. **Ejecutar como:** tu cuenta. **Quién tiene acceso:** Cualquier usuario. Sin esa opción, tu equipo no puede entrar.
3. **Implementar** y copia la dirección que termina en `/exec`.
4. En la hoja: **Torre de control › 4. Ver mis enlaces**. Si te pide la dirección, pégala.

Salen tres enlaces:

- **Equipo:** puede cambiar todo. Quien lo tenga puede escribir en tu torre; no lo compartas fuera del equipo.
- **Quien patrocina:** solo lee.
- **Otras herramientas:** para que otra aplicación mande datos.

La página lleva arriba un letrero de Google que dice que la creó un usuario de Apps Script. No se puede quitar.

## 6. Di a quién avisar

**Torre de control › 3. A quién avisar**. Primero los correos del equipo, separados por comas; después el de quien patrocina.

## 7. Compruébalo

1. Abre el enlace del equipo y carga **Semana 6** del ejemplo de Faro.
2. Desde otro correo, escribe al correo de la torre (está en **Conexiones**; es el de tu cuenta con `+torre` antes de la arroba): «Seguridad no libera el acceso y el equipo no puede seguir».
3. En la página: **Conexiones › Leer ahora**.
4. En **Mensajes** aparece una propuesta con la frase citada. Apruébala.

Si llegaste hasta aquí, la torre funciona. **Datos** tiene los botones para traer tu bloque POS o empezar de cero.

## Cuando cambies el código

Guardar no cambia la página publicada. Después de tocar `Tarjetas.html` o `Fuentes.gs`:

1. Guarda.
2. **Implementar › Administrar implementaciones › lápiz › Versión: Nueva versión › Implementar**.

El enlace no cambia. No uses «Nueva implementación» otra vez: da otra dirección y la anterior se queda con lo viejo.

## Si algo falla

| Qué ves | Qué haces |
|---|---|
| No aparece el menú | Recarga la hoja y espera diez segundos. Si sigue sin salir, revisa que `Código.gs` tenga todo el contenido y esté guardado. |
| «No se encontró la función doGet» | `Código.gs` no tiene todo el contenido, o publicaste antes de guardar. Guarda y publica una versión nueva. |
| «No se encontró el archivo HTML Pagina» | El archivo se llama distinto. Debe ser `Pagina`, sin acento. |
| Google pide iniciar sesión al abrir el enlace | En la implementación, el acceso no quedó en «Cualquier usuario». Edítala. |
| «No se puede abrir el archivo en este momento» | Hay varias cuentas abiertas. Usa una ventana de incógnito. |
| La página dice que el enlace no sirve | Cópialo completo desde **4. Ver mis enlaces**; se cortó lo que va después de `?k=`. |
| La IA dice que hay que esperar | Se acabaron las lecturas gratis de este minuto. La torre lo intenta otra vez en el siguiente ciclo. |
| Una conexión sale en rojo | **Conexiones › Probar** dice qué falta. **Torre de control › Revisar todo** revisa todas. |
| Tu tarjeta no aparece | Falta publicar una versión nueva. Mira «Cuando cambies el código». |

## Para apagarla

En Apps Script, abre **Activadores** (el reloj) y borra los tres. La torre deja de leer y avisar; la página y los datos siguen ahí. Para cerrar la página: **Implementar › Administrar implementaciones › Archivar**.
