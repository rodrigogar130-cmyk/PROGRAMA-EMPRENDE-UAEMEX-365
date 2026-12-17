(() => {
  const fases = window.rutaUE;
  const porId = id => document.getElementById(id);
  const texto = (id, value) => { porId(id).textContent = value; };
  const paisaje = porId('ue-paisaje');
  const reducida = matchMedia('(prefers-reduced-motion: reduce)');
  const nombreClave = 'ue-2027-tareas-v1';
  let indice = 0;
  let marcas = new Set();
  try {
    marcas = new Set(JSON.parse(localStorage.getItem(nombreClave) || '[]'));
  } catch { /* La lista también funciona en memoria si el almacenamiento está bloqueado. */ }

  function enlaceExterno(nombre, url) {
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.textContent = nombre;
    return enlace;
  }

  function mostrarTareas(fase) {
    const lista = porId('ue-tareas');
    const contar = () => texto('ue-total', lista.querySelectorAll(':checked').length + ' de ' + fase.tareas.length);
    lista.replaceChildren();
    fase.tareas.forEach((tarea, i) => {
      const clave = fase.id + '-' + i;
      const fila = document.createElement('label');
      const control = document.createElement('input');
      control.type = 'checkbox';
      control.checked = marcas.has(clave);
      control.addEventListener('change', () => {
        if (control.checked) marcas.add(clave);
        else marcas.delete(clave);
        contar();
        try {
          localStorage.setItem(nombreClave, JSON.stringify([...marcas]));
        } catch {
          texto('ue-guardado', 'Las tareas marcadas se conservarán solo hasta que cierres o recargues esta página.');
        }
      });
      fila.append(control, tarea);
      lista.append(fila);
    });
    contar();
  }

  const paradas = fases.map((fase, i) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.dataset.parada = fase.id;
    boton.setAttribute('aria-controls', 'ue-ficha');
    boton.setAttribute('aria-label', 'Fase ' + (i + 1) + '. ' + fase.nombre + ', ' + fase.mes);
    const numero = document.createElement('b');
    numero.textContent = i + 1;
    const rotulo = document.createElement('span');
    rotulo.textContent = fase.nombre;
    boton.append(numero, rotulo);
    boton.addEventListener('click', () => seleccionar(i));
    porId('ue-paradas').append(boton);
    return boton;
  });

  // Anima la transición entre hitos en coordenadas relativas al paisaje.
  function animarRecorrido(origen, destino) {
    const tramo = (x, y, desplazamiento) => ({
      left: x + '%', top: y + '%', transform: 'translate(-50%, -50%) scale(' + desplazamiento + ')'
    });
    const de = paradas[origen];
    const a = paradas[destino];
    const x = el => el.offsetLeft * 100 / paisaje.clientWidth;
    const y = el => el.offsetTop * 100 / paisaje.clientHeight;
    const puente = (origen === 2 && destino === 3) || (origen === 3 && destino === 2);
    const medioX = puente ? 93.5 : (x(de) + x(a)) / 2;
    const medioY = puente ? 55 : (y(de) + y(a)) / 2 - 9;
    const viajero = porId('ue-viajero');
    viajero.getAnimations().forEach(movimiento => movimiento.cancel());
    viajero.animate([
      tramo(x(de), y(de), 0), tramo(medioX, medioY, 1), tramo(x(a), y(a), 0)
    ], {duration: 550, easing: 'ease-in-out'});
  }

  function seleccionar(i, actualizarURL = true) {
    const anterior = indice;
    indice = i;
    const fase = fases[i];
    if (actualizarURL) history.replaceState(null, '', '#actividades/' + fase.id);
    paradas.forEach((boton, n) => boton.setAttribute('aria-pressed', String(n === i)));
    porId('ue-anterior').disabled = i === 0;
    porId('ue-siguiente').disabled = i === fases.length - 1;
    texto('ue-indice', (i + 1) + ' de ' + fases.length + ' · ' + fase.mes);
    texto('ue-mes', fase.mes);
    texto('ue-etapa', 'Etapa ' + fase.etapa);
    porId('ue-alias').hidden = !fase.actividad;
    texto('ue-alias', fase.actividad ? 'En la convocatoria esta actividad se llama «' + fase.actividad + '».' : '');
    texto('ue-verbo', fase.verbo);
    texto('ue-nombre', fase.nombre);
    texto('ue-objetivo', fase.objetivo);
    texto('ue-ver-tareas', 'Ver tareas de ' + fase.nombre + ' ↓');
    porId('ue-estado').hidden = !fase.propuesta;
    mostrarTareas(fase);
    texto('ue-evidencia', fase.evidencia);
    texto('ue-transicion', fase.siguiente);
    porId('ue-manual').href = 'documentos-2027/index.html#' + fase.id;
    texto('ue-apoyo-titulo', 'Cómo organizar ' + fase.nombre);
    texto('ue-preparacion', fase.preparacion);
    texto('ue-equipo', fase.equipo);
    porId('ue-caso').open = false;
    const volver = porId('ue-fase-caso');
    volver.href = '#actividades/' + fase.id;
    volver.textContent = 'Fase ' + (i + 1) + ' · ' + fase.nombre + ' ↑';
    texto('ue-caso-titulo', fase.caso.pregunta);
    texto('ue-respuesta', fase.caso.respuesta);
    const siguiente = fases[i + 1];
    const continuar = porId('ue-continuar');
    continuar.href = '#actividades/' + (siguiente ? siguiente.id + '/caso' : 'calendario');
    continuar.textContent = siguiente ? 'Continuar a ' + siguiente.nombre + ' →' : 'Consultar el seguimiento en el calendario →';
    porId('ue-recursos').replaceChildren(...fase.recursos.map(([nombre, url]) => enlaceExterno(nombre, url)));
    if (actualizarURL && i !== anterior && !reducida.matches && !paisaje.classList.contains('pausado')) {
      animarRecorrido(anterior, i);
      porId('ue-fase').animate([{opacity: .4, transform: 'translateY(6px)'}, {opacity: 1, transform: 'translateY(0)'}], 240);
    }
  }
  porId('ue-anterior').onclick = () => seleccionar(indice - 1);
  porId('ue-siguiente').onclick = () => seleccionar(indice + 1);
  porId('ue-ver-tareas').onclick = () => {
    const ficha = porId('ue-ficha');
    ficha.focus({preventScroll: true});
    ficha.scrollIntoView({behavior: reducida.matches ? 'instant' : 'smooth'});
  };

  function pausa(valor) {
    paisaje.classList.toggle('pausado', valor);
    const boton = porId('ue-animar');
    boton.title = valor ? 'Reanudar animación' : 'Pausar animación';
    boton.setAttribute('aria-label', boton.title);
    boton.querySelector('path').setAttribute('d', valor ? 'M6 4l13 8-13 8Z' : 'M8 5v14m8-14v14');
  }
  porId('ue-animar').onclick = () => pausa(!paisaje.classList.contains('pausado'));
  reducida.addEventListener('change', () => pausa(reducida.matches));
  pausa(reducida.matches);

  window.agendaUE.forEach((evento, i) => {
    const fila = document.createElement('li');
    const mes = document.createElement('div');
    const detalle = document.createElement('div');
    const tipo = document.createElement('small');
    const titulo = document.createElement('h3');
    const tareas = document.createElement('p');
    mes.textContent = evento.mes;
    tipo.textContent = evento.etapa ? 'Etapa ' + evento.etapa : 'Preparación UE';
    if (evento.id) tipo.textContent += ' · Fase ' + i;
    else if (evento.etapa) tipo.textContent += ' · Seguimiento';
    titulo.textContent = evento.actividad ? evento.actividad + ' · ' + evento.nombre : evento.nombre;
    if (evento.propuesta) {
      const nota = document.createElement('small');
      nota.textContent = 'Manual operativo pendiente de validación';
      titulo.append(nota);
    }
    tareas.textContent = evento.preparacion;
    mes.append(tipo);
    detalle.append(titulo, tareas);
    fila.append(mes, detalle);
    if (evento.id) {
      const enlace = document.createElement('a');
      enlace.href = '#actividades/' + evento.id;
      enlace.textContent = 'Ver fase ' + i + ' →';
      fila.append(enlace);
    } else {
      fila.append(enlaceExterno('Planeación, p. ' + evento.pagina, 'documentos-2027/index.html#planeacion-p' + evento.pagina));
    }
    porId('ue-meses').append(fila);
  });

  const bases = window.convocatoriaUE;
  function listar(id, nombres) {
    const contenedor = porId(id);
    nombres.forEach(nombre => {
      const item = document.createElement('li');
      item.textContent = nombre;
      contenedor.append(item);
    });
  }
  listar('ue-sedes', bases.sedes);
  listar('ue-planteles', bases.planteles);
  texto('ue-aviso-registro', bases.preparacion);
  texto('ue-entregables', bases.evidencia);
  texto('ue-stem-objetivo', bases.stem.objetivo);
  texto('ue-stem-preparacion', bases.stem.preparacion);
  texto('ue-stem-evidencia', bases.stem.evidencia);

  const suelos = document.querySelectorAll('#ue-huerto [data-suelo]');
  function probarSensor(estado) {
    porId('ue-huerto').dataset.estado = estado;
    suelos.forEach(boton => boton.setAttribute('aria-pressed', String(boton.dataset.suelo === estado)));
    texto('ue-lectura', estado === 'seco'
      ? 'Luz encendida. El sensor indica suelo seco. ¿Cómo comprobarían que la planta necesita agua?'
      : 'Luz apagada. El sensor indica suelo húmedo. ¿Qué pasaría si se regara de todos modos?');
  }
  suelos.forEach(boton => boton.onclick = () => probarSensor(boton.dataset.suelo));
  probarSensor('seco');

  const vistas = {
    mapa: ['Ruta de activación', '2027', 'Explora las tareas y el caso práctico de cada fase. Para bachillerato, abre Edición STEM.'],
    calendario: ['Calendario', '2027', 'Enero es preparación interna. La etapa I va de febrero a mayo y la etapa II, de junio a septiembre, para proyectos seleccionados.'],
    convocatoria: ['Convocatoria', '2027', bases.objetivo],
    stem: ['Edición', 'STEM', 'Guía 2027 para responsables de Unidades de Emprendimiento de bachillerato.']
  };

  function vista(nombre) {
    for (const clave of Object.keys(vistas)) {
      porId('ue-' + clave).hidden = clave !== nombre;
      porId('ue-ver-' + clave).setAttribute('aria-pressed', String(clave === nombre));
    }
    const [titulo, destacado, intro] = vistas[nombre];
    porId('ue-titulo').querySelector('b').textContent = titulo;
    porId('ue-titulo').querySelector('span').textContent = destacado;
    texto('ue-intro', intro);
    porId('ue-contacto').hidden = !['convocatoria', 'stem'].includes(nombre);
    const hash = nombre === 'mapa' ? '#actividades' : '#actividades/' + nombre;
    document.querySelectorAll('.nav-item[href^="#actividades"]').forEach(enlace => {
      enlace.classList.toggle('active', enlace.hash === hash);
    });
  }

  for (const nombre of Object.keys(vistas)) {
    const boton = porId('ue-ver-' + nombre);
    boton.onclick = () => {
      if (boton.getAttribute('aria-pressed') === 'true') return;
      const destino = nombre === 'mapa' ? fases[indice].id : nombre;
      location.hash = 'actividades/' + destino;
    };
  }

  function abrirRuta(evento) {
    const [seccion, destino, apartado] = location.hash.slice(1).split('/');
    if (seccion === 'metodologia') goTo(seccion);
    else if (seccion === 'actividades') {
      goTo(seccion);
      const nombre = Object.hasOwn(vistas, destino) ? destino : 'mapa';
      vista(nombre);
      if (nombre === 'mapa') seleccionar(Math.max(0, fases.findIndex(fase => fase.id === destino)), false);
      if (apartado === 'caso' && fases[indice].id === destino) {
        const titulo = porId('ue-caso-titulo');
        titulo.focus({preventScroll: true});
        titulo.closest('aside').scrollIntoView({block: 'center', behavior: 'instant'});
        return;
      }
    } else if (!seccion && document.querySelector('.ue.active')) {
      goTo('home');
    } else return;
    if (evento && !document.activeElement?.closest('.ue-vistas')) {
      document.querySelector('.ue.active h2')?.focus({preventScroll: true});
    }
    window.scrollTo({top: 0, behavior: 'instant'});
  }
  window.addEventListener('hashchange', abrirRuta);
  // Un enlace al destino ya abierto también debe cerrar el menú móvil.
  document.querySelectorAll('a[href^="#actividades"], a[href="#metodologia"], #ue-fase-caso').forEach(link => {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (link.hash === location.hash) {
        e.preventDefault();
        abrirRuta(e);
      }
      // El menú de escritorio se mantiene desplegado mientras conserva el foco.
      if (link.closest('.desktop-dropdown')) link.blur();
    });
  });
  abrirRuta();

  // El iframe se crea al abrir NOVA por primera vez. Espera su aviso antes
  // de proponer la pregunta. El envío al servicio siempre queda en el chat.
  const frame = porId('nova-frame');
  const panel = porId('nova-window');
  let listo = false;
  let pendiente = null;
  function enviarFase() {
    if (!listo || !pendiente || panel.hidden) return;
    frame.contentWindow.postMessage({type: 'nova:fase', id: pendiente}, location.origin);
    pendiente = null;
  }
  function consultar(id) {
    pendiente = id;
    if (panel.hidden) porId('nova-launcher').click();
    enviarFase();
  }
  porId('ue-preguntar').onclick = () => consultar(fases[indice].id);
  document.querySelectorAll('#actividades [data-consulta]').forEach(boton => {
    boton.onclick = () => consultar(boton.dataset.consulta);
  });
  window.addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    if (e.data?.type === 'nova:lista') {
      listo = true;
      enviarFase();
    } else if (e.data?.type === 'nova:cerrar' && !panel.hidden) {
      porId('nova-close').click();
    } else if (e.data?.type === 'nova:mapa') {
      const id = e.data.id;
      const i = fases.findIndex(fase => fase.id === id);
      if (i < 0 && ![bases.id, bases.stem.id].includes(id)) return;
      porId('nova-close').click();
      const hash = '#actividades/' + id;
      if (location.hash !== hash) history.pushState(null, '', hash);
      abrirRuta();
      const control = i < 0 ? porId('ue-ver-' + id) : paradas[i];
      control.focus({preventScroll: true});
    }
  });
})();
