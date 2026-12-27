// LO TUYO QUE CORRE SOLO. Aquí conectas una herramienta que la torre no trae y escribes tus propias reglas de aviso.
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
