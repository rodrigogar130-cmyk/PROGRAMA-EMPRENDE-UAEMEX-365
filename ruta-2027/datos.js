// Las claves coinciden con las citas de NOVA y los identificadores de la biblioteca.
window.archivosUE = Object.freeze({
  inspiration: 'documentos-2027/ManualOperativoEmprende365_Ins_V3.pdf',
  hackathon: 'documentos-2027/ManualOperativoEmprende365_Hack_V3.pdf',
  academy: 'documentos-2027/ManualOperativoEmAcademy.pdf',
  bootcamp: 'documentos-2027/ManualOperativoEmprende365_BC_V3.pdf',
  alineacion: 'documentos-2027/ManualOperativoAlineacion.pdf',
  pasarela: 'documentos-2027/ManualOperativoPasarela.pdf',
  moderador: 'documentos-2027/Anexo_Guion_Moderador_InspirationDays_2027.pdf',
  planeacion: 'documentos-2027/Planeacion_Emprende365_2027.pdf',
  rubrica: 'documentos-2027/Rubrica_Bootcamp_Consulta.pdf',
  convocatoria: 'documentos-2027/Convocatoria_Emprende365_2027.pdf'
});

// Fuente común del mapa y de la guía local de NOVA. El id coincide con el
// ancla del manual en documentos-2027. Planeación 2027, pp. 2 y 9–14.
window.rutaUE = [
  {
    id: 'inspiration', etapa: 'I', nombre: 'Inspiration Days', mes: 'Febrero', verbo: 'Detecta',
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
      ['Guion del moderador', window.archivosUE.moderador],
      ['Presentación de Inspiration Days', 'PDF/Inspitation_Day.pdf']
    ]
  },
  {
    id: 'hackathon', etapa: 'I', nombre: 'Hackathon', mes: 'Marzo', verbo: 'Canaliza',
    objetivo: 'Forma equipos con habilidades complementarias para proponer y probar soluciones a problemas reales.',
    tareas: [
      'Revisa los retos presentados o asignados.',
      'Valida equipos de hasta cinco y coordina mentorías.',
      'Organiza las presentaciones y la evaluación.'
    ],
    evidencia: 'Propuestas, rúbricas, acta de resultados y reporte para la DDE.',
    siguiente: 'Envía a la DDE el expediente de los proyectos seleccionados. Acuerda con los equipos cómo darás seguimiento a sus avances.',
    preparacion: 'Reserva de seis a ocho semanas de preparación. Puedes empezar en enero, en paralelo con Inspiration Days. Consulta el Banco Institucional de Retos Vigentes 2027. Si el equipo quiere cambiar de reto, debe justificarlo y obtener autorización de la coordinación.',
    equipo: 'El equipo identifica a su usuario, contrasta la hipótesis, diseña un producto mínimo viable y presenta su propuesta en tres a cinco minutos.',
    pregunta: '¿Cómo preparo el Hackathon 2027 desde el banco de retos hasta la selección y canalización de equipos? Incluye plazos y evidencias.',
    recursos: [['Desafío interdisciplinario', 'PDF/Desafio_Interdisciplinario.pdf']]
  },
  {
    id: 'academy', etapa: 'I', nombre: 'Emprende Academy', mes: 'Abril', verbo: 'Capacítate',
    objetivo: 'En abril, los responsables de las Unidades de Emprendimiento se capacitan en Moodle para asesorar a los equipos.',
    versionTareas: 'formacion',
    tareas: [
      'Ingresa a Moodle con tu cuenta de responsable.',
      'Cursa Design Thinking, Lean, Scrum y Finanzas.',
      'Envía tus actividades en PDF y confirma cada entrega.'
    ],
    evidencia: 'Tus archivos PDF y el registro de cada entrega en Moodle.',
    siguiente: 'Aplica lo aprendido al asesorar a los equipos que se preparan para el Bootcamp.',
    preparacion: 'Como responsable de tu unidad, completa los cuatro cursos en Moodle. Usa el enlace que te proporcionó la coordinación y revisa las fechas y los criterios de entrega.',
    equipo: 'El alumnado continúa con los proyectos del Hackathon. Tu labor es orientar a los equipos para que prueben sus propuestas y documenten sus avances.',
    pregunta: 'Soy responsable de una Unidad de Emprendimiento. ¿Qué cursos debo completar en Moodle en Emprende Academy y cómo entrego mis actividades?',
    recursos: [
      ['Funciones del asesor en abril', window.archivosUE.planeacion + '#page=11'],
      ['Contenido de los cursos', window.archivosUE.academy + '#page=3'],
      ['Guía de acceso a Moodle', window.archivosUE.academy + '#page=4'],
      ['Entregas en Moodle', window.archivosUE.academy + '#page=5']
    ]
  },
  {
    id: 'bootcamp', etapa: 'I', nombre: 'Bootcamp', mes: 'Mayo', verbo: 'Da continuidad',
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
      ['Rúbrica de consulta · Pendiente de validación', window.archivosUE.rubrica],
      ['Ejemplo de presentación', 'PDF/BOOTCAMP.pdf'],
      ['Vive la experiencia · Video', 'Videos/Bootcam_Tecamac.mp4']
    ]
  },
  {
    id: 'alineacion', etapa: 'II', actividad: 'Alineación y mentorías', nombre: 'Alineación DDE', mes: 'Junio', verbo: 'Diagnostica', propuesta: true,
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
    recursos: [['Acuerdos y compromisos', window.archivosUE.alineacion + '#page=7']]
  },
  {
    id: 'pasarela', etapa: 'II', actividad: 'Encuentro con aliados estratégicos', nombre: 'Pasarela de Negocios', mes: 'Julio', verbo: 'Activa', propuesta: true,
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
    recursos: [['Vinculaciones y compromisos', window.archivosUE.pasarela + '#page=10']]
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
    evidencia: 'Confirma con la DDE las fechas y los entregables de la Edición STEM antes de comunicarlos al alumnado.'
  }
};
