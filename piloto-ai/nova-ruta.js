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
  const phaseName = phase => phase.nombre + (phase.propuesta ? ' · Propuesta' : '');
  let autoDraft = '';

  // Las preguntas de panorama general consultan los mismos meses que el mapa.
  // Las preguntas de operación o de otro periodo continúan al agente.
  const library = 'https://rodrigogar130-cmyk.github.io/PROGRAMA-EMPRENDE-UAEMEX-365/documentos-2027/index.html#';
  function source(id, title, anchor, page) {
    return {id, title, page: 'Página ' + page, url: library + anchor + '-p' + page};
  }

  function consulta(question, detail) {
    const text = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const general = /\b(ruta|calendario|programacion|fases|metodologia|mes a mes)\b/.test(text);
    const program = /\b(2027|emprende|unidades de emprendimiento|365)\b/.test(text);
    if (!general || !program) return;
    const otherPeriod = /\b20(?!27)\d\d/.test(text);
    const otherTopic = /\b(fomento|incubacion|concurso|scrum|lean|finanzas|design thinking|moodle|registro|convocatoria|fecha exacta|horario|costos?|presupuesto|formato|rubrica|guion|checklist|compara|diferencias?|requisitos?|personaliza|plantilla|ejemplo|adapta|disena|evalua)\b/.test(text);
    if (otherPeriod || otherTopic) return;
    const specific = /\b(hackathon|inspiration|academy|bootcamp|alineacion|pasarela|demo day|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre)\b/.test(text);
    if (specific && !/mes a mes|enero a septiembre/.test(text)) return;

    const sources = [
      source(1, 'Planeación 2027 · Seis fases', 'planeacion', 2),
      source(2, 'Convocatoria y capacitación', 'planeacion', 5),
      source(3, 'Bootcamp · Demo Day', 'bootcamp', 3),
      source(4, 'Lanzamiento al mercado', 'planeacion', 15),
      source(5, 'Impulso TUAEMéx', 'planeacion', 16)
    ];
    const lines = [
      '### Guía del mapa · Emprende UAEMéx 365',
      'Las Unidades de Emprendimiento acompañan a los equipos en cinco pasos. Detectan el interés, diagnostican perfiles, integran equipos, activan proyectos y dan seguimiento con evidencias.',
      'En 2027 hay **seis fases de febrero a julio** [1]. La convocatoria se prepara en enero. Agosto y septiembre son meses de seguimiento.',
      '| Mes | Actividad | Trabajo de la unidad |',
      '| --- | --- | --- |'
    ];
    window.agendaUE.forEach((event, i) => {
      const reference = event.id ? 1 : {5:2, 15:4, 16:5}[event.pagina];
      const activity = event.id ? i + '. ' + phaseName(event) + ' · ' + event.verbo : event.nombre;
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

  function ficha(question) {
    const phase = phases.find(item => item.pregunta === question);
    if (!phase) return;
    const lines = [
      '### ' + phase.mes + ' · ' + phaseName(phase),
      phase.preparacion, ...phase.tareas.map(task => '- ' + task),
      phase.equipo, '**Evidencias**. ' + phase.evidencia, phase.siguiente
    ];
    return {answer: lines.join('\n'), sources: [source(1, 'Manual de ' + phase.nombre, phase.id, 2)]};
  }
  window.NovaRuta = {consulta, ficha};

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
    byId('route-title').textContent = phase.mes + ' · ' + phaseName(phase);
    byId('route-objective').textContent = phase.objetivo;
    byId('route-preparation').open = false;
    byId('route-timing').textContent = phase.preparacion;
    byId('route-evidence').textContent = phase.evidencia;
    mapLink(byId('route-map'), phase);
    mapLink(byId('route-current'), phase);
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
    const phase = phases.find(item => item.id === event.data.id);
    if (phase) showPhase(phase);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented) {
      window.parent.postMessage({type: 'nova:cerrar'}, location.origin);
    }
  });
  window.parent.postMessage({type: 'nova:lista'}, location.origin);
})();
