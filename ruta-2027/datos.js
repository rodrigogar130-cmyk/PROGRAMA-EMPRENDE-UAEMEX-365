// Fuente común del mapa y de la guía local de NOVA. El id coincide con el
// ancla del manual en documentos-2027. Planeación 2027, pp. 2 y 9–14.
window.rutaUE = [
  {
    id: 'inspiration', etapa: 'I', nombre: 'Inspiration Days', mes: 'Febrero', verbo: 'Detecta',
    caso: {
      pregunta: 'En la cafetería sobra comida. ¿Cómo convertirías esa observación en una prueba de siete días?',
      respuesta: 'Con permiso del personal, el grupo mide cuánta comida sobra por plato al servir una porción única. Después ofrece dos tamaños de porción y vuelve a medir. ¿Qué cambió?'
    },
    objetivo: 'Identifica a estudiantes con interés en emprender a partir de experiencias reales y un primer reto.',
    tareas: [
      'Invita a panelistas y elige quién modera.',
      'Difunde la jornada y registra la asistencia.',
      'Cierra con un experimento de siete días.'
    ],
    evidencia: 'Lista de asistencia, encuesta y reporte de la jornada.',
    siguiente: 'Invita al Hackathon a quienes quieran poner a prueba su idea.',
    preparacion: 'Empieza cuatro semanas antes. Reserva la sede y tramita permisos. Se sugieren de tres a cinco panelistas, una persona moderadora y al menos 90 minutos.',
    equipo: 'Cada estudiante identifica un problema, plantea una hipótesis y define cómo medir su experimento en siete días.',
    pregunta: '¿Cómo organizo Inspiration Days 2027 en mi unidad? Incluye el guion del moderador, el reto de siete días y las evidencias.',
    recursos: [
      ['Guion del moderador', 'documentos-2027/index.html#moderador'],
      ['Presentación de Inspiration Days', 'PDF/Inspitation_Day.pdf']
    ]
  },
  {
    id: 'hackathon', etapa: 'I', nombre: 'Hackathon', mes: 'Marzo', verbo: 'Canaliza',
    caso: {
      pregunta: 'Si el reto asignado es reducir el desperdicio de comida, ¿a quién integrarías al equipo?',
      respuesta: 'Una persona conversa con los comensales, otra diseña una forma de elegir la porción y otra compara los residuos por plato. Acuerdan quién coordina la prueba y quién presenta lo aprendido.'
    },
    objetivo: 'Forma equipos con habilidades complementarias para proponer y probar soluciones a problemas reales.',
    tareas: [
      'Revisa los retos presentados o asignados.',
      'Valida equipos de hasta cinco y coordina mentorías.',
      'Organiza las presentaciones y la evaluación.'
    ],
    evidencia: 'Propuestas, rúbricas, acta de resultados y reporte para la DDE.',
    siguiente: 'Acuerda el seguimiento en Academy y envía a la DDE el expediente de los proyectos seleccionados.',
    preparacion: 'Reserva de seis a ocho semanas de preparación. Puedes empezar en enero, en paralelo con Inspiration Days. Consulta el Banco Institucional de Retos Vigentes 2027. Si el equipo quiere cambiar de reto, debe justificarlo y obtener autorización de la coordinación.',
    equipo: 'El equipo identifica a su usuario, contrasta la hipótesis, diseña un producto mínimo viable y presenta su propuesta en tres a cinco minutos.',
    pregunta: '¿Cómo preparo el Hackathon 2027 desde el banco de retos hasta la selección y canalización de equipos? Incluye plazos y evidencias.',
    recursos: [['Desafío interdisciplinario', 'PDF/Desafio_Interdisciplinario.pdf']]
  },
  {
    id: 'academy', etapa: 'I', nombre: 'Emprende Academy', mes: 'Abril', verbo: 'Forma',
    caso: {
      pregunta: 'Los comensales dudan al elegir la porción. ¿Qué podría probar el equipo?',
      respuesta: 'El equipo escucha a los comensales y prepara un menú con una foto de cada tamaño. Reparte las tareas de la prueba, calcula el costo de imprimir el menú y documenta los ajustes en Moodle.'
    },
    objetivo: 'Acompaña a los equipos en Moodle para que apliquen los cuatro cursos a su proyecto del Hackathon.',
    tareas: [
      'Comprueba el acceso a la plataforma.',
      'Revisa las entregas de cada curso.',
      'Da retroalimentación y verifica los ajustes.'
    ],
    evidencia: 'Actividades en PDF registradas en Moodle y revisión de cada entrega.',
    siguiente: 'Confirma la disponibilidad de los equipos seleccionados para retomar su proyecto en el Bootcamp.',
    preparacion: 'Fórmate en Design Thinking, Lean, Scrum y Finanzas. Consulta en Moodle las fechas, los formatos y los criterios de cada ejercicio.',
    equipo: 'Cada participante aplica lo aprendido, sube el PDF en la actividad correspondiente, confirma que quedó registrado y revisa los comentarios.',
    pregunta: '¿Cómo acompaño los cuatro cursos de Emprende Academy en Moodle y verifico las entregas antes del Bootcamp?',
    recursos: [['Cursos y estructura', 'documentos-2027/index.html#academy-p3'], ['Entregas en Moodle', 'documentos-2027/index.html#academy-p5']]
  },
  {
    id: 'bootcamp', etapa: 'I', nombre: 'Bootcamp', mes: 'Mayo', verbo: 'Da continuidad',
    caso: {
      pregunta: '¿Qué mostrarías en el Demo Day para saber si el menú ayudó a reducir el desperdicio?',
      respuesta: 'En la presentación final, el equipo muestra el menú, compara los gramos de comida sobrante por plato antes y después de usarlo y explica qué dijeron los comensales. Si los resultados son ambiguos, propone qué volver a medir.'
    },
    objetivo: 'Acompaña a los equipos para que validen su solución y construyan un producto mínimo viable que se pueda probar en un máximo de 30 días.',
    tareas: [
      'Recupera las observaciones del jurado.',
      'Coordina mentorías y pruebas con usuarios.',
      'Cierra con el Demo Day y el dictamen.'
    ],
    evidencia: 'Resumen ejecutivo, resultados de validación, prototipo y presentación final.',
    siguiente: 'Prepara los expedientes de los equipos ganadores para la Alineación con la DDE.',
    preparacion: 'Elige el formato corto de dos días o el extendido de cuatro días a tres semanas. Confirma mentores, criterios y recursos. La convocatoria asigna 55 % al proyecto y 45 % al equipo. La rúbrica de consulta sigue pendiente de validación.',
    equipo: 'El equipo usa un método con al menos cinco usuarios en el formato corto, o dos métodos con al menos diez usuarios en el extendido. Presenta los ajustes y el plan de mercado en el Demo Day.',
    pregunta: 'Compara los dos formatos del Bootcamp 2027, la validación con usuarios, las evidencias y el Demo Day según el manual V3.',
    recursos: [
      ['Rúbrica de consulta · Pendiente de validación', 'documentos-2027/index.html#rubrica'],
      ['Ejemplo de presentación', 'PDF/BOOTCAMP.pdf'],
      ['Vive la experiencia · Video', 'Videos/Bootcam_Tecamac.mp4']
    ]
  },
  {
    id: 'alineacion', etapa: 'II', actividad: 'Alineación y mentorías', nombre: 'Alineación DDE', mes: 'Junio', verbo: 'Diagnostica', propuesta: true,
    caso: {
      pregunta: 'El equipo ganó en su sede. ¿Qué apoyo necesita antes de probar el menú en otra cafetería?',
      respuesta: 'El equipo necesita saber si el ahorro compensa los costos. En la reunión acuerdan que una integrante revisará las cifras con una persona mentora. Fijan una fecha y anotan en la minuta que entregará una tabla de costos por plato.'
    },
    objetivo: 'Identifica con la Dirección de Desarrollo Empresarial qué apoyo necesita cada equipo ganador del Bootcamp.',
    tareas: [
      'Reúne las fichas y presentaciones.',
      'Prioriza hasta tres necesidades por equipo.',
      'Acuerda acciones, responsables y fechas.'
    ],
    evidencia: 'Minuta con al menos un acuerdo verificable y ficha de seguimiento.',
    siguiente: 'Comunica los acuerdos por escrito en cinco días hábiles y prepara la Pasarela.',
    preparacion: 'Se propone recibir la lista de ganadores 15 días hábiles antes. Coordina agenda, sede y revisión de expedientes con la DDE. La sesión conserva el dictamen del Bootcamp.',
    equipo: 'El equipo expone avances y necesidades. Junto con la DDE acuerda qué hará, quién lo hará, cuándo y con qué evidencia demostrará el cumplimiento.',
    pregunta: 'Según la propuesta de Alineación DDE, ¿cómo priorizo las necesidades de cada equipo ganador y preparo la minuta de acuerdos?',
    recursos: [['Acuerdos y compromisos', 'documentos-2027/index.html#alineacion-p7']]
  },
  {
    id: 'pasarela', etapa: 'II', actividad: 'Encuentro con aliados estratégicos', nombre: 'Pasarela de Negocios', mes: 'Julio', verbo: 'Activa', propuesta: true,
    caso: {
      pregunta: 'Otra cafetería quiere conocer el menú. ¿Cómo convertirías ese interés en un acuerdo verificable?',
      respuesta: 'El equipo propone una prueba piloto con fecha, responsables y una forma de medir el desperdicio. Registra lo que acepta la cafetería y lo confirma por escrito. Si obtiene la autorización para avanzar, prepara su salida al mercado.'
    },
    objetivo: 'Conecta a los equipos que pasaron por Alineación con empresas aliadas y convierte sus comentarios en un plan de acción.',
    tareas: [
      'Actualiza las fichas y coordina la agenda.',
      'Ensaya la presentación con cada equipo.',
      'Registra el interés y los pasos acordados.'
    ],
    evidencia: 'Cédulas de vinculación y plan de acción con responsables y fechas.',
    siguiente: 'Confirma los acuerdos por escrito la primera semana. Los proyectos liberados preparan su salida al mercado en agosto.',
    preparacion: 'Se propone que la DDE confirme aliados 20 días hábiles antes. Coordina las reuniones según las necesidades del proyecto. Registrar interés no garantiza inversión.',
    equipo: 'El equipo presenta su modelo de negocio en hasta cinco minutos, responde preguntas y acuerda con cada aliado un siguiente paso, como una mentoría o un piloto.',
    pregunta: 'Según la propuesta de Pasarela de Negocios, ¿cómo preparo a los equipos, registro las vinculaciones y doy seguimiento a los acuerdos?',
    recursos: [['Vinculaciones y compromisos', 'documentos-2027/index.html#pasarela-p10']]
  }
];

