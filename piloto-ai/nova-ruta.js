import { orientarDDE } from './criterio-dde.js?v=1';

// Comparte con el mapa los meses, los objetivos y las preguntas de la planeación.
(() => {
  const phases = window.rutaUE;
  if (!phases?.length) return;

  const embedded = document.body.classList.contains('embedded') && window.parent !== window;
  const byId = id => document.getElementById(id);
  const input = byId('question');
  const guide = byId('route-guide');
  const context = byId('route-context');
  const conflict = byId('route-conflict');
  const add = byId('route-add');
  const question = byId('route-question');
  const phaseName = phase => phase.nombre + (phase.propuesta ? ' · Manual pendiente de validación' : '');
  let autoDraft = '';

  // Las preguntas de panorama general consultan los mismos meses que el mapa.
  // Las preguntas de operación o de otro periodo continúan al agente.
  const library = 'https://rodrigogar130-cmyk.github.io/PROGRAMA-EMPRENDE-UAEMEX-365/documentos-2027/index.html#';
  function source(id, title, anchor, page) {
    return {id, title, page: 'Página ' + page, url: library + anchor + '-p' + page};
  }

  const convocatoria = window.convocatoriaUE;
  const criterio = {
    id: 'criterio', nombre: '¿Qué sostiene tu proyecto?',
    objetivo: 'Identifica qué hace el equipo, cómo obtiene ingresos y qué necesita para darle continuidad al proyecto.',
    pregunta: '¿Cómo distingo comercialización, autoempleo y emprendimiento para orientar a mi equipo?'
  };
  const views = [...phases, criterio];
  if (convocatoria) views.push(convocatoria, convocatoria.stem);
  const basesSource = id => source(id, 'Convocatoria Emprende UAEMéx 365 · Promoción 2027', 'convocatoria', 1);
  const academy = phases.find(phase => phase.id === 'academy');
  const academySource = id => source(id, 'Planeación 2027 · Formación del asesor en abril', 'planeacion', 11);
  const stages = [
    'El programa va de **febrero a septiembre de 2027**, en dos etapas de cuatro meses cada una.',
    '- **Etapa I · Febrero a mayo**. Después de Inspiration Days y el Hackathon, los responsables de las unidades se capacitan en Moodle durante Emprende Academy 365 [3]. Con esa formación acompañan a los equipos estudiantiles rumbo al Bootcamp.',
    '- **Etapa II · Junio a septiembre**. Solo pasan los proyectos seleccionados. La Dirección de Desarrollo Empresarial (DDE) coordina Alineación y mentorías en junio, el Encuentro con aliados estratégicos en julio, la salida al mercado en agosto y la premiación en Impulso TUAEMéx en septiembre.'
  ];
  const registration = [
    '**Registro** · ' + convocatoria?.preparacion,
    'Confirma el enlace y el plazo con la DDE antes de difundirlos. No se aceptan registros incompletos ni extemporáneos.'
  ];

  // Las bases de bachillerato tienen su propia respuesta. No heredan los pesos
  // ni los entregables de la rúbrica general, tampoco en una pregunta de seguimiento.
  function stemAnswer(detail, asksRegistration, asksDates) {
    const lines = [
      '### Edición STEM · Bachillerato',
      'La convocatoria 2027 [1] incluye tres planteles de nivel medio superior con responsables de Unidades de Emprendimiento (UE).',
      ...convocatoria.planteles.map(name => '- ' + name),
      convocatoria.stem.objetivo,
      '**Como responsable de UE de bachillerato**, acuerda con el Departamento de Unidades de Emprendimiento de la Dirección de Desarrollo Empresarial (DDE) los lineamientos, actividades y mecanismos de evaluación. La convocatoria no fija ponderaciones propias de STEM.',
      convocatoria.stem.evidencia
    ];
    if (asksDates || detail) lines.push('El periodo general va de febrero a septiembre de 2027. La convocatoria no detalla un calendario exclusivo para STEM.');
    if (asksRegistration || detail) lines.push(...registration);
    if (detail) lines.push('Antes de convocar, confirma quién guiará las prácticas de robótica, qué recursos tendrán y qué evidencias deberán presentar los estudiantes.');
    return {answer: lines.join('\n'), sources: [basesSource(1)]};
  }

  function consultaBases(question, text, detail, previous) {
    if (!convocatoria) return;
    const exact = question === convocatoria.pregunta;
    const stemPrompt = question === convocatoria.stem.pregunta;
    const hasCall = /\b(convocatoria|bases del programa|promocion 2027)\b/.test(text);
    const scope = hasCall || /\b2027\b/.test(text) || /\b((?:el|del|al) programa|emprende (?:uaemex|365|2027)|unidades de emprendimiento)\b/.test(text);
    const school = /\b(stem|academia steam|prepas?|preparatorias?|bachillerato|medi[oa] superior|planteles)\b/.test(text);
    const aliases = /\b(encuentro con aliados|alineacion y mentorias)\b/.test(text);
    const phaseSpecific = /\b(hackathon|inspiration|academy|bootcamp|demo day|pasarela|alineacion)\b/.test(text);
    const registrationQuery = /\b(registr(?:o|ar|arme|an|arse|arnos)|inscri\w+|fecha de cierre|cierra|cierre del registro|formulario oficial)\b/.test(text);
    const evaluation = /\b(evaluacion|evaluan?|califican?|rubrica|ponderaciones?|puntajes?|madurez|porcentajes?|55|45)\b/.test(text);
    const locations = /\b(sedes?|espacios academicos|facultades|centros universitarios)\b/.test(text);
    const dates = aliases || /\b(etapas?|duracion|dura|inicia|empieza|termina|periodo|enero|meses|fechas)\b/.test(text);
    const teams = /\b(participa(?:r|ntes|cion)?|integrantes|individual|posgrado|nivel superior|requisitos|personas por equipo)\b/.test(text);
    const work = /\b(entregables|evidencias|mvp|producto minimo viable|debe entregar|deben entregar)\b/.test(text);
    const benefits = /\b(beneficios|apoyos|constancias?|incubacion|financiamiento)\b/.test(text);
    const challenges = /\b(banco de retos|cambio de reto|cambiar de reto|cambiar el reto)\b/.test(text);
    const related = registrationQuery || evaluation || locations || dates || teams || work || benefits || challenges;
    const followUp = previous.startsWith('### Edición STEM') && !/\b(general|licenciatura|posgrado|nivel superior|convocatoria 2027)\b/.test(text);

    // Conserva las consultas especializadas para el agente. Una mención aislada
    // del año, del centro educativo o de una actividad no es una consulta de bases.
    if (!exact && !stemPrompt) {
      if (/\b(moodle|scrum|lean|design thinking|fomento|finanzas|becas?|titulacion|admision|inscripcion escolar|examen|cursos?|taller|programar|lenguajes?|carreras?|liderazgo|codigo|sat|marca registrada|ejemplos?|plantilla|formato|crea|genera|redacta|disena|personaliza|elabora|calcula|adapta|checklist|presupuesto|horario|guion|descargar|correo)\b/.test(text)) return;
      if (phaseSpecific && !school && !aliases && !hasCall) return;
      if (!school && !aliases && !hasCall && /\b(mes a mes|enero a septiembre|seis fases|ruta de trabajo|metodologia|calendario)\b/.test(text)) return;
    }

    if (stemPrompt || school || (followUp && related && !exact && !aliases)) {
      return stemAnswer(detail, registrationQuery, dates || text.includes('calendario'));
    }

    const briefQuery = /\b(sedes|espacios academicos|como me registro|como me inscribo|enlace de registro|fecha de cierre|criterios de evaluacion|niveles de madurez|cuantos integrantes|personas por equipo|etapas|quien(?:es)? (?:pueden? )?participar)\b(?: (?:participan|participantes|hay|son|tiene|en 2027|en el equipo|por equipo|2027))?[?.! ]*$/.test(text);
    const directQuery = /\b(fecha de cierre del registro|facultad no es sede|como se evalua|cuales son los entregables|cuando cierra el registro|que documentos debo entregar|como se califica)\b[?.! ]*$/.test(text);
    const directRegistration = /\b(?:(?:como|donde|cuando) (?:me (?:registro|inscribo|puedo (?:registrar|inscribir))|(?:puedo |debo )?(?:registrarme|inscribirme))|cuando (?:se )?cierran? (?:la inscripcion|las inscripciones|el registro)|(?:enlace|link) (?:de|para el) (?:registro|inscripcion))\b[?.! ]*$/.test(text);
    if (!exact && !hasCall && !aliases && !briefQuery && !directQuery && !directRegistration && !(related && (scope || previous.startsWith('### Convocatoria 2027')))) return;

    const overview = exact || detail || !related;
    const sources = [basesSource(1)];
    const lines = ['### Convocatoria 2027 · Emprende UAEMéx 365 [1]'];
    if (overview || teams) {
      lines.push(
        '**Participación** · El alumnado de nivel superior y posgrado puede participar de forma individual o en equipos interdisciplinarios de hasta cinco integrantes, validados por la persona responsable de la UE.',
        'El alumnado de bachillerato tiene la Edición STEM con lineamientos propios en tres planteles. Los proyectos ganadores del Concurso Emprendedor UAEMéx ingresan directamente por conducto del Departamento de Unidades de Emprendimiento.'
      );
    }
    if (overview || dates) {
      sources.push(source(2, 'Preparación de responsables UE', 'planeacion', 5), academySource(3));
      lines.push(...stages, 'Enero se dedica solo a la preparación de las UE [2]. En los manuales, las actividades de junio y julio se llaman **Alineación DDE** y **Pasarela de Negocios**, respectivamente.');
    }
    if (overview || registrationQuery) lines.push(...registration);
    if (overview || evaluation) {
      lines.push(
        '**Evaluación general** · El **55 %** corresponde al proyecto y el **45 %** al equipo. La DDE y las UE de bachillerato definen por separado los criterios de STEM.',
        'La rúbrica valora el problema, la validación con usuarios, la propuesta de valor, el prototipo, el modelo de negocio y la presentación. En el equipo considera la organización, el compromiso, el liderazgo, la comunicación, la colaboración y la ejecución.',
        'El nivel de madurez es bajo con menos de 2.5 puntos, medio desde 2.5 y por debajo de 3.8, y alto a partir de 3.8. La selección al cierre del Bootcamp considera también las evidencias y la capacidad de ejecución.'
      );
    }
    if (work || detail) lines.push('**Entregables** · ' + convocatoria.evidencia + ' El MVP debe poder probarse en un máximo de 30 días. Los ganadores documentan también su fortalecimiento, vinculación y salida al mercado.');
    if (locations || detail) lines.push(
      '### Once espacios académicos participantes',
      ...convocatoria.sedes.map(name => '- ' + name),
      'Si tu espacio no aparece, consulta una sede cercana o al Departamento de Unidades de Emprendimiento. La atención depende de la disponibilidad institucional. Para bachillerato consulta los tres planteles de la Edición STEM.'
    );
    if (detail || challenges) lines.push('Los equipos trabajan sobre retos reales del Banco Institucional de Retos Vigentes 2027. Para cambiar de reto deben justificarlo y solicitar autorización a la coordinación del programa.');
    if (detail || benefits) lines.push('La constancia requiere registro y cumplimiento satisfactorio de las actividades y entregables. La participación no garantiza financiamiento, incubación, aceleración ni acuerdos comerciales.');
    return {answer: lines.join('\n'), sources};
  }

  function academyAnswer(detail) {
    const manual = (id, page) => source(id, 'Manual operativo de Emprende Academy', 'academy', page);
    const sources = [academySource(1), manual(2, 2), manual(3, 5), manual(4, 6)];
    const lines = [
      '### Emprende Academy · Abril',
      'En abril, las **personas responsables de las Unidades de Emprendimiento (UE)** se capacitan en Moodle [1]. Los cuatro cursos son Design Thinking, Lean, Scrum y Finanzas [2].',
      '**Como responsable de UE**, realiza tus actividades, guarda cada entrega en PDF y súbela al espacio indicado del curso [3]. Verifica que Moodle confirme el envío. El personal de capacitación revisa las actividades [4].',
      '**El alumnado** continúa con su proyecto y recibe tu acompañamiento para preparar el Bootcamp. Los cursos y las entregas de Moodle corresponden a los responsables de UE [1].'
    ];
    if (detail) {
      sources.push(manual(5, 4), manual(6, 7));
      lines.push(
        '### Seguimiento de tu capacitación',
        '- Usa el enlace y las credenciales que te proporcionó la coordinación. Si no puedes ingresar, comunícate con el personal que administra la plataforma [5].',
        '- Consulta el formato de cada actividad en Moodle, completa los apartados y verifica que elegiste el módulo correcto [3].',
        '- Revisa los criterios y la ponderación de cada actividad [4]. Consulta tus resultados y la retroalimentación en la plataforma [6].',
        academy.siguiente
      );
    }
    return {answer: lines.join('\n'), sources};
  }

  function asksAboutAcademy(text, previous) {
    const mentionsAcademy = /\b(academy|moodle)\b/.test(text);
    const followUp = previous.startsWith('### Emprende Academy');
    if (!mentionsAcademy && !followUp) return false;
    // Las consultas técnicas, solicitudes de documentos y otros temas pasan al agente.
    if (/\b(scrum|lean|design thinking|finanzas|reportes?|informes?|plantillas?|guion|checklist|ejemplos?|excel|word|genera|crea|redacta|elabora|disena|problemas?|error|contrasena|evaluacion general|stem|calendario|mes a mes)\b/.test(text)) return false;
    if (!mentionsAcademy && /\b(hackathon|bootcamp|pasarela|alineacion|inspiration|programa|convocatoria|etapas?)\b/.test(text)) return false;
    const training = /\b(capacit\w*|formacion|se forman?|cursan?|cursar|cursos?|toman?|tomar|dirigid[ao]s?|para quien(?:es)?)\b/.test(text);
    const delivery = /\b(entreg\w*|sub(?:e|en|o|ir)|cargan?|envian?|actividades|tareas?|pdf|evidencias?)\b/.test(text);
    const role = /\b(quien(?:es)?|alumn\w*|estudiantes?|asesor(?:es|as|a)?|responsables?|docentes?)\b/.test(text);
    const overview = /\b(que es|como funciona|que (?:debo )?hacer|que hago|que hacen?|en que consiste)\b/.test(text);
    const audience = /\b(es para|usan?|usar|entran?|entrar|ingresan?|ingresar|participan?|inscrib\w*|que papel|que rol)\b/.test(text);
    if (role && (training || delivery || audience || overview)) return true;
    if (/\b(primera?|segund[oa]|tercera?|cuart[oa]|actividad \d+|modulo \d+)\b/.test(text)) return false;
    if (mentionsAcademy && (overview || /^(?:¿?emprende )?academy(?: 365)?[?.! ]*$/.test(text))) return true;
    if (training && /\b(que|cuales|cuantos|debo)\b/.test(text)) return true;
    if (delivery && /\b(que|como|donde|debo|quien(?:es)?)\b/.test(text)) return true;
    return followUp && /^(?:¿?y )?¿?(?:(?:los|las|el) )?(?:alumnos|estudiantes|responsables|asesores|alumnado|entregas|actividades)(?: tambien)?[?.! ]*$/.test(text);
  }

  function normalize(question) {
    return question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\bmoddle\b/g, 'moodle');
  }

  function consulta(question, detail, previous = '') {
    const text = normalize(question);
    if (/\b20(?!27)\d\d/.test(text)) return;
    if (question === academy?.pregunta) return academyAnswer(detail);
    if (phases.some(item => item.pregunta === question)) return;
    const orientacion = orientarDDE(question, detail, previous);
    if (orientacion) return orientacion;
    if (asksAboutAcademy(text, previous)) return academyAnswer(detail);
    const bases = consultaBases(question, text, detail, previous);
    if (bases) return bases;
    const general = /\b(ruta|calendario|programacion|fases|metodologia|cinco pasos|5 pasos|mes a mes)\b/.test(text);
    const program = /\b(2027|emprende|unidades de emprendimiento|365)\b/.test(text);
    if (!general || !program || /\b(stem|prepas?|preparatorias?|bachillerato)\b/.test(text)) return;
    const otherTopic = /\b(un evento|lenguajes?|fomento|incubacion|concurso|scrum|lean|finanzas|design thinking|moodle|registro|convocatoria|fecha exacta|horario|costos?|presupuesto|formato|rubrica|guion|checklist|compara|diferencias?|requisitos?|personaliza|plantilla|ejemplo|adapta|disena|evalua)\b/.test(text);
    if (otherTopic) return;
    const specific = /\b(hackathon|inspiration|academy|bootcamp|alineacion|pasarela|demo day|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre)\b/.test(text);
    if (specific && !/mes a mes|enero a septiembre/.test(text)) return;

    if (/\b(metodologia|cinco pasos|5 pasos)\b/.test(text) && !/\b(calendario|mes a mes|programacion|fases|ruta)\b/.test(text)) {
      const lines = [
        '### Cómo acompañar a un equipo en cinco pasos',
        'La metodología de Emprende UAEMéx 365 orienta tu trabajo como responsable de unidad [1]. Antes de presentar los servicios, distingue con el equipo qué vende, de qué depende su ingreso y qué estructura le permitirá sostener el proyecto.',
        '- **1. Detecta el interés.** Pregunta al grupo qué problema quiere investigar y quién desea continuar.',
        '- **2. Diagnostica los perfiles.** Observa quién escucha, quién propone soluciones y quién sabe medir resultados.',
        '- **3. Integra el equipo.** Combina habilidades y acuerda con cada integrante sus tareas y responsabilidades.',
        '- **4. Activa el proyecto.** Definan a quién afecta el problema y qué hipótesis van a comprobar. Preparen una prueba con usuarios.',
        '- **5. Da seguimiento.** Revisen las evidencias y lo aprendido. Acuerden la siguiente acción, quién la hará y en qué fecha.',
        'Pueden repetir los pasos según lo que aprendan. En el mapa encontrarás las seis fases de febrero a julio [2] con tareas y evidencias para cada una.'
      ];
      if (detail) {
        lines.push('### Tareas y evidencias por fase');
        for (const phase of phases) lines.push('- **' + phase.nombre + '**. ' + phase.objetivo + ' **Evidencia**. ' + phase.evidencia);
      }
      return {answer: lines.join('\n'), sources: [
        {id: 1, title: 'Metodología 365', page: 'Cinco pasos', url: new URL('../index.html#metodologia', library).href},
        source(2, 'Planeación 2027 · Seis fases', 'planeacion', 2)
      ]};
    }

    const sources = [
      source(1, 'Planeación 2027 · Seis fases', 'planeacion', 2),
      source(2, 'Convocatoria y capacitación', 'planeacion', 5),
      source(3, 'Bootcamp · Demo Day', 'bootcamp', 3),
      source(4, 'Lanzamiento al mercado', 'planeacion', 15),
      source(5, 'Impulso TUAEMéx', 'planeacion', 16),
      basesSource(6),
      academySource(7)
    ];
    const lines = [
      '### Guía del mapa · Emprende UAEMéx 365',
      'Las Unidades de Emprendimiento acompañan a los equipos en cinco pasos. Detectan el interés, diagnostican perfiles, integran equipos, activan proyectos y dan seguimiento con evidencias.',
      'La convocatoria [6] organiza el programa en dos etapas de cuatro meses. De febrero a mayo se construyen y validan los proyectos. De junio a septiembre la DDE acompaña a los seleccionados en su fortalecimiento, vinculación y salida al mercado.',
      'Enero es solo para la preparación de las UE [2]. La guía operativa describe **seis fases de febrero a julio** [1]. Agosto y septiembre completan la segunda etapa.',
      '| Mes | Actividad | Trabajo de la unidad |',
      '| --- | --- | --- |'
    ];
    window.agendaUE.forEach((event, i) => {
      const reference = event.id === 'academy' ? 7 : event.id ? 1 : {5:2, 15:4, 16:5}[event.pagina];
      const alias = event.actividad && event.actividad !== event.nombre ? ' (' + event.actividad + ')' : '';
      const activity = event.id ? i + '. ' + phaseName(event) + alias + ' · ' + event.verbo : event.nombre;
      const summary = event.objetivo || event.preparacion;
      lines.push('| ' + event.mes + ' | ' + activity + ' [' + reference + '] | ' + summary + ' |');
    });
    lines.push('**Demo Day** es la presentación final del Bootcamp en mayo [3]. Los equipos ganadores pasan a Alineación. Solo los proyectos liberados en la Pasarela preparan su salida al mercado en agosto [4].');
    if (detail || /evidencias|entregables/.test(text)) {
      lines.push('### Evidencias por fase');
      for (const phase of phases) lines.push('- **' + phase.nombre + '**. ' + phase.evidencia);
    }
    lines.push('Los manuales de Alineación y Pasarela están pendientes de validación. Confirma fechas y sedes con la Dirección de Desarrollo Empresarial.');
    return {answer: lines.join('\n'), sources};
  }

  // Solo al fallar la consulta, ofrece la ficha de una fase inequívoca.
  // No asignes las reglas generales de la ruta a bachillerato ni a otros años.
  const phaseNames = {
    inspiration: /\b(inspiration|dias? de inspiracion)\b/,
    hackathon: /\b(hackath?on|desafio interdisciplinario)\b/,
    academy: /\b(academy|moodle)\b/,
    bootcamp: /\b(boot ?camp|demo day)\b/,
    alineacion: /\balineacion\b/,
    pasarela: /\b(pasarela|encuentro con aliados)\b/
  };
  function ficha(question) {
    const text = normalize(question);
    if (/\b(20(?!27)\d\d|stem|prepas?|preparatorias?|bachillerato|medi[oa] superior)\b/.test(text)) return;
    const matches = phases.filter(item => phaseNames[item.id]?.test(text));
    const phase = phases.find(item => item.pregunta === question) || (matches.length === 1 && matches[0]);
    if (!phase) return;
    const lines = [
      '### ' + phase.mes + ' · ' + phaseName(phase),
      phase.preparacion, ...phase.tareas.map(task => '- ' + task),
      phase.equipo, '**Evidencias**. ' + phase.evidencia, phase.siguiente
    ];
    const manual = source(1, 'Manual de ' + phase.nombre, phase.id, 2);
    // En el mapa, el visor abre la cita en la página indicada. Fuera del
    // mapa, el chat independiente ofrece directamente el PDF.
    if (!embedded && window.archivosUE?.[phase.id]) {
      manual.url = new URL('../' + window.archivosUE[phase.id] + '#page=2', library).href;
    }
    return {answer: lines.join('\n'), sources: [manual]};
  }
  window.NovaRuta = {consulta, ficha, continuar};

  function metodo(link) {
    link.href = '../index.html#metodologia';
    link.target = '_blank';
    link.rel = 'noopener';
    if (!embedded) return;
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.parent.postMessage({type: 'nova:metodologia'}, location.origin);
    };
  }

  function continuar(node, guia, enviar) {
    const nav = document.createElement('nav');
    nav.className = 'nova-paso';
    nav.setAttribute('aria-label', 'Continuar con Emprende UAEMéx 365');
    const etapa = phases.find(fase => fase.id === guia.etapa);
    for (const texto of guia.opciones || []) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'secondary';
      boton.textContent = texto;
      boton.onclick = () => enviar(texto);
      nav.append(boton);
    }
    const siguiente = document.createElement('a');
    if (etapa) {
      mapLink(siguiente, etapa);
      siguiente.textContent = 'Ver ' + etapa.nombre + ' en el mapa →';
    } else {
      metodo(siguiente);
      siguiente.textContent = 'Ver la metodología de Emprende UAEMéx 365 →';
    }
    nav.append(siguiente);
    for (const cita of node.querySelectorAll('.sources a[href$="#metodologia"]')) metodo(cita);
    const contenido = node.querySelector('.answer-content');
    contenido.after(nav);
  }

  function mapLink(link, phase) {
    link.href = '../index.html#actividades/' + phase.id;
    link.target = '_blank';
    link.rel = 'noopener';
    if (!embedded) return;
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.parent.postMessage({type: 'nova:mapa', id: phase.id}, location.origin);
    };
  }

  mapLink(byId('route-map'), phases[0]);
  if (convocatoria) {
    mapLink(byId('route-convocatoria'), convocatoria);
    mapLink(byId('route-stem'), convocatoria.stem);
    byId('route-bases').hidden = false;
  }
  for (const phase of phases) {
    const row = document.createElement('li');
    const link = document.createElement('a');
    const month = document.createElement('span');
    const activity = document.createElement('div');
    const name = document.createElement('strong');
    const goal = document.createElement('small');
    month.textContent = phase.mes;
    name.textContent = phaseName(phase);
    goal.textContent = phase.objetivo;
    activity.append(name, goal);
    link.append(month, activity);
    mapLink(link, phase);
    row.append(link);
    byId('route-steps').append(row);
  }
  guide.hidden = false;

  function closeGuide() {
    context.hidden = true;
    guide.open = false;
    autoDraft = '';
  }

  byId('form').addEventListener('submit', closeGuide);
  byId('reset').addEventListener('click', () => {
    closeGuide();
    mapLink(byId('route-map'), phases[0]);
  });
  if (!embedded) return;

  function checkLimit() {
    add.disabled = input.value.length + question.textContent.length + 1 > input.maxLength;
  }

  // Una sugerencia aún sin editar puede cambiar al elegir otra fase.
  // Si hay un borrador propio, deja que la persona decida si añadir la pregunta.
  function showPhase(phase) {
    guide.open = false;
    byId('suggest').classList.add('hidden');
    byId('route-title').textContent = phase.mes ? phase.mes + ' · ' + phaseName(phase) : phase.nombre;
    byId('route-objective').textContent = phase.objetivo;
    byId('route-preparation').open = false;
    byId('route-timing').textContent = phase.preparacion || '';
    byId('route-evidence').textContent = phase.evidencia || '';
    const conceptos = phase.id === 'criterio';
    byId('route-preparation').hidden = conceptos;
    mapLink(byId('route-map'), conceptos ? phases[0] : phase);
    byId('route-current').textContent = conceptos ? 'Ver metodología 365' : 'Ver en el mapa';
    if (conceptos) metodo(byId('route-current'));
    else mapLink(byId('route-current'), phase);
    context.hidden = false;
    if (!input.value.trim() || input.value === autoDraft) {
      autoDraft = phase.pregunta;
      input.value = autoDraft;
    }
    question.textContent = phase.pregunta;
    conflict.hidden = input.value === phase.pregunta;
    checkLimit();
    input.focus({preventScroll: true});
    // Muestra el aviso y el formulario sin desplazar el mapa en la página principal.
    const bottom = byId('reviewNotice').getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo(0, bottom + byId('form').offsetHeight + 16 - window.innerHeight);
  }

  input.addEventListener('input', () => {
    autoDraft = '';
    if (!conflict.hidden) checkLimit();
  });
  add.onclick = () => {
    const next = [input.value, question.textContent].filter(Boolean).join('\n');
    if (next.length > input.maxLength) return;
    input.value = next;
    conflict.hidden = true;
    input.focus();
  };

  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== window.parent || event.data?.type !== 'nova:fase') return;
    const phase = views.find(item => item.id === event.data.id);
    if (phase) showPhase(phase);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented) {
      window.parent.postMessage({type: 'nova:cerrar'}, location.origin);
    }
  });
  window.parent.postMessage({type: 'nova:lista'}, location.origin);
})();
