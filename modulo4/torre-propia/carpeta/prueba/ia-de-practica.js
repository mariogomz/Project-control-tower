// Una IA de práctica: contesta siempre lo mismo a los diez mensajes del ejemplo. No piensa.
// Sirve para revisar la torre sin llave. Para ver leer a la IA de verdad: el botón «Usar mi llave» o la tabla Pruebas en Google.
(function (G) {
  const p = (tipo, objetivo, datos, cita, motivo, pregunta = '') => ({ tipo, objetivo, datos, cita, motivo, pregunta });
  const BUENAS = {
    m1: [p('medicion', 'I3', { valor: 14.5 }, 'el abandono de llamadas quedó en 14.5%', 'Baja, pero sigue arriba de la meta de 10%.'), p('medicion', 'I5', { valor: 33 }, 'tuvimos 33 quejas formales', 'Las quejas vuelven a estar dentro de la meta.')],
    m2: [p('avance', 'H7', { avance: 75, semana_pronostico: 11, estado: 'en_curso' }, 'ya van al 75% y mantenemos la semana 11', 'Avanza y mantiene su fecha.'), p('gasto', '', { monto: 12500, concepto: 'Factura del proveedor de mensajes' }, 'factura del proveedor de mensajes por $12,500', 'Es un pago del proyecto.'), p('riesgo_nuevo', '', { nombre: 'Se va la única persona que conoce la plataforma de avisos', senal_temprana: 'Nadie más sabe operarla' }, 'la única persona que conoce la plataforma de avisos deja la empresa en tres semanas', 'Los avisos dependen de una sola persona.', '¿Quién se hace cargo y qué tan probable es que esto detenga los avisos?')],
    m3: [p('medicion', 'I4', { valor: 58 }, 'cerramos 58% de los siniestros dentro de los 10 días', 'Todavía fuera de tolerancia.'), p('senal', 'R2', { texto: 'El despacho perdió a dos ajustadores y no espera mejorar este mes.', sentido: 'en_contra' }, 'Perdimos a dos ajustadores y todavía no los reemplazamos', 'El despacho no espera llegar a los 10 días.')],
    m4: [p('senal', 'R4', { texto: 'GIB sigue cotizando con otra aseguradora y decide en la semana 11.', sentido: 'en_contra' }, 'Siguen cotizando con otra aseguradora y deciden en la semana 11', 'La cuenta sigue en riesgo.')],
    m5: [p('medicion', 'I2', {}, 'bajaron 3 puntos contra la semana pasada', 'Mejora, pero el mensaje no dice en cuánto quedó.', '¿En qué porcentaje quedaron los contactos que preguntan por estatus?')],
    m6: [p('senal', 'I2', { texto: 'El call center reporta 1,240 contactos por estatus esta semana.', sentido: 'no_se' }, 'esta semana recibimos 1,240 contactos que preguntan por estatus', 'El dato viene en contactos y el indicador se mide en porcentaje.', '¿Qué porcentaje de todos los contactos representan?')],
    m7: [p('cambio_nuevo', '', { titulo: 'Chatbot en la app para los empleados de GIB', pide: 'Gerente de riesgos de GIB' }, 'pide que agreguemos un chatbot en la app para sus empleados', 'El chatbot está fuera del proyecto: es un cambio.', '¿Qué impacto tiene en tiempo y costo?')],
    m8: [p('decision_nueva', 'R4', { que: 'El reporte a GIB pasa a ser semanal.', por_que: 'Que GIB vea que se le cumple.', quien: 'Director de Experiencia del Cliente' }, 'el reporte a GIB pasa a ser semanal en lugar de quincenal', 'Es una decisión que ya se tomó.')],
    m9: [p('nada', '', {}, '', 'Es una nota de agradecimiento; no trae nada que registrar.')],
    m10: [p('medicion', 'I1', { valor: 81 }, 'El 81% de los siniestros abiertos ya recibe el aviso', 'Más siniestros reciben aviso.')],
  };
  class IA {
    constructor(mensajes) { this.casos = (mensajes || []).map(m => ({ texto: m.texto, propuestas: BUENAS[m.id] })); this.fallas = []; this.pedidos = []; this.llave = null; this.modo = null; }
    // «Si te llega este texto, contesta esto.» Lo último que se dice manda.
    dice(texto, propuestas) { this.casos.unshift({ texto, propuestas }); return this; }
    red(url, p, M) {
      const cuerpo = (() => { try { return JSON.parse(p.payload); } catch (x) { return null; } })(), dicho = (cuerpo?.messages || []).map(m => m.content).join('\n');
      this.pedidos.push({ url, modelo: cuerpo?.model, dicho, autorizacion: p.headers?.Authorization || p.headers?.authorization || '' });
      if (!/\/chat\/completions$/.test(url) || String(p.method).toLowerCase() !== 'post') return { estado: 404, cuerpo: '{"error":{"message":"not found"}}' };
      if (!/^Bearer \S+$/.test(this.pedidos.at(-1).autorizacion) || this.modo === 'llave') return { estado: 400, cuerpo: '{"error":{"message":"API key not valid. Please pass a valid API key."}}' };
      if (this.modo === 'caida') return { estado: 503, cuerpo: '{"error":{"message":"overloaded"}}' };
      if (this.modo === 'sin_red') return { falla: 'Address unavailable: ' + url };
      if (this.modo === 'primer_modelo' && this.pedidos.filter(x => x.dicho === dicho).length === 1) return { estado: 503, cuerpo: '{"error":{"message":"overloaded"}}' };
      if (this.llave) return this.deVerdad(url, p);
      const liso = t => String(t).replace(/\s+/g, ' '), d = liso(dicho);
      const caso = this.casos.find(c => d.includes(liso(c.texto).slice(0, 120)));
      const texto = this.modo === 'basura' ? '{"propuestas":[{"tipo":"medi' : JSON.stringify({ propuestas: caso?.propuestas || [G.Practica.propuesta('sin_lugar', '', {}, '', 'La IA de práctica solo conoce los diez mensajes del ejemplo. Con tu llave lee cualquiera.')] });
      return { estado: 200, cuerpo: JSON.stringify({ choices: [{ message: { role: 'assistant', content: texto }, finish_reason: 'stop' }] }) };
    }
    deVerdad(url, p) { // solo en el navegador; la llave vive en esta ventana y no se guarda
      try { const x = new XMLHttpRequest(); x.open('POST', url, false); x.setRequestHeader('Content-Type', 'application/json'); x.setRequestHeader('Authorization', 'Bearer ' + this.llave); x.send(p.payload); return { estado: x.status, cuerpo: x.responseText }; } catch (e) { return { falla: 'Address unavailable: ' + url }; }
    }
  }
  G.Practica = Object.assign(G.Practica || {}, { IA, propuesta: p });
  if (typeof module !== 'undefined' && module.exports) module.exports = G.Practica;
})(typeof globalThis !== 'undefined' ? globalThis : window);
