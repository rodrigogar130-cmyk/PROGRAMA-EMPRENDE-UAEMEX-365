// Lector de la ruta. Los enlaces siguen apuntando al original aun sin visor.
(() => {
  const id = nombre => document.getElementById('ue-' + nombre);
  const visor = id('visor');
  if (!visor?.showModal) return;
  const lectura = id('lectura');
  const video = id('video');
  const pagina = id('pagina');
  const aviso = id('aviso-visor');
  const anterior = id('anterior-pagina');
  const siguiente = id('siguiente-pagina');
  const reducir = id('reducir');
  const aumentar = id('aumentar');
  const ajustar = id('ajustar');
  const cerrar = id('cerrar-visor');
  const tamanos = [60, 80, 100, 125, 150, 200, 250, 300, 400];
  const normal = tamanos.indexOf(100);
  const raiz = new URL('.', document.baseURI);
  const directorio = new URL('ruta-2027/vendor/pdfjs/', raiz);
  let activo;
  let ultimo;
  let redimension;

  function controles(s) {
    const total = s.pdf?.numPages || 0;
    pagina.disabled = !total;
    pagina.value = String(s.numero);
    anterior.disabled = !total || s.numero <= 1;
    siguiente.disabled = s.numero >= total;
    reducir.disabled = !total || s.zoom === 0;
    aumentar.disabled = !total || s.zoom === tamanos.length - 1;
    ajustar.disabled = !total;
    ajustar.textContent = tamanos[s.zoom] + ' %';
    id('de-paginas').textContent = total ? 'de ' + total : 'de …';
    id('original').href = s.url + (s.esVideo ? '' : '#page=' + s.numero);
  }

  function fallo() {
    aviso.textContent = 'No se pudo mostrar el archivo aquí. Puedes abrirlo aparte o descargarlo.';
    lectura.removeAttribute('aria-busy');
  }

  // Renderiza únicamente la página actual. Una lectura cancelada nunca reemplaza
  // la nueva, incluso al cambiar rápidamente de página o cerrar durante la carga.
  async function pintar(s, conservar = false) {
    if (s !== activo || !s.pdf) return;
    const turno = ++s.turno;
    const vigente = () => activo === s && turno === s.turno;
    s.dibujo?.cancel();
    s.texto?.cancel();
    controles(s);
    lectura.setAttribute('aria-busy', 'true');
    aviso.textContent = 'Cargando página ' + s.numero + '…';
    try {
      const hoja = await s.pdf.getPage(s.numero);
      if (!vigente()) return;
      const base = hoja.getViewport({scale: 1});
      const margen = parseFloat(getComputedStyle(lectura).paddingLeft);
      const ancho = Math.max(1, lectura.clientWidth - 2 * margen);
      const limite = base.width > base.height ? 1080 : 790;
      const escala = Math.min(ancho, limite) / base.width * tamanos[s.zoom] / 100;
      const vista = hoja.getViewport({scale: escala});
      const papel = document.createElement('div');
      papel.className = 'uv-hoja';
      papel.style.width = vista.width + 'px';
      papel.style.height = vista.height + 'px';
      const canvas = document.createElement('canvas');
      // Acota la memoria de la convocatoria en alta resolución y en teléfonos.
      const factor = Math.min(Math.max(1.5, devicePixelRatio), 2, 4096 / Math.max(vista.width, vista.height),
        Math.sqrt(8000000 / (vista.width * vista.height)));
      canvas.width = Math.ceil(vista.width * factor);
      canvas.height = Math.ceil(vista.height * factor);
      canvas.setAttribute('aria-label', 'Página ' + s.numero + ' de ' + s.pdf.numPages);
      s.dibujo = hoja.render({canvasContext: canvas.getContext('2d'), viewport: vista,
        transform: [factor, 0, 0, factor, 0, 0]});
      await s.dibujo.promise;
      if (!vigente()) return;
      const proporcion = lectura.scrollTop / Math.max(1, lectura.scrollHeight);
      papel.append(canvas);
      lectura.replaceChildren(papel);
      lectura.scrollTop = conservar ? proporcion * lectura.scrollHeight : 0;
      if (!conservar || s.zoom === normal) lectura.scrollLeft = 0;
      aviso.textContent = '';
      lectura.removeAttribute('aria-busy');
      if (s.hoja !== hoja) s.hoja?.cleanup();
      s.hoja = hoja;
      // El texto permanece seleccionable sin bloquear la vista de las imágenes.
      const capa = document.createElement('div');
      capa.className = 'uv-texto';
      capa.style.setProperty('--total-scale-factor', String(vista.scale * vista.userUnit));
      papel.append(capa);
      s.texto = new s.motor.TextLayer({textContentSource: hoja.streamTextContent(), container: capa, viewport: vista});
      await s.texto.render();
    } catch (error) {
      if (vigente() && lectura.hasAttribute('aria-busy')) fallo();
    }
  }

  async function cargarPDF(s) {
    try {
      s.motor = await import('./vendor/pdfjs/pdf.min.js');
      if (activo !== s) return;
      s.motor.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', directorio).href;
      s.carga = s.motor.getDocument({url: s.url});
      s.pdf = await s.carga.promise;
      if (activo !== s) return;
      s.numero = Math.min(s.numero, s.pdf.numPages);
      pagina.replaceChildren(...Array.from({length: s.pdf.numPages},
        (_, i) => new Option(i + 1, i + 1)));
      pintar(s);
    } catch {
      if (activo === s) fallo();
    }
  }

  function abrir(material) {
    const destino = new URL(material.href, raiz);
    const numero = Number(/^#page=(\d+)$/.exec(destino.hash)?.[1]) || 1;
    destino.hash = '';
    const esVideo = /\.mp4$/i.test(destino.pathname);
    const s = {material, url: destino.href, numero, zoom: normal, turno: 0, esVideo};
    activo = s;
    id('titulo-archivo').textContent = material.titulo;
    id('tipo-archivo').textContent = (esVideo ? 'Video' : 'PDF') + ' · Emprende 365';
    cerrar.querySelector('span').textContent = material.regreso;
    id('descargar').href = s.url;
    id('excel').hidden = s.url !== new URL(window.archivosUE.rubrica, raiz).href;
    id('paginacion').hidden = id('ampliacion').hidden = lectura.hidden = esVideo;
    video.hidden = !esVideo;
    pagina.replaceChildren(new Option(numero, numero));
    controles(s);
    aviso.textContent = esVideo ? 'Cargando video…' : 'Cargando documento…';
    visor.showModal();
    if (esVideo) {
      video.onloadedmetadata = () => { aviso.textContent = ''; };
      video.onerror = fallo;
      video.src = s.url;
    } else {
      cargarPDF(s);
    }
  }

  function limpiar() {
    const s = activo;
    if (!s) return;
    activo = null;
    clearTimeout(redimension);
    s.dibujo?.cancel();
    s.texto?.cancel();
    s.carga?.destroy().catch(() => {});
    if (s.esVideo) {
      video.onerror = video.onloadedmetadata = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    lectura.replaceChildren();
    lectura.removeAttribute('aria-busy');
    visor.close();
    s.material.enlace.focus({preventScroll: true});
  }

  // Una entrada con la misma URL permite que Atrás cierre solo el visor.
  function volver() {
    if (activo && history.state?.visorUE === activo.material.clave) history.back();
    else limpiar();
  }
  window.addEventListener('popstate', e => {
    if (activo) limpiar();
    else if (ultimo && e.state?.visorUE === ultimo.clave && ultimo.ruta === location.href) abrir(ultimo);
  });
  cerrar.onclick = volver;
  visor.addEventListener('cancel', e => { e.preventDefault(); volver(); });
  visor.addEventListener('click', e => {
    if (e.target === visor) volver();
  });
  visor.addEventListener('keydown', e => {
    if (e.key === 'Escape') e.stopPropagation();
    if (!activo?.pdf || e.target === pagina || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      (e.key === 'ArrowLeft' ? anterior : siguiente).click();
    }
  });

  function ir(numero) {
    if (!activo?.pdf || numero < 1 || numero > activo.pdf.numPages) return;
    activo.numero = numero;
    pintar(activo);
  }
  pagina.onchange = () => ir(Number(pagina.value));
  anterior.onclick = () => ir(activo.numero - 1);
  siguiente.onclick = () => ir(activo.numero + 1);
  function ampliar(nivel) {
    if (!activo?.pdf || nivel === activo.zoom) return;
    activo.zoom = nivel;
    pintar(activo, true);
  }
  reducir.onclick = () => ampliar(activo.zoom - 1);
  aumentar.onclick = () => ampliar(activo.zoom + 1);
  ajustar.onclick = () => ampliar(normal);
  window.addEventListener('resize', () => {
    clearTimeout(redimension);
    if (activo?.pdf) redimension = setTimeout(() => pintar(activo, true), 150);
  });

  function consultar(e, enlace, href, regreso) {
    if (!enlace || !href || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const url = new URL(href, raiz);
    if (url.origin !== location.origin || !/\.(pdf|mp4)$/i.test(url.pathname)) return;
    e.preventDefault();
    if (activo) return;
    ultimo = {enlace, href, regreso, ruta: location.href, clave: Date.now(),
      titulo: enlace.dataset.titulo || enlace.textContent.trim().replace(/^\[\d+\]\s*/, '')};
    history.pushState({...history.state, visorUE: ultimo.clave}, '', location.href);
    abrir(ultimo);
  }
  document.addEventListener('click', e => {
    const enlace = e.target.closest('a[aria-haspopup="dialog"]');
    const enMapa = enlace?.closest('#actividades') && !id('mapa').hidden;
    const regreso = enMapa ? 'Volver al mapa' : 'Volver';
    consultar(e, enlace, enlace?.href, regreso);
  });

  // Las citas de NOVA integrado también se pueden leer sin perder la conversación.
  // El chat independiente conserva sus vínculos a la biblioteca.
  const frame = document.getElementById('nova-frame');
  frame.addEventListener('load', () => {
    frame.contentDocument?.addEventListener('click', e => {
      if (!document.querySelector('.section.ue.active')) return;
      const enlace = e.target.closest('.sources a, #route-guide a');
      if (!enlace) return;
      const url = new URL(enlace.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('/documentos-2027/index.html')) return;
      const cita = /^#([a-z]+)(?:-p(\d+))?$/.exec(url.hash);
      if (!cita || !Object.hasOwn(window.archivosUE, cita[1])) return;
      consultar(e, enlace, window.archivosUE[cita[1]] + '#page=' + (cita[2] || 1), 'Volver a NOVA');
    });
  });
})();