// Los hitos fuera de febrero–julio acompañan a las seis fases sin renumerarlas.
window.agendaUE = [
  {mes: 'Enero', nombre: 'Convocatoria y capacitación', pagina: 5,
    preparacion: 'Preparación interna de las unidades, previa al programa. Revisa el método y las políticas del asesor. Prepara Inspiration Days y anticipa los retos del Hackathon.'},
  ...window.rutaUE,
  {mes: 'Agosto', etapa: 'II', nombre: 'Salida al mercado', pagina: 15,
    preparacion: 'Acompaña a los proyectos liberados en la Pasarela. Definan clientes y tamaño del mercado, insumos, proceso, roles, agenda y punto de equilibrio.'},
  {mes: 'Septiembre', etapa: 'II', actividad: 'Premiación', nombre: 'Impulso TUAEMéx 2027', pagina: 16,
    preparacion: 'Presenta a los equipos ganadores del Bootcamp para la premiación. Revisa sus metas semanales, la capacitación y el registro de sus finanzas.'}
];

// Convocatoria Emprende UAEMéx 365, Promoción 2027. Las dos etapas de
// participación se distinguen de las seis fases de la planeación del asesor.
window.convocatoriaUE = {
  id: 'convocatoria',
  nombre: 'Convocatoria 2027',
  pregunta: '¿Quiénes pueden participar en Emprende UAEMéx 365 según la convocatoria 2027, cómo se registran y cómo se evalúan las dos etapas?',
  objetivo: 'De febrero a septiembre, el alumnado desarrolla soluciones para retos reales. Los proyectos ganadores de cada sede pasan a la segunda etapa con la Dirección de Desarrollo Empresarial (DDE).',
  preparacion: 'La fecha de cierre y el enlace de registro están pendientes en la convocatoria. Al registrarte, identifica tu espacio académico, elige sede o categoría y conserva el comprobante.',
  evidencia: 'Diagnóstico del reto, propuesta de solución, evidencias de validación, prototipo o producto mínimo viable (MVP), resumen ejecutivo y carpeta digital de evidencias.',
  planteles: [
    'Lic. Adolfo López Mateos',
    'Cuauhtémoc',
    'Dr. Ángel María Garibay Kintana'
  ],
  sedes: [
    'Facultad de Ciencias de la Conducta',
    'Facultad de Medicina',
    'Facultad de Contaduría y Administración',
    'Facultad de Ingeniería',
    'Facultad de Turismo y Gastronomía',
    'Facultad de Arquitectura y Diseño',
    'Facultad de Geografía',
    'Facultad de Humanidades',
    'Centro Universitario Texcoco',
    'Centro Universitario del Valle de México',
    'Centro Universitario de Temascaltepec'
  ],
  stem: {
    id: 'stem',
    nombre: 'Edición STEM',
    pregunta: 'Soy responsable de una Unidad de Emprendimiento de bachillerato. ¿Qué planteles participan en la Edición STEM 2027, qué actividades puedo preparar y quién define la evaluación?',
    objetivo: 'En la preparatoria, el alumnado aplica ciencia, tecnología, ingeniería y matemáticas para resolver un problema real. La edición integra innovación y emprendimiento con la colaboración de Academia STEAM y especialistas en robótica.',
    preparacion: 'El Departamento de Unidades de Emprendimiento de la DDE y los responsables de bachillerato definirán en conjunto los lineamientos, las actividades y los mecanismos de evaluación de esta edición.',
    evidencia: 'Como apoyo didáctico, el alumnado puede registrar sus pruebas y explicar qué cambió en su prototipo. Los entregables específicos quedan sujetos a los lineamientos de la Edición STEM.'
  }
};
