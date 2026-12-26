// ---------- Formularios: qué campos tiene cada registro. Un solo dibujante sirve para todos.
const SEMANA = 'La semana del proyecto, por ejemplo 7';
const FORMAS = {
  ficha: { nombre: 'Ficha del proyecto', campos: [
    { c: 'proyecto', t: 'Nombre del proyecto', req: 1 }, { c: 'organizacion', t: 'Organización' }, { c: 'equipo', t: 'Equipo' },
    { c: 'a', t: 'Dónde estamos hoy (A)', tipo: 'largo' }, { c: 'b', t: 'A dónde queremos llegar (B)', tipo: 'largo' },
    { c: 'sponsor', t: 'Patrocinador' }, { c: 'decide', t: 'Quién decide', ayuda: 'El cargo de la persona que puede aprobar cambios y dinero' }, { c: 'pm', t: 'Quién lleva el proyecto' },
    { c: 'vetos', t: 'Quién puede frenar', tipo: 'largo', ayuda: 'Uno por renglón' },
    { c: 'inicio', t: 'Primer lunes del proyecto', tipo: 'fecha' }, { c: 'semanas', t: 'Cuántas semanas dura', tipo: 'numero', min: 1 },
    { c: 'moneda', t: 'Moneda', ayuda: 'Por ejemplo USD o MXN' }, { c: 'presupuesto', t: 'Techo de presupuesto original', tipo: 'numero', dinero: 1, min: 0 },
    { c: 'dentro', t: 'Dentro del alcance', tipo: 'largo', ayuda: 'Uno por renglón' }, { c: 'fuera', t: 'Fuera del alcance', tipo: 'largo', ayuda: 'Uno por renglón' },
    { c: 'restricciones', t: 'Restricciones', tipo: 'largo', ayuda: 'Una por renglón' }] },
  corte: { nombre: 'Condición de corte', campos: [
    { c: 'texto', t: 'Paramos a decidir si…', tipo: 'largo', req: 1, ayuda: 'Escríbelo como lo leería el patrocinador' }, { c: 'indicador', t: 'Indicador que lo muestra', tipo: 'uno', de: 'indicadores', req: 1 },
    { c: 'si', t: 'Se cumple cuando el dato es', tipo: 'opcion', op: { '<': 'menor que', '>': 'mayor que' }, req: 1 }, { c: 'valor', t: 'Este número', tipo: 'numero', req: 1 }, { c: 'semana', t: 'Desde la semana', tipo: 'numero', min: 1, req: 1 }] },
  indicadores: { nombre: 'Indicador', campos: [
    { c: 'nombre', t: 'Qué medimos', req: 1 }, { c: 'unidad', t: 'Unidad', ayuda: 'Por ejemplo %, días, $ o quejas' },
    { c: 'sentido', t: 'Vamos mejor cuando el número', tipo: 'opcion', op: { sube: 'sube', baja: 'baja' }, req: 1 },
    { c: 'linea_base', t: 'De dónde partimos (línea base)', tipo: 'numero' }, { c: 'meta', t: 'A dónde queremos llegar (meta)', tipo: 'numero' },
    { c: 'ambar', t: 'Límite ámbar: a partir de aquí avisamos', tipo: 'numero' }, { c: 'rojo', t: 'Límite rojo: a partir de aquí hay que decidir', tipo: 'numero' },
    { c: 'fuente', t: 'De dónde sale el dato', ayuda: 'El reporte, sistema o persona' }, { c: 'dueno', t: 'Quién responde por este dato', ayuda: 'Un cargo, no un área' },
    { c: 'tipo', t: 'Qué clase de indicador es', tipo: 'opcion', op: { adelantado: 'Adelantado: avisa antes', rezagado: 'Rezagado: confirma después' } },
    { c: 'cadencia_semanas', t: 'Cada cuántas semanas se mide', tipo: 'numero', min: 1, pre: 1 }, { c: 'desde_semana', t: 'Desde qué semana se mide', tipo: 'numero', min: 1, pre: 1 }, { c: 'plazo', t: 'Para cuándo es la meta' }],
    revisar(x) {
      const { ambar: a, rojo: r, meta: m, sentido: s } = x, k = s === 'baja' ? -1 : 1, mayor = (p, q) => (p - q) * k > 0, hay = v => !Motor.vacio(v);
      if (hay(a) && hay(r) && mayor(r, a)) return { rojo: s === 'baja' ? 'Aquí mejor es menos: el rojo debe ser igual o mayor que el ámbar.' : 'Aquí mejor es más: el rojo debe ser igual o menor que el ámbar.' };
      if (hay(a) && hay(m) && mayor(a, m)) return { ambar: s === 'baja' ? 'El ámbar no puede ser más exigente que la meta: debe ser igual o mayor.' : 'El ámbar no puede ser más exigente que la meta: debe ser igual o menor.' };
    } },
  mediciones: { nombre: 'Dato', campos: [{ c: 'indicador', t: 'Indicador', tipo: 'uno', de: 'indicadores', req: 1 }, { c: 'semana', t: 'Semana', tipo: 'numero', min: 0, req: 1, ayuda: SEMANA }, { c: 'valor', t: 'Valor', tipo: 'numero', req: 1 }, { c: 'fuente', t: 'De dónde salió', req: 1, ayuda: 'Un dato sin fuente no se puede defender' }] },
  hitos: { nombre: 'Entrega', campos: [{ c: 'hito', t: 'Qué se entrega', req: 1, ayuda: 'Algo que se puede revisar y decir «sí, está»' }, { c: 'semana_plan', t: 'Semana planeada', tipo: 'numero', min: 1, req: 1 }, { c: 'peso', t: 'Cuánto pesa en el proyecto', tipo: 'numero', min: 0, pre: 10, ayuda: 'Las que cuestan más trabajo pesan más' }, { c: 'dueno', t: 'Quién la entrega' }] },
  avance: { nombre: 'Avance', campos: [{ c: 'hito', t: 'Entrega', tipo: 'uno', de: 'hitos', req: 1 }, { c: 'semana', t: 'Semana', tipo: 'numero', min: 0, req: 1 }, { c: 'estado', t: 'Cómo está', tipo: 'opcion', op: { en_curso: 'En curso', hecho: 'Hecha', bloqueado: 'Trabada', pendiente: 'No ha empezado' }, req: 1 }, { c: 'avance', t: 'Avance de 0 a 100', tipo: 'numero', min: 0, max: 100, req: 1 }, { c: 'semana_pronostico', t: 'Semana en que crees que termina', tipo: 'numero', min: 0 }],
    ajustar: x => x.estado === 'hecho' ? { ...x, avance: 100 } : x.estado === 'pendiente' ? { ...x, avance: 0 } : x,
    revisar: x => x.estado === 'en_curso' && x.avance === 100 ? { estado: 'Si ya está al 100, márcala como hecha.' } : null },
  gasto: { nombre: 'Gasto acumulado', campos: [{ c: 'semana', t: 'Semana', tipo: 'numero', min: 0, req: 1 }, { c: 'planeado', t: 'Planeado hasta esa semana', tipo: 'numero', dinero: 1, min: 0, ayuda: 'La suma desde el inicio' }, { c: 'gastado', t: 'Gastado hasta esa semana', tipo: 'numero', dinero: 1, min: 0, ayuda: 'La suma desde el inicio' }] },
  riesgos: { nombre: 'Riesgo', campos: [
    { c: 'riesgo', t: 'Qué podría pasar', tipo: 'largo', req: 1, ayuda: 'Algo que todavía no ocurre' }, { c: 'senal_temprana', t: 'Señal temprana', tipo: 'largo', ayuda: 'Lo primero que veríamos si empieza a pasar' },
    { c: 'probabilidad', t: 'Probabilidad', tipo: 'opcion', num: 1, op: { 1: '1 · Muy raro', 2: '2 · Poco probable', 3: '3 · Puede pasar', 4: '4 · Probable', 5: '5 · Casi seguro' } },
    { c: 'impacto', t: 'Impacto', tipo: 'opcion', num: 1, op: { 1: '1 · Casi no se nota', 2: '2 · Molesta', 3: '3 · Retrasa o cuesta', 4: '4 · Compromete la meta', 5: '5 · Hunde el proyecto' } },
    { c: 'dueno', t: 'Quién lo vigila', ayuda: 'Una persona o un cargo' }, { c: 'respuesta', t: 'Qué haremos', tipo: 'largo', ayuda: 'Evitarlo, reducirlo, pasarlo a alguien o aceptarlo' }, { c: 'semana_impacto', t: 'Semana en que pegaría', tipo: 'numero', min: 0 }] },
  riesgo_estado: { nombre: 'Estado del riesgo', campos: [{ c: 'estado', t: 'Cómo está esta semana', tipo: 'opcion', op: { abierto: 'En vigilancia', con_senales: 'Ya hay señales', materializado: 'Ya ocurrió', mitigado: 'Bajo control' }, req: 1 }, { c: 'nota', t: 'Qué lo demuestra', tipo: 'largo', req: 1 }] },
  supuestos: { nombre: 'Supuesto', campos: [{ c: 'supuesto', t: 'Qué damos por cierto', tipo: 'largo', req: 1 }, { c: 'si_falla', t: 'Qué pasa si es falso', tipo: 'largo' }, { c: 'prueba', t: 'Cómo lo probamos', tipo: 'largo' }, { c: 'dueno', t: 'Quién lo prueba' }, { c: 'semana_prueba', t: 'Semana de la prueba', tipo: 'numero', min: 0 }] },
  supuesto_estado: { nombre: 'Resultado de la prueba', campos: [{ c: 'estado', t: 'Qué sabemos', tipo: 'opcion', op: { sin_probar: 'Sin probar', validado: 'Es cierto', en_duda: 'Está en duda', roto: 'Es falso' }, req: 1 }, { c: 'nota', t: 'Qué lo demuestra', tipo: 'largo', req: 1 }] },
  senales: { nombre: 'Señal', campos: [{ c: 'texto', t: 'Qué viste', tipo: 'largo', req: 1 }, { c: 'refs', t: 'A qué toca', tipo: 'varios', de: ['riesgos', 'supuestos', 'indicadores', 'hitos'], req: 1 }, { c: 'fuente', t: 'Dónde lo viste', req: 1 }, { c: 'semana', t: 'Semana', tipo: 'numero', min: 0, req: 1 }] },
  cambios: { nombre: 'Solicitud de cambio', campos: [{ c: 'solicitud', t: 'Qué piden cambiar', tipo: 'largo', req: 1 }, { c: 'quien_pide', t: 'Quién lo pide', req: 1 },
    { c: 'impacto_alcance', t: 'Qué le hace al alcance', tipo: 'largo' }, { c: 'impacto_tiempo', t: 'Qué le hace al tiempo', tipo: 'largo' }, { c: 'impacto_costo', t: 'Qué le hace al costo', tipo: 'largo' }, { c: 'impacto_riesgo', t: 'Qué le hace al riesgo', tipo: 'largo' }, { c: 'impacto_valor', t: 'Qué le hace al valor', tipo: 'largo' },
    { c: 'decide', t: 'Quién decide' }, { c: 'semana', t: 'Semana en que lo pidieron', tipo: 'numero', min: 0, req: 1 }] },
  resolver: { nombre: 'Resolver el cambio', campos: [{ c: 'estado', t: 'Decisión', tipo: 'opcion', op: { aprobado: 'Aprobado: entra al acta', rechazado: 'Rechazado', pospuesto: 'Pospuesto' }, req: 1 }, { c: 'decide', t: 'Quién decidió', req: 1 }, { c: 'por_que', t: 'Por qué', tipo: 'largo', req: 1 },
    { c: 'que', t: 'Cómo queda el acta', tipo: 'largo', ayuda: 'Una frase con lo nuevo. Solo si se aprueba', si: x => x.estado === 'aprobado', req: 1 }, { c: 'techo', t: 'Nuevo techo de presupuesto', tipo: 'numero', dinero: 1, min: 0, ayuda: 'Déjalo vacío si no cambia', si: x => x.estado === 'aprobado' },
    { c: 'hito', t: 'Qué entrega cambia de fecha', tipo: 'uno', de: 'hitos', ayuda: 'Déjalo vacío si ninguna se mueve', si: x => x.estado === 'aprobado' }, { c: 'nueva_semana', t: 'Nueva semana de entrega', tipo: 'numero', min: 1, req: 1, si: x => x.estado === 'aprobado' && x.hito },
    { c: 'indicador', t: 'Qué indicador debería moverse', tipo: 'uno', de: 'indicadores', si: x => x.estado === 'aprobado' }, { c: 'revisar', t: 'En qué semana lo revisamos', tipo: 'numero', min: 0, si: x => x.estado === 'aprobado' }] },
  peticiones: { nombre: 'Decisión que pido', campos: [{ c: 'pido', t: 'Qué decisión pido', tipo: 'largo', req: 1, ayuda: 'Que se pueda contestar con sí o no, o eligiendo una opción' }, { c: 'a_quien', t: 'A quién', req: 1 }, { c: 'para_cuando', t: 'Para qué semana', tipo: 'numero', min: 0, req: 1 },
    { c: 'opciones', t: 'Opciones', tipo: 'largo', ayuda: 'Una por renglón, con su costo o consecuencia. Incluye «no hacer nada»', req: 1 }, { c: 'recomendacion', t: 'Qué recomiendo', tipo: 'largo', req: 1 }, { c: 'refs', t: 'En qué se apoya', tipo: 'varios', de: ['indicadores', 'riesgos', 'supuestos', 'cambios', 'hitos'] }] },
  decisiones: { nombre: 'Decisión', campos: [{ c: 'decision', t: 'Qué se decidió', tipo: 'largo', req: 1 }, { c: 'decide', t: 'Quién decidió', req: 1 }, { c: 'por_que', t: 'Por qué', tipo: 'largo', req: 1 }, { c: 'refs', t: 'Qué asunto atiende', tipo: 'varios', de: ['indicadores', 'riesgos', 'supuestos', 'cambios', 'hitos'], ayuda: 'La alerta de lo que marques se apaga porque ya hay decisión' },
    { c: 'indicador', t: 'Qué indicador debería moverse', tipo: 'uno', de: 'indicadores' }, { c: 'revisar', t: 'En qué semana revisamos si sirvió', tipo: 'numero', min: 0, ayuda: 'Si lo dejas vacío, la torre vuelve a preguntar en 4 semanas' }, { c: 'semana', t: 'Semana', tipo: 'numero', min: 0, req: 1 }] },
  permisos: { nombre: 'Permiso para la IA', campos: [{ c: 'accion', t: 'Acción', tipo: 'largo', req: 1 }, { c: 'nivel', t: 'La IA', tipo: 'opcion', op: { puede: 'puede hacerlo sola', pregunta: 'propone y una persona decide', nunca: 'nunca lo hace' }, req: 1 }, { c: 'nota', t: 'Por qué' }] },
};
const ESTADOS = { ...FORMAS.riesgo_estado.campos[0].op, ...FORMAS.supuesto_estado.campos[0].op, ...FORMAS.avance.campos[2].op, solicitado: 'Espera respuesta', aprobado: 'Aprobado', rechazado: 'Rechazado', pospuesto: 'Pospuesto' };
