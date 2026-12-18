// Guía formativa común al chat y a la función de NOVA en Supabase.
// No contiene credenciales, reglas de admisión ni datos de conversaciones.
const portal = 'https://rodrigogar130-cmyk.github.io/PROGRAMA-EMPRENDE-UAEMEX-365/';
const criterio = {
  id: 1, title: 'Filosofía de la Dirección de Desarrollo Empresarial',
  page: 'Guía de orientación', url: portal + 'ruta-2027/campana.html#guia'
};
const venta = 'Comercializar es ofrecer y vender un producto o servicio. Tanto la reventa como la venta de algo que elaboraste son comercialización. Una venta por sí sola no demuestra que exista un modelo de negocio sostenible.';
const oficio = 'En el autoempleo generas tu propio ingreso con tu trabajo. Si al dejar de prestar el servicio se detiene la actividad, la operación todavía depende de ti.';
const modelo = 'Emprender implica comprobar qué necesidad resuelves, para quién y por qué elegirían tu propuesta. Construyes un modelo de negocio y formalizas la operación y la administración con procesos, responsables, costos e ingresos que le den continuidad.';
const transicion = 'Puedes estar en autoempleo y a la vez emprender mientras construyes y pruebas esa estructura. Trabajar solo o tener un registro fiscal no determina por sí mismo si estás emprendiendo.';
const muestra = 'La Muestra Emprendedora y el Mercado Emprendedor son espacios para validar la propuesta con clientes. Una venta es un dato. Importa entender también por qué alguien decide no comprar y qué conviene cambiar. Si se organizan como un bazar centrado en vender, se pierde ese aprendizaje.';
// NOVA cita este criterio por separado de la convocatoria y de los manuales.
export function fuenteDDE(id) {
  return {...criterio, id, version: 'Filosofía de la DDE', heading: criterio.page,
    excerpt: [venta, oficio, modelo, transicion, muestra].join(' ')};
}

const opciones = {
  venta: 'Vendo un producto',
  servicio: 'Trabajo por mi cuenta',
  estructura: 'Estoy construyendo un modelo de negocio',
  prueba: 'Ya tengo un prototipo',
  mercado: '¿Qué registro en la Muestra Emprendedora?'
};
const inicio = '### Filosofía de la Dirección de Desarrollo Empresarial';
const feria = '### Muestra y Mercado Emprendedor';
const limpiar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\bauto ?empleto\b/g, 'autoempleo').replace(/\bauto emple/g, 'autoemple');

const normalizar = pregunta => limpiar(pregunta).replace(/\bunidades? de emprendimiento\b/g, 'unidad ue');
const esMuestra = q => /\b(muestras? (?:de emprendimiento|emprendedoras?)|mercados? (?:de emprendimiento|de emprendedores|emprendedor(?:es)?)|bazar(?:es)?)\b/.test(q);
const esAutoempleo = q => /\b(autoemple\w*|trabajo (?:por mi cuenta|independiente)|por cuenta propia|(?:trabaj\w*|consultas?|servicios?|asesorias?) por su (?:propia )?cuenta|ofrezco (?:mis )?servicios|profesionista independiente|negocio depende de mi|freelance\w*)\b/.test(q)
  || /\b(solo|unicamente|por su cuenta)\b.*\b(dar|dan|ofrec\w*|prestar|cobrar por)\b.*\b(asesorias?|consultas?|clases|servicios?)\b/.test(q);
const esVenta = q => /\b(comer[cz]ializa\w*|comerciante\w*|revend\w*|reventa)\b/.test(q)
  || /\b(vendo|venden|vender|vendemos|vendan|venta|ventas)\b/.test(q) &&
     /\b(solo|nada mas|unicamente|alumn\w*|estudiantes?|chicos?|mi equipo|equipo que|(?:su|mi|nuestro|el) proyecto|emprender|emprendimiento|emprendedo\w*|costco|sams|garis|vendo|que significa vender|que problema resuelve|compran|comprar)\b/.test(q);
const esConcepto = q => /\b(filosofia (?:de )?(?:la )?(?:dde|direccion)|que (?:es|significa|implica) (?:el |un |una |ser (?:un |una )?)?(?:emprendimiento|emprender|emprendedora?)|(?:soy|somos|ser|considerar\w*|son) (?:un |una |ya )?emprended\w+|eso es emprender)\b/.test(q)
  || /^(el |un )?(emprendimiento|emprender)$/.test(q);
