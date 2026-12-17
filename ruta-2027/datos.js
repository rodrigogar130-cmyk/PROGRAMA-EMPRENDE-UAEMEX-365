// Fuente común del mapa y de la guía local de NOVA. El id coincide con el
// ancla del manual en documentos-2027. Planeación 2027, pp. 2 y 9–14.
window.rutaUE = [
  {
    id: 'inspiration', nombre: 'Inspiration Days', mes: 'Febrero', verbo: 'Detecta',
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
    id: 'hackathon', nombre: 'Hackathon', mes: 'Marzo', verbo: 'Canaliza',
    objetivo: 'Forma equipos con habilidades complementarias para proponer y probar soluciones a problemas reales.',
    tareas: [
      'Reúne retos de aliados y admite ideas propias.',
      'Integra equipos y coordina mentorías.',
      'Organiza las presentaciones y la evaluación.'
    ],
    evidencia: 'Propuestas, rúbricas, acta de resultados y reporte para la DDE.',
    siguiente: 'Acuerda el seguimiento en Academy y envía a la DDE el expediente de los proyectos seleccionados.',
    preparacion: 'Reserva de seis a ocho semanas de preparación. Puedes empezar en enero, en paralelo con Inspiration Days. Define aliados, retos, criterios y jurado antes de convocar.',
    equipo: 'El equipo identifica a su usuario, contrasta la hipótesis, diseña un producto mínimo viable y presenta su propuesta en tres a cinco minutos.',
    pregunta: '¿Cómo preparo el Hackathon 2027 desde el banco de retos hasta la selección y canalización de equipos? Incluye plazos y evidencias.',
    recursos: [['Desafío interdisciplinario', 'PDF/Desafio_Interdisciplinario.pdf']]
  },
  {
    id: 'academy', nombre: 'Emprende Academy', mes: 'Abril', verbo: 'Forma',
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
    id: 'bootcamp', nombre: 'Bootcamp', mes: 'Mayo', verbo: 'Da continuidad',
    objetivo: 'Ayuda a los equipos seleccionados en el Hackathon a validar su propuesta y construir un producto mínimo viable.',
    tareas: [
      'Recupera las observaciones del jurado.',
      'Coordina mentorías y pruebas con usuarios.',
      'Cierra con el Demo Day y el dictamen.'
    ],
    evidencia: 'Resumen ejecutivo, resultados de validación, prototipo y presentación final.',
    siguiente: 'Prepara los expedientes de los equipos ganadores para la Alineación con la DDE.',
    preparacion: 'Elige el formato corto de dos días o el extendido de cuatro días a tres semanas. Confirma mentores, criterios y recursos. La rúbrica de consulta está pendiente de validación.',
    equipo: 'El equipo usa un método con al menos cinco usuarios en el formato corto, o dos métodos con al menos diez usuarios en el extendido. Presenta los ajustes y el plan de mercado en el Demo Day.',
    pregunta: 'Compara los dos formatos del Bootcamp 2027, la validación con usuarios, las evidencias y el Demo Day según el manual V3.',
    recursos: [
      ['Rúbrica de consulta · Pendiente de validación', 'documentos-2027/index.html#rubrica'],
      ['Ejemplo de presentación', 'PDF/BOOTCAMP.pdf'],
      ['Vive la experiencia · Video', 'Videos/Bootcam_Tecamac.mp4']
    ]
  },
  {
    id: 'alineacion', nombre: 'Alineación DDE', mes: 'Junio', verbo: 'Diagnostica', propuesta: true,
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
    id: 'pasarela', nombre: 'Pasarela de Negocios', mes: 'Julio', verbo: 'Activa', propuesta: true,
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
    preparacion: 'Revisa el método y las políticas del asesor. Organiza la difusión, el registro de asistencia y las encuestas. Prepara Inspiration Days y anticipa los retos del Hackathon.'},
  ...window.rutaUE,
  {mes: 'Agosto', nombre: 'Lanzamiento al mercado', pagina: 15,
    preparacion: 'Acompaña a los proyectos liberados en la Pasarela. Definan clientes y tamaño del mercado, insumos, proceso, roles, agenda y punto de equilibrio.'},
  {mes: 'Septiembre', nombre: 'Impulso TUAEMéx 2027', pagina: 16,
    preparacion: 'Presenta a los equipos ganadores del Bootcamp para la premiación. Revisa sus metas semanales, la capacitación y el registro de sus finanzas.'}
];
