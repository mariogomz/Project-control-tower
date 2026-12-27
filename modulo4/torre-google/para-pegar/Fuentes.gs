// TUS FUENTES. Este archivo es tuyo: aquí conectas una herramienta que la torre no trae.
// Cada fuente tiene un nombre y una función leer() que devuelve mensajes. La torre la llama cada 5 minutos,
// se salta los que ya conoce, se los da a la IA y pone lo que propone en «Mensajes» para que alguien decida.
//
// Un mensaje: { id: 'único y siempre el mismo', texto: '…', de: 'quién', asunto: '…', cuando: 'fecha ISO' }
// Las llaves nunca van aquí: guárdalas en Configuración del proyecto › Propiedades del script
// y léelas con PropertiesService.getScriptProperties().getProperty('NOMBRE').

function fuentesPropias_() {
  return [
    // {
    //   nombre: 'Notas de la reunión',
    //   leer() {
    //     const r = UrlFetchApp.fetch('https://…', { muteHttpExceptions: true });
    //     return JSON.parse(r.getContentText()).map(x => ({ id: x.id, texto: x.nota, de: x.autor, asunto: 'Nota', cuando: x.fecha }));
    //   },
    // },
  ];
}
