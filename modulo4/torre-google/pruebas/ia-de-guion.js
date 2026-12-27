// Una IA de guion para las pruebas de la página: contesta siempre lo mismo a los mensajes que conoce. No es una IA.
let t = ''; process.stdin.on('data', x => t += x).on('end', () => {
  const guion = [
    [/seguridad no libera el acceso/, [{ tipo: 'avance', objetivo: 'H7', datos: { hito: 'H7', estado: 'bloqueado' }, cita: 'seguridad no libera el acceso', motivo: 'El equipo no puede seguir.', pregunta: '¿Quién lo destraba?' }]],
    [/el proveedor sube su tarifa/, [{ tipo: 'riesgo_nuevo', objetivo: '', datos: { riesgo: 'El proveedor sube su tarifa' }, cita: 'el proveedor sube su tarifa', motivo: 'Encarece el proyecto.', pregunta: '' }]],
  ];
  process.stdout.write(JSON.stringify((guion.find(([r]) => r.test(t)) || [0, []])[1]));
});