const esOperacion = q => /\b(meses?|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|calendario|fechas?|registro|inscripciones?|convocatoria|cronograma|talleres?|pasarela|encuentro con aliados|lanzamiento al mercado|agenda|metricas|proyeccion|volumen de ventas|evaluacion|rubrica|pronostico|estrategia de (?:venta|comercializacion))\b/.test(q);
const soloVenta = q => /\b(solo|solamente|unicamente|nada mas|se limita\w*|se reduce\w*|basta con|es emprender|es emprendimiento|ya es|cuenta como|es parte|forma parte)\b/.test(q);
const cambiaTema = q => esOperacion(q) || /\b(metodologia|fases?|pasos|moodle|stem|requisitos|manual|actividades|programacion|ruta)\b/.test(q);
const esSeguimiento = texto => texto.startsWith(inicio) || texto.startsWith(feria);
const esDifusion = q => /\b(?:mensaje breve|que les digo|antes de (?:promocion\w+|present\w+|ofrecer))\b/.test(q)
  && /\b(?:servicios de la (?:dde|direccion)|servicios de desarrollo empresarial)\b/.test(q);

// El agente recibe la filosofía solo si la consulta trata de ese tema.
// Una consulta sobre el método, el calendario o una herramienta no la hereda.
export function consultaDDE(pregunta, anterior = '') {
  const q = normalizar(pregunta);
  if (esMuestra(q) || esAutoempleo(q) || esConcepto(q) || esDifusion(q)) return true;
  if (esOperacion(q) && !soloVenta(q) && !/\b(reventa|revend\w*|diferenc\w*|disting\w*)\b/.test(q)) return false;
  if (esVenta(q) && !/\b(proyeccion|pronostico|volumen|metricas|indicadores|metas|informe|reporte|registro|control|canales|estrategia|plan de|datos) (?:de |de las )?ventas?\b/.test(q)) return true;
  return esSeguimiento(anterior) && !cambiaTema(q)
    && /^(?:y |entonces |eso |como lo |prepara (?:ese|esa) |conviertelo |redactalo |hazlo |que sigue|que hago|que me falta|si (?:las?|los?|ya|trabajo|tengo)|tengo clientes |estoy construyendo |ya tengo un prototipo)/.test(q);
}

function resultado(lineas, etapa, opcionesSiguientes = []) {
  return {answer: lineas.join('\n'), sources: [{...criterio}], etapa,
    opciones: opcionesSiguientes.map(clave => opciones[clave])};
}

