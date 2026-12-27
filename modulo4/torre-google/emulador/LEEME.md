# Google de práctica

Una imitación de las partes de Google que usa la torre: hojas de cálculo, correo, permisos, relojes, publicación de la página, Jira, Slack y Teams. Ejecuta los mismos archivos de `para-pegar/` que se pegan en Google.

**No es Google.** Que algo funcione aquí dice que la lógica es correcta. No dice cuánto tarda en Google, cómo se ven sus pantallas hoy, ni si una cuenta en particular tiene algo bloqueado. Eso se comprueba con una cuenta de verdad.

```
node emulador/servidor.js --puerto 8101 --estado /ruta/estado.json --listo --ejemplo
```

| Opción | Qué hace |
|---|---|
| sin opciones | Empieza con una hoja vacía, para practicar la instalación. |
| `--listo` | Archivos pegados, torre preparada y publicada, llave de práctica puesta. |
| `--ejemplo` | Además carga el caso Faro. |
| `--ia gemini` | Lee con Gemini de verdad. Necesita que el entorno ponga la llave. |
| `--ia otra` | Lee con el programa que diga la variable `OTRA_IA`. |

Abre `http://localhost:8101/`. Los botones de arriba adelantan el reloj: la torre lee cada cinco minutos de ese reloj.
