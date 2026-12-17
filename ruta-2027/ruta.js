(() => {
  const fases = window.rutaUE;
  const porId = id => document.getElementById(id);
  const texto = (id, value) => { porId(id).textContent = value; };
  const mapa = porId('ue-mapa');
  const calendario = porId('ue-calendario');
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
    texto('ue-verbo', fase.verbo);
    texto('ue-nombre', fase.nombre);
    texto('ue-objetivo', fase.objetivo);
    porId('ue-estado').hidden = !fase.propuesta;
    mostrarTareas(fase);
    texto('ue-evidencia', fase.evidencia);
    texto('ue-transicion', fase.siguiente);
    porId('ue-manual').href = 'documentos-2027/index.html#' + fase.id;
    texto('ue-apoyo-titulo', 'Cómo organizar ' + fase.nombre);
    texto('ue-preparacion', fase.preparacion);
    texto('ue-equipo', fase.equipo);
    porId('ue-recursos').replaceChildren(...fase.recursos.map(([nombre, url]) => enlaceExterno(nombre, url)));
    if (actualizarURL && i !== anterior && !reducida.matches && !paisaje.classList.contains('pausado')) {
      animarRecorrido(anterior, i);
      porId('ue-fase').animate([{opacity: .4, transform: 'translateY(6px)'}, {opacity: 1, transform: 'translateY(0)'}], 240);
    }
  }
  porId('ue-anterior').onclick = () => seleccionar(indice - 1);
  porId('ue-siguiente').onclick = () => seleccionar(indice + 1);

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
    tipo.textContent = evento.id ? 'Fase ' + i + ' · ' + evento.verbo : i === 0 ? 'Preparación' : 'Seguimiento';
    titulo.textContent = evento.nombre + (evento.propuesta ? ' · Propuesta pendiente de validación' : '');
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

  function vista(esCalendario) {
    mapa.hidden = esCalendario;
    calendario.hidden = !esCalendario;
    porId('ue-ver-mapa').setAttribute('aria-pressed', String(!esCalendario));
    porId('ue-ver-calendario').setAttribute('aria-pressed', String(esCalendario));
    texto('ue-intro', esCalendario
      ? 'Prepara la convocatoria en enero, coordina las seis fases de febrero a julio y da seguimiento en agosto y septiembre.'
      : 'Elige una de las seis fases para ver qué preparar, qué evidencias reunir y cómo continuar.');
  }
  porId('ue-ver-mapa').onclick = () => {
    vista(false);
    history.replaceState(null, '', '#actividades/' + fases[indice].id);
  };
  porId('ue-ver-calendario').onclick = () => {
    vista(true);
    history.replaceState(null, '', '#actividades/calendario');
  };

  function abrirRuta() {
    const [seccion, destino] = location.hash.slice(1).split('/');
    if (seccion === 'metodologia') goTo(seccion);
    else if (seccion === 'actividades') {
      goTo(seccion);
      vista(destino === 'calendario');
      seleccionar(Math.max(0, fases.findIndex(fase => fase.id === destino)), false);
    } else if (!seccion && document.querySelector('.ue.active')) {
      goTo('home');
    } else return;
    window.scrollTo({top: 0, behavior: 'instant'});
  }
  window.addEventListener('hashchange', abrirRuta);
  // Un enlace al destino ya abierto también debe cerrar el menú móvil.
  document.querySelectorAll('a[href^="#actividades"], a[href="#metodologia"]').forEach(link => {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (link.hash === location.hash) {
        e.preventDefault();
        abrirRuta();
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
  porId('ue-preguntar').onclick = () => {
    pendiente = fases[indice].id;
    if (panel.hidden) porId('nova-launcher').click();
    enviarFase();
  };
  window.addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    if (e.data?.type === 'nova:lista') {
      listo = true;
      enviarFase();
    } else if (e.data?.type === 'nova:cerrar' && !panel.hidden) {
      porId('nova-close').click();
    } else if (e.data?.type === 'nova:mapa') {
      const i = fases.findIndex(fase => fase.id === e.data.id);
      if (i < 0) return;
      porId('nova-close').click();
      history.pushState(null, '', '#actividades/' + fases[i].id);
      abrirRuta();
      paradas[i].focus({preventScroll: true});
    }
  });
})();
