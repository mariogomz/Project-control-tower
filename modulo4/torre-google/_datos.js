// Escribe DATOS-PARA-TU-IA.md: lo que otra IA necesita saber para escribir una tarjeta, una fuente o una regla de aviso.
// Los campos y los ejemplos salen del código y del caso Faro, así no se quedan viejos. Uso: node torre-google/_datos.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const lee = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const { Motor, Nucleo } = vm.runInNewContext(lee('../torre/partes/motor.js') + lee('partes/nucleo.js') + ';({ Motor, Nucleo })', { console });
const d = JSON.parse(lee('../torre/ejemplo-faro.json')).datos, W = 6, r = Motor.conHistoria(d, W);
const corto = (x, n = 90) => typeof x === 'string' && x.length > n ? x.slice(0, n) + '…' : Array.isArray(x) ? x.slice(0, 1).map(y => corto(y, n)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, corto(v, n)])) : x;
const QUE = {
  ficha: 'el proyecto. Es un solo registro: d.ficha.proyecto, d.ficha.pm', indicadores: 'lo que se mide y sus límites. sentido: sube (más es mejor) o baja', mediciones: 'un valor por semana e indicador. indicador apunta al id del indicador',
  riesgos: 'lo que puede salir mal. probabilidad e impacto van de 1 a 5. estado: abierto, con_senales, materializado, mitigado', supuestos: 'lo que se da por cierto. estado: sin_probar, validado, en_duda, roto', permisos: 'qué puede proponer la IA, qué pregunta antes al equipo y qué nunca hace',
  decisiones: 'lo que ya se decidió', hitos: 'las entregas y su semana según el plan', avance: 'el avance de cada entrega por semana. hito apunta al id de la entrega. estado: pendiente, en_curso, bloqueado, hecho',
  gasto: 'planeado y gastado, acumulados a esa semana', senales: 'algo que pasó y que toca un riesgo o supuesto. sentido: a_favor, en_contra, no_se', cambios: 'solicitudes de cambio. estado: solicitado, aprobado, rechazado, pospuesto', peticiones: 'decisiones que se le piden a alguien',
  propuestas: 'lo que propuso la IA. estado: pendiente, aprobada, rechazada', mensajes: 'correos y chats recibidos', avisos: 'avisos que ya salieron', historial: 'quién cambió qué',
};
const campos = Object.entries(Nucleo.ESQUEMA).map(([c, x]) => {
  const uno = c === 'ficha' ? d.ficha : Object.values(d[c] || {})[0];
  return `**d.${c}**: ${QUE[c]}.\nCampos: ${Object.keys(x).join(', ')}.${uno ? `\nEjemplo: \`${JSON.stringify(corto(uno, 60)).slice(0, 420)}\`` : ''}`;
});
const faltan = Object.keys(Nucleo.ESQUEMA).filter(c => !QUE[c]); if (faltan.length) throw new Error('Sin explicar: ' + faltan);
const ver = (n, que, x) => `**r.${n}**: ${que}.\nEjemplo: \`${JSON.stringify(corto(x, 60)).slice(0, 520)}\``;
const ind = r.indicadores.map(({ serie, limites_movidos, ...x }) => x)[0];
const texto = `# Datos para tu IA

Copia todo este texto en tu chat de IA, debajo escribe lo que quieres ver y pega el archivo que vas a cambiar.

---

Vas a escribir código para la torre de control de un proyecto. Es una página que corre en Google Apps Script. Solo se tocan dos archivos y no se instala nada.

## Reglas

1. Contesta con el archivo completo, listo para pegar, sin explicaciones dentro del código que no hagan falta.
2. Si es una tarjeta, va en **Tarjetas.html**, dentro de la etiqueta script, como \`TARJETAS.push({ vista, titulo, pintar(d, r, w, h) { … } })\`. Conserva las tarjetas que ya estén.
3. Si es una fuente de mensajes o una regla de aviso, va en **Fuentes.gs**, dentro de \`fuentesPropias_\` o de \`avisosPropios_\`; lo que la IA debe saber para entender los mensajes, en \`instruccionesPropias_\`. Nada fuera de esas funciones.
4. Todo dato puede faltar. Si a un registro le falta algo, muéstralo igual y di qué falta: no lo dejes fuera. Una entrega puede no tener ningún avance registrado. Si no hay nada que pintar, dilo con una frase: con \`null\`, la tarjeta desaparece con todo y título. Nunca escribas un número inventado ni un cero en lugar de un hueco.
5. Usa \`h\` para crear elementos, nunca \`innerHTML\`: los textos vienen de correos de otras personas.
6. No uses librerías externas ni \`fetch\` en una tarjeta. No escribas dos diagonales seguidas dentro de un texto entre comillas invertidas.
7. No nombres nada de afuera como \`d\`, \`r\`, \`w\`, \`h\`, \`M\`, \`S\` o \`V\`. Pon tus funciones dentro de \`pintar\`.
8. Una tarjeta solo muestra. Para guardar algo, usa los formularios que la torre ya tiene.
9. Al entregar, di cuántos renglones debe mostrar la tarjeta con los datos que te den y cuáles dejaste fuera, para compararlo con lo que enseña la torre.

## La tarjeta

- **vista**: ${"inicio, indicadores (¿Vamos bien?), riesgos (¿Qué viene?), cambios (¿Qué cambia?), decidir (¿Quién decide?), mensajes, datos, conexiones, o patrocinador (la página que ve quien patrocina)"}.
- **titulo**: texto corto.
- **arriba**: opcional. Con \`arriba: true\` la tarjeta sale justo después del título de la parte; sin eso, al final.
- **pintar(d, r, w, h)** devuelve un elemento, una lista de elementos o \`null\`.
  - **d**: los registros del proyecto, tal como están en la hoja.
  - **r**: lo que calculó la torre para la semana que se ve. Los colores salen de aquí: no los vuelvas a calcular.
  - **w**: la semana que se ve, un número.
  - **h(etiqueta, atributos, ...contenido)**: \`h('p', { class: 'tenue' }, 'Texto')\`. Acepta eventos: \`onclick: () => …\`.

Clases que ya tienen estilo: \`lista\` (ul), \`tenue\` (texto secundario), \`nota\` (recuadro), \`error\`, \`fila\` (en línea), \`datos\` (rejilla de cifras).
Ayudas: \`marca('rojo' | 'ambar' | 'verde' | 'gris', 'texto')\` pinta una etiqueta de color. \`M.formato(valor, unidad)\` escribe un número con su unidad. \`tabla([['Título'], …], [[celda, celda], …], 'descripción')\` pinta una tabla. \`dato('Nombre', 'Valor', 'Detalle')\` pinta una cifra.

## d: los registros

Cada grupo es un objeto por id. Para recorrerlo: \`Object.values(d.riesgos)\`. Las semanas son números, contadas desde el lunes de \`d.ficha.inicio\`.

${campos.join('\n\n')}

## r: lo calculado para la semana ${W} del ejemplo

${[ver('estado', 'cómo va el proyecto: verde, ambar, rojo o sin_datos', r.estado), ver('indicadores', 'cada indicador con su valor y color de esta semana. Trae también serie, con sus mediciones', ind), ver('alertas', 'lo que pide atención. sev: critica o atencion', r.alertas[0]),
  ver('hitos', 'cada entrega con su estado, avance, pronóstico y atraso en semanas', r.hitos.at(-1)), ver('riesgos', 'solo los abiertos', r.riesgos[0]), ver('plan', 'dinero y ritmo. total es el presupuesto; costoFinal, la proyección. Puede ser null', r.plan)].join('\n\n')}

También hay \`r.supuestos\`, \`r.cambios\`, \`r.decisiones\`, \`r.senales\`, \`r.nuevas\` (alertas que no estaban la semana pasada) y \`r.resueltas\`.

## Fuentes.gs

- \`fuentesPropias_()\` devuelve una lista de \`{ nombre, leer() }\`. \`leer()\` devuelve \`[{ id, texto, de, asunto, cuando }]\`. El id debe ser siempre el mismo para el mismo mensaje. Corre cada cinco minutos: lee poco y rápido. Ahí sí puedes usar \`UrlFetchApp\`, \`SpreadsheetApp\` y los demás servicios de Google.
- \`avisosPropios_(d, r, w)\` devuelve \`[{ titulo, detalle, sev }]\`. El título identifica al aviso: si cambia, sale otra vez. No pongas en él un número que cambie cada semana; ponlo en detalle.
- \`instruccionesPropias_()\` devuelve un texto de hasta ${Nucleo.TOPE_INDICACIONES} letras que se suma a lo que la torre le pide a la IA. Sirve para siglas, apodos y nombres que se confunden. No cambia las reglas ni la forma de contestar.
- Las llaves se leen con \`PropertiesService.getScriptProperties().getProperty('NOMBRE')\`. Nunca se escriben en el código.

## Lo que quiero

(Escribe aquí qué quieres ver, para quién y qué decisión ayuda a tomar.)
`;
fs.writeFileSync(path.join(__dirname, 'DATOS-PARA-TU-IA.md'), texto);
console.log(`DATOS-PARA-TU-IA.md: ${Math.round(texto.length / 1024)} KB`);