// Las respuestas cortas orientan la conversación, sin emitir un dictamen
// sobre la persona. Las solicitudes especializadas siguen al agente.
export function orientarDDE(pregunta, detalle = false, anterior = '') {
  const q = normalizar(pregunta);
  if (!q || /\b(20(?!27)\d\d|convocatoria|inscripcion|moodle|academy|stem|bachillerato|rubrica|pasarela|alineacion|hackathon|inspiration|bootcamp|docx|xlsx|word|excel|descarg\w*|redact\w+|plantilla|guion|cronograma|presupuesto|checklist|campana|cartel|disena|calcula\w*|genera|traduce|hazme|elabora un|crea un|formato|adaptalo)\b/.test(q)) return;
  const seguimiento = esSeguimiento(anterior);
  const temaDDE = consultaDDE(pregunta, anterior);
  if (temaDDE && /\b(metodologia|forma parte|paso obligatorio|requisito del programa)\b/.test(q)
      && (esAutoempleo(q) || esVenta(q) || /\bfilosofia\b/.test(q))) {
    return resultado([
      inicio,
      'Distinguir entre comercialización, autoempleo y emprendimiento ayuda a orientar a los equipos desde la filosofía de la Dirección [1]. La metodología de Emprende UAEMéx 365 conserva sus cinco pasos. Esta distinción no añade una fase ni un requisito.',
      'Úsala si el proyecto se reduce a vender o a generar trabajo para quien presta el servicio. Pregunta qué necesidad resuelve el equipo y cómo podría sostener su solución.',
      ...(detalle ? [venta, oficio, modelo, transicion] : [])
    ], null, ['venta', 'servicio']);
  }
  const compara = /\b(diferenc\w*|distin\w*|compar\w*)\b/.test(q);
  const resumen = [
    '- **Comercialización.** Vendes productos propios o de reventa. La venta por sí sola no demuestra que el negocio pueda sostenerse.',
    '- **Autoempleo.** Obtienes ingresos por tu propio trabajo. Si dejas de prestar el servicio, la actividad se detiene.',
    '- **Emprendimiento.** Validas una necesidad con clientes y construyes un modelo de negocio. Formalizas procesos, distribuyes responsabilidades y administras costos e ingresos para darle continuidad.'
  ];
  const difusion = esDifusion(q);
  if (difusion) return resultado([
    '### Para abrir la conversación con el grupo',
    '«¿Qué necesidad resuelven y qué les han dicho sus clientes? Vender es comercializar. Cuando el ingreso depende de tu trabajo por cuenta propia, hablamos de autoempleo. Desde ahí también puedes emprender si pruebas tu propuesta y construyes un modelo de negocio con procesos, responsabilidades y control de costos e ingresos» [1].',
    '**Sugerencia para Emprende UAEMéx 365 · Inspiration Days**. Antes de presentar los servicios de la DDE, pide al grupo que elija una necesidad y anote cómo va a comprobarla.',
    ...(detalle ? ['Recoge en una bitácora los hallazgos anónimos, la mejora que probarán y la fecha de revisión.'] : [])
  ], 'inspiration', ['venta', 'servicio', 'estructura']);
  const mercado = esMuestra(q);
  const continuarMercado = anterior.startsWith(feria) && /^(?:y |entonces )?(?:que (?:registro|pregunto|preguntas|anoto|datos|informacion|evidencias?|hago|sigue|pasa si no vendi)|despues|me cobran|cuanto pago|cual es el costo|como (?:registro|pregunto|valido|documento)|cuanto (?:cuesta|cobran)|es gratis|hay cuota|si no (?:vendo|compro|compran))\b/.test(q);
  if (mercado || continuarMercado) {
    const lineas = [feria, muestra + ' [1]'];
    if (/\b(autoemple\w*|comercializa\w*|emprendimiento)\b/.test(q) && compara) lineas.push(...resumen, transicion);
    if (/\b(cuesta|cuanto|cobran|cobra|cobro|costo|stand|puesto|precio|tarifa|pag\w+|cuota|gratis|gratuit[oa]|renta|horario|fecha|sede|requisitos|inscri\w+|registrar\w*|registro oficial)\b/.test(q)) {
      lineas.push('Confirma las condiciones de participación con la Dirección de Desarrollo Empresarial (DDE). Esta orientación no establece tarifas, fechas ni requisitos.');
    }
    lineas.push(
      '**Antes**, elige una duda concreta sobre la utilidad, la presentación o el precio de la propuesta.',
      '**Durante**, escucha a quienes compran y a quienes se van sin comprar. Pregunta «¿Cómo resuelves hoy esta necesidad?», «¿Qué te resultó útil?» y «¿Qué te hizo dudar?».',
      '**Después**, registra sin datos personales qué observaste, qué se repitió y qué vas a cambiar. Acuerda quién probará el ajuste y cuándo.',
      '**Sugerencia para Emprende UAEMéx 365 · Bootcamp**. Retoma la validación con usuarios y compara la propuesta antes y después del ajuste.'
    );
    if (detalle) lineas.push('### Bitácora sugerida', '| Duda | Observación anónima | Cambio | Responsable y fecha | Cómo comprobarlo |',
      '| --- | --- | --- | --- | --- |', '| Por definir | Por registrar | Por acordar | Por acordar | Por medir |');
    return resultado(lineas, 'bootcamp', ['estructura']);
  }

  const auto = esAutoempleo(q);
  const sigueVenta = seguimiento && /comercializaci[oó]n/i.test(anterior) && /^(?:y |entonces )?si (?:yo (?:mism[oa] )?)?(?:(?:lo|las?|los?) )?(?:hago|preparo|revendo|compro|elaboro|fabrico|produzco|cocino|horneo)\b/.test(q);
  const vender = sigueVenta || esVenta(q);
  const estructura = /\b(estructura|procesos|formaliz\w+|formalidad|organizo mi negocio|modelo de negocios?|sostenibilidad|sustentabilidad|sostenible|sustentable|pasar (?:del? |de mi )?autoempleo|dejar de ser autoemplead\w+)\b/.test(q);
  const retomar = seguimiento && !cambiaTema(q) && /^(?:y |entonces |tengo clientes )?(?:si (?:yo )?(?:lo|las?|los?|trabajo|tengo|ya|hago)|como (?:empiezo|sigo|avanzo|lo hago|le hago|paso|puedo emprender|puedo pasar|pasar)|que (?:me falta|hago|sigue|debo hacer)|cual es el siguiente paso|pueden coexistir|puedo ser ambas cosas|puedo ser ambos|ambos|las dos|puedo ser las dos cosas|por donde empiezo)\b/.test(q);
  const prototipo = seguimiento && !cambiaTema(q) && (q === limpiar(opciones.prueba) || /\b(tengo|tenemos|hicimos)\b.*\b(prototipo|producto minimo viable)\b/.test(q));
  // Evita que una pregunta general sobre el modelo o la operación active esta ficha.
  if (!retomar && !prototipo && !(temaDDE && (auto || vender || esConcepto(q) || estructura))) return;
  // Un encargo especializado requiere una respuesta a medida.
  if (/\b(iva|impuestos?|fiscal|sat|licencia|credito|inversion|precio|margen|promocion de ventas|publicidad|estrategia|plan de|canales de|redes sociales|calcul\w+|cuanto|que dia|donde puedo|autorizacion|reglamento|requisitos|financiamiento|abrir|permiso|ley|legal)\b/.test(q) || q.length > 340) return;

  const lineas = [inicio];
  let etapa = 'inspiration';
  let siguientes = ['venta', 'servicio', 'estructura'];
  if (prototipo) {
    lineas.push('**Prueba tu propuesta con usuarios.** Decide qué necesitas aprender antes de producir más. Observa cómo usan el prototipo y qué les impide elegirlo [1].',
      '**Sugerencia para Emprende UAEMéx 365 · Bootcamp**. Contrasta lo observado con tu hipótesis y documenta un ajuste, su costo y cómo lo comprobarás.');
    etapa = 'bootcamp';
    siguientes = ['mercado'];
  } else if ((estructura && !compara && !vender) || (retomar && !auto && !vender)) {
    lineas.push('Un **modelo de negocio** explica a quién ayudas, qué valor ofreces, cómo lo entregas y cómo cubres los costos con tus ingresos. ' + transicion + ' [1]', '**Para construirlo**',
      '- Precisa la necesidad, el cliente y el valor que le ofreces. Comprueba esa necesidad con usuarios.',
      '- Documenta cómo entregas la solución, quién se encarga de cada tarea y qué ocurre si tú faltas.',
      '- Registra costos e ingresos. Revisa si puedes cumplir el siguiente pedido y sostener la operación.',
      '**Sugerencia para Emprende UAEMéx 365 · Hackathon**. Acuerden las responsabilidades y preparen una primera solución. Si ya tienen prototipo, prueben un ajuste con usuarios en el Bootcamp.');
    etapa = 'hackathon';
    siguientes = ['prueba', 'mercado'];
  } else if (vender && !auto && !compara) {
    const origen = sigueVenta ? 'Elaborar el producto tú mismo o comprarlo para revenderlo cambia su origen. Al venderlo sigues realizando una actividad de comercialización.' : venta;
    lineas.push('**Comercialización.** ' + origen + ' [1]', modelo,
      'Como responsable de unidad, pregunta al equipo qué problema resuelve y por qué lo elegirían sus clientes.',
      '**Sugerencia para Emprende UAEMéx 365 · Inspiration Days**. Pide que formulen una hipótesis, hablen con quienes compran y con quienes deciden no comprar, y prueben una mejora.');
    siguientes = ['mercado', 'estructura'];
  } else if (auto && !vender && !compara && !/\b(emprendimiento|comercializacion)\b/.test(q)) {
    lineas.push('**Autoempleo.** ' + oficio, 'La Dirección de Desarrollo Empresarial impulsa la construcción de un modelo de negocio sostenible. ' + transicion + ' [1]',
      '**Sugerencia para Emprende UAEMéx 365 · Hackathon**. Pide al equipo que describa el problema de sus clientes y cómo presta el servicio. ¿Qué procesos, responsabilidades y controles de costos e ingresos le permitirían darle continuidad?');
    etapa = 'hackathon';
    siguientes = ['estructura', 'prueba'];
  } else {
    lineas.push('La Dirección impulsa el emprendimiento. Para orientar al equipo, distingue la venta, la fuente de ingreso y la estructura que da continuidad al proyecto [1].',
      ...resumen,
      'El autoempleo y el emprendimiento pueden coexistir mientras construyes y pruebas esa estructura.', '**Sugerencia para Emprende UAEMéx 365 · Inspiration Days**. Pregunta al equipo qué necesidad resuelve y qué evidencia tiene. ¿Qué describe mejor su actividad actual?');
  }
  if (detalle) lineas.push('### Cómo acompañar al equipo',
    '**Evidencia sugerida.** Anoten la necesidad, qué aprendieron de los usuarios, qué cambiarán, quién lo hará y en qué fecha revisarán el resultado.');
  return resultado(lineas, etapa, siguientes);
}
