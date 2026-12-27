// LO TUYO QUE CORRE SOLO. Aquí conectas una herramienta que la torre no trae, escribes tus reglas de aviso
// y le explicas a la IA cómo habla tu proyecto.
//
// La regla de este archivo: todo va DENTRO de las funciones. Un error dentro se dice en la torre y lo demás sigue.
// Un renglón suelto afuera, con un error, apaga la torre entera hasta que lo quites.
// Para saber si quedó bien: menú «Torre de control» de la hoja › Revisar todo.

// 1. TUS FUENTES: de dónde más llegan mensajes. La torre llama a leer() cada 5 minutos, se salta los que ya conoce,
// se los da a la IA y pone lo que propone en «Mensajes» para que alguien decida.
// Un mensaje es { id: 'único y siempre el mismo', texto: '…', de: 'quién', asunto: '…', cuando: 'fecha ISO' }. Solo texto es obligatorio.
// Las llaves nunca van aquí: guárdalas en Configuración del proyecto › Propiedades de la secuencia de comandos
// y léelas con PropertiesService.getScriptProperties().getProperty('NOMBRE').
function fuentesPropias_() {
  return [
    // Ejemplo: las respuestas de un formulario de Google. Pon la dirección de su hoja y quita las diagonales.
    // {
    //   nombre: 'Formulario de incidencias',
    //   leer() {
    //     const filas = SpreadsheetApp.openByUrl('PEGA-AQUÍ-LA-DIRECCIÓN-DE-LA-HOJA').getSheets()[0].getDataRange().getDisplayValues();
    //     const titulos = filas.shift();
    //     return filas.slice(-50).map(f => ({ id: f[0], de: f[1], asunto: 'Incidencia', texto: titulos.map((t, i) => t + ': ' + f[i]).join('. ') }));
    //   },
    // },
  ];
}

// 2. TUS REGLAS DE AVISO: lo que la torre debe avisar además de lo que ya vigila.
// Devuelve una lista de { titulo: 'qué pasa', detalle: 'por qué importa', sev: 'atencion' o 'critica' }.
// Cada aviso sale una vez por correo, Teams o Slack y se queda en Inicio hasta que la regla deja de cumplirse.
// d, r y w son los mismos que en tus tarjetas: están explicados en «Datos para tu IA».
function avisosPropios_(d, r, w) {
  return [
    // Ejemplo: avisa cuando una persona carga más de tres riesgos abiertos.
    // ...[...new Set(Object.values(d.riesgos).map(x => x.dueno))]
    //   .filter(q => Object.values(d.riesgos).filter(x => x.dueno === q && x.estado !== 'mitigado').length > 3)
    //   .map(q => ({ titulo: q + ' carga demasiados riesgos', detalle: 'Reparte alguno antes del viernes.', sev: 'atencion' })),
  ];
}

// 3. TUS INDICACIONES PARA LA IA: lo que una persona nueva en el proyecto necesitaría saber para entender un mensaje.
// Este texto se suma a lo que la torre ya le pide. Para ver el pedido completo: Conexiones › Ver lo que se le pide a la IA.
// Sirve para explicar siglas, apodos, nombres parecidos y qué cuenta como noticia. Caben 2000 letras.
// No cambia las reglas ni la forma de contestar: la IA sigue sin poder inventar cifras, y todo lo que propone lo decide una persona.
// No pongas llaves ni datos personales: este texto sale hacia la IA con cada mensaje.
// Cómo afinarlo: cambia una sola cosa, guarda, publica, manda un mensaje de prueba y compara lo que propone.
function instruccionesPropias_() {
  return `
`;
  // Ejemplo. Copia estos renglones entre las dos comillas inclinadas de arriba, sin las diagonales, y cámbialos por los tuyos:
  // «El tablero» es el reporte semanal de abandono de llamadas.
  // «Los de abajo» es el equipo de sistemas. Si dicen que algo «ya está», es que lo terminaron en pruebas, no que ya se usa.
  // Hay dos Lauras: Laura M. es de operaciones y Laura P. es de sistemas. Si el mensaje no aclara cuál, no la nombres.
  // El resumen diario de la mesa de ayuda no es un riesgo por sí solo. Propón uno solo si menciona una entrega o una fecha.
}
