// Una IA de guion para las pruebas de la página: contesta siempre lo mismo a los mensajes que conoce. No es una IA.
let t = ''; process.stdin.on('data', x => t += x).on('end', () => {
  const guion = [
    [/seguridad no libera el acceso/, [{ tipo: 'avance', objetivo: 'H7', datos: { hito: 'H7', estado: 'bloqueado' }, cita: 'seguridad no libera el acceso', motivo: 'El equipo no puede seguir.', pregunta: '' }]],
    [/apenas va en 40%/, [{ tipo: 'avance', objetivo: 'H8', datos: { hito: 'H8', avance: 40 }, cita: 'esa entrega apenas va en 40%', motivo: 'Va menos.', pregunta: '' }]],
    [/ya va en 60%/, [{ tipo: 'avance', objetivo: 'H8', datos: { hito: 'H8', avance: 60 }, cita: 'esa entrega ya va en 60%', motivo: 'Avanzó.', pregunta: '' }]],
    [/sale del alcance el SLA/, [{ tipo: 'cambio_nuevo', objetivo: '', datos: { solicitud: 'Abandono de llamadas' }, cita: 'el techo sube a 900,000 pesos y sale del alcance el SLA', motivo: 'Lo pide.', pregunta: '' }]],
    [/81,000 dólares/, [{ tipo: 'gasto', objetivo: '', datos: { monto: '81000', concepto: 'licencias' }, cita: 'pagamos 81,000 dólares de licencias', motivo: 'Es un pago.', pregunta: '' }]],
    [/nos regresa los 5,000/, [{ tipo: 'gasto', objetivo: '', datos: { monto: '5000', concepto: 'licencias' }, cita: 'el proveedor nos regresa los 5,000 de la licencia', motivo: 'Es dinero.', pregunta: '' }]],
    [/bajaron las llamadas con el aviso/, [{ tipo: 'senal', objetivo: 'S1', datos: { refs: ['S1'], texto: 'bajaron las llamadas con el aviso', sentido: 'a_favor' }, cita: 'bajaron las llamadas con el aviso', motivo: 'Habla del supuesto.', pregunta: '' }]],
    [/los clientes agradecen el aviso/, [{ tipo: 'senal', objetivo: 'S1', datos: { refs: ['S1'], texto: 'los clientes agradecen el aviso', sentido: 'a_favor' }, cita: 'los clientes agradecen el aviso', motivo: 'Habla del supuesto.', pregunta: '' }]],
    [/volvieron a subir las llamadas/, [{ tipo: 'senal', objetivo: 'S1', datos: { refs: ['S1'], texto: 'volvieron a subir las llamadas', sentido: 'en_contra' }, cita: 'volvieron a subir las llamadas', motivo: 'Habla del supuesto.', pregunta: '' }]],
    [/el proveedor sube su tarifa/, [{ tipo: 'riesgo_nuevo', objetivo: '', datos: { riesgo: 'El proveedor sube su tarifa' }, cita: 'el proveedor sube su tarifa', motivo: 'Encarece el proyecto.', pregunta: '' }]],
  ];
  process.stdout.write(JSON.stringify((guion.find(([r]) => r.test(t)) || [0, []])[1]));
});
