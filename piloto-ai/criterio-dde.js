// Guía formativa común al chat y a la función de NOVA en Supabase.
// No contiene credenciales, reglas de admisión ni datos de conversaciones.
const portal = 'https://rodrigogar130-cmyk.github.io/PROGRAMA-EMPRENDE-UAEMEX-365/';
const criterio = {
  id: 1, title: 'Metodología 365 · Criterio formativo de la DDE',
  page: '¿Qué sostiene tu proyecto?', url: portal + 'index.html#metodologia'
};
const venta = 'Comercializar es ofrecer y vender un producto o servicio. Tanto la reventa como la venta de algo que elaboraste son comercialización. Una venta por sí sola no demuestra que exista un modelo de negocio sostenible.';
const oficio = 'En el autoempleo generas tu propio ingreso con tu trabajo. Si al dejar de prestar el servicio se detiene la actividad, la operación todavía depende de ti.';
const modelo = 'Emprender implica comprobar qué necesidad resuelves, para quién y por qué elegirían tu propuesta. Construyes un modelo de negocio y formalizas la operación y la administración con procesos, responsables, costos e ingresos que le den continuidad.';
const transicion = 'Puedes estar en autoempleo y a la vez emprender mientras construyes y pruebas esa estructura. Trabajar solo o tener un registro fiscal no determina por sí mismo si estás emprendiendo.';
const muestra = 'La Muestra Emprendedora y el Mercado Emprendedor son espacios para validar la propuesta con clientes. Una venta es un dato. Importa entender también por qué alguien decide no comprar y qué conviene cambiar. Si se organizan como un bazar centrado en vender, se pierde ese aprendizaje.';
const pasos = 'En Emprende UAEMéx 365, detecta el interés, diagnostica los perfiles, integra al equipo, activa el proyecto y da seguimiento con evidencias. En Inspiration Days se identifica un problema, en el Hackathon se diseña una solución y en el Bootcamp se prueba con usuarios.';

// NOVA cita este criterio por separado de la convocatoria y de los manuales.
export function fuenteDDE(id) {
  return {...criterio, id, version: 'Orientación formativa', heading: criterio.page,
    excerpt: [venta, oficio, modelo, transicion, muestra, pasos].join(' ')};
}

const opciones = {
  venta: 'Vendo un producto',
  servicio: 'Trabajo por mi cuenta',
  estructura: 'Estoy construyendo un modelo de negocio',
  prueba: 'Ya tengo un prototipo',
  mercado: '¿Qué registro en la Muestra Emprendedora?'
};
const inicio = '### ¿Qué sostiene tu proyecto?';
const feria = '### Muestra y Mercado Emprendedor';
const limpiar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\bauto ?empleto\b/g, 'autoempleo').replace(/\bauto emple/g, 'autoemple');

function resultado(lineas, etapa, opcionesSiguientes = []) {
  return {answer: lineas.join('\n'), sources: [{...criterio}], etapa,
    opciones: opcionesSiguientes.map(clave => opciones[clave])};
}

// Las respuestas cortas orientan la conversación, sin emitir un dictamen
// sobre la persona. Las solicitudes especializadas siguen al agente.
export function orientarDDE(pregunta, detalle = false, anterior = '') {
  const q = limpiar(pregunta).replace(/\bunidades? de emprendimiento\b/g, 'unidad ue');
  if (!q || /\b(20(?!27)\d\d|convocatoria|inscripcion|moodle|academy|stem|bachillerato|rubrica|pasarela|alineacion|hackathon|inspiration|bootcamp|docx|xlsx|word|excel|descarg\w*|redact\w+|plantilla|guion|cronograma|presupuesto|checklist|campana|cartel|disena|calcula\w*|genera|traduce|hazme|elabora un|crea un|formato|adaptalo)\b/.test(q)) return;
  const seguimiento = anterior.startsWith(inicio) || anterior.startsWith(feria);
  const compara = /\b(diferenc\w*|distin\w*|compar\w*)\b/.test(q);
  const resumen = [
    '- **Comercialización.** Vendes productos propios o de reventa. La venta por sí sola no demuestra que el negocio pueda sostenerse.',
    '- **Autoempleo.** Obtienes ingresos por tu propio trabajo. Si dejas de prestar el servicio, la actividad se detiene.',
    '- **Emprendimiento.** Validas una necesidad con clientes y construyes un modelo de negocio. Formalizas procesos, distribuyes responsabilidades y administras costos e ingresos para darle continuidad.'
  ];
  const difusion = /\b(?:mensaje breve|que les digo|como (?:explic\w+|present\w+|inform\w+)|antes de (?:promocion\w+|present\w+|ofrecer))\b/.test(q)
    && /\b(?:servicios de la (?:dde|direccion)|servicios de desarrollo empresarial)\b/.test(q);
  if (difusion) return resultado([
    '### Para abrir la conversación con el grupo',
    '«¿Qué necesidad resuelven y qué les han dicho sus clientes? Vender es comercializar. Cuando el ingreso depende de tu trabajo por cuenta propia, hablamos de autoempleo. Desde ahí también puedes emprender si pruebas tu propuesta y construyes un modelo de negocio con procesos, responsabilidades y control de costos e ingresos».',
    '**Emprende UAEMéx 365 · Inspiration Days**. Antes de presentar los servicios de la DDE, pide al grupo que elija una necesidad y anote cómo va a comprobarla [1].',
    ...(detalle ? [pasos, 'Recoge en una bitácora los hallazgos anónimos, la mejora que probarán y la fecha de revisión.'] : [])
  ], 'inspiration', ['venta', 'servicio', 'estructura']);
  const mercado = /\b(muestra(?:s)? (?:de emprendimiento|emprendedora(?:s)?)|mercado(?:s)? (?:de emprendimiento|de emprendedores|emprendedor(?:es)?)|bazar(?:es)?)\b/.test(q);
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
      '**Emprende UAEMéx 365 · Bootcamp**. Retoma la validación con usuarios y compara la propuesta antes y después del ajuste [1].'
    );
    if (detalle) lineas.push('### Bitácora sugerida', '| Duda | Observación anónima | Cambio | Responsable y fecha | Cómo comprobarlo |',
      '| --- | --- | --- | --- | --- |', '| Por definir | Por registrar | Por acordar | Por acordar | Por medir |');
    return resultado(lineas, 'bootcamp', ['estructura']);
  }

  const auto = /\b(autoemple\w*|trabajo por mi cuenta|trabajo independiente|por cuenta propia|ofrezco (?:mis )?servicios|profesionista independiente|negocio depende de mi|freelance\w*)\b/.test(q);
  const sigueVenta = seguimiento && /comercializaci[oó]n/i.test(anterior) && /^(?:y |entonces )?si (?:yo (?:mism[oa] )?)?(?:(?:lo|las?|los?) )?(?:hago|preparo|revendo|compro|elaboro|fabrico|produzco|cocino|horneo)\b/.test(q);
  const vender = sigueVenta || /\b(comercializa\w*|comerzializa\w*|comerciante\w*|revend\w+|reventa|vendo|vendemos|venden|vender|ventas?|comprar para vender|costco|sams|garis)\b/.test(q);
  const concepto = /\b(que (?:es|significa|implica) (?:el |un |una |ser (?:un |una )?)?(?:emprendimiento|emprender|emprendedora?)|que (?:es|significa) (?:un |el )?modelo de negocio(?:s)?|(?:soy|somos|es|ser|considerar\w*|son) (?:un |una |ya )?emprended\w+|diferenci\w*|disting\w*|eso es emprender)\b/.test(q);
  const contraste = concepto && /\b(emprende(?:r|dor\w*)|emprendimiento|modelo de negocios?)\b/.test(q);
  const estructura = (/\bmodelo de negocios?\b/.test(q) && !compara) || /\b(estructura(?: administrativa| empresarial)?|procesos|formaliz\w+|formalidad|organizo mi negocio|construy\w* (?:un |mi )?modelo de negocios?|sostenibilidad|sustentabilidad|sostenible|sustentable|pasar (?:del? |de mi )?autoempleo|dejar de ser autoemplead\w+)\b/.test(q);
  const orientar = /\b(orient\w*|explic\w*|ensen\w*|difund\w*|promocion\w*|promover|presentar)\b/.test(q) && /\b(emprendimiento|emprender|servicios de la (?:dde|direccion)|autoempleo|comercializacion)\b/.test(q);
  const tema = /^(?:el |un )?(?:emprendimiento|emprender|modelo de negocios?|soy emprendedora?)$/.test(q);
  const retomar = seguimiento && /^(?:y |entonces |tengo clientes )?(?:si (?:yo )?(?:lo|las?|los?|trabajo|tengo|ya|hago)|como (?:empiezo|sigo|avanzo|lo hago|le hago|paso|puedo emprender|puedo pasar|pasar)|que (?:me falta|hago|sigue|debo hacer)|cual es el siguiente paso|pueden coexistir|puedo ser ambas cosas|puedo ser ambos|ambos|las dos|puedo ser las dos cosas|por donde empiezo)\b/.test(q);
  const prototipo = q === limpiar(opciones.prueba) || (seguimiento && /\b(tengo|tenemos|hicimos)\b.*\b(prototipo|producto minimo viable)\b/.test(q));
  const opcion = Object.values(opciones).some(t => limpiar(t) === q);
  const entenderVenta = vender && /\b(emprend\w*|comerciante\w*|comer[cz]ializa\w*|reventa|costco|sams|garis|galletas|vendo|revendo|negocio|que significa vender|que problema resuelve)\b/.test(q);
  if (!(auto || contraste || orientar || tema || retomar || opcion || prototipo ||
        sigueVenta || entenderVenta ||
        (estructura && (seguimiento || /\b(emprend\w+|modelo de negocios?)\b/.test(q))))) return;
  // Un encargo especializado requiere una respuesta a medida.
  if (/\b(iva|impuestos?|fiscal|sat|licencia|credito|inversion|precio|margen|promocion de ventas|publicidad|estrategia|plan de|canales de|redes sociales|calcul\w+|cuanto|que dia|donde puedo|autorizacion|reglamento|requisitos|financiamiento|abrir|permiso|ley|legal)\b/.test(q) || q.length > 340) return;

  const lineas = [inicio];
  let etapa = 'inspiration';
  let siguientes = ['venta', 'servicio', 'estructura'];
  if (prototipo) {
    lineas.push('**Prueba tu propuesta con usuarios.** Decide qué necesitas aprender antes de producir más. Observa cómo usan el prototipo y qué les impide elegirlo.',
      '**Emprende UAEMéx 365 · Bootcamp**. Contrasta lo observado con tu hipótesis y documenta un ajuste, su costo y cómo lo comprobarás [1].');
    etapa = 'bootcamp';
    siguientes = ['mercado'];
  } else if ((estructura && !compara) || (retomar && !auto && !vender)) {
    lineas.push('Un **modelo de negocio** explica a quién ayudas, qué valor ofreces, cómo lo entregas y cómo cubres los costos con tus ingresos. ' + transicion + ' [1]', '**Para construirlo**',
      '- Precisa la necesidad, el cliente y el valor que le ofreces. Comprueba esa necesidad con usuarios.',
      '- Documenta cómo entregas la solución, quién se encarga de cada tarea y qué ocurre si tú faltas.',
      '- Registra costos e ingresos. Revisa si puedes cumplir el siguiente pedido y sostener la operación.',
      '**Emprende UAEMéx 365 · Hackathon**. Acuerden las responsabilidades y preparen una primera solución. Si ya tienen prototipo, prueben un ajuste con usuarios en el Bootcamp [1].');
    etapa = 'hackathon';
    siguientes = ['prueba', 'mercado'];
  } else if (vender && !auto && !orientar && !compara) {
    const origen = sigueVenta ? 'Elaborar el producto tú mismo o comprarlo para revenderlo cambia su origen. Al venderlo sigues realizando una actividad de comercialización.' : venta;
    lineas.push('**Comercialización.** ' + origen + ' [1]', modelo,
      '**Emprende UAEMéx 365 · Inspiration Days**. ¿Qué necesidad resuelves y qué evidencia tienes? Escribe una hipótesis, habla con quienes compran y con quienes deciden no comprar, y prueba una mejora [1].');
    siguientes = ['mercado', 'estructura'];
  } else if (auto && !vender && !orientar && !compara && !/\b(emprendimiento|comercializacion)\b/.test(q)) {
    lineas.push('**Autoempleo.** ' + oficio, transicion + ' [1]',
      '**Emprende UAEMéx 365 · Hackathon**. Define el problema de tus clientes, escribe cómo prestas el servicio y organiza las tareas, los costos y los ingresos. Elige qué parte de la operación podrías repetir sin improvisar [1].');
    etapa = 'hackathon';
    siguientes = ['estructura', 'prueba'];
  } else {
    lineas.push('La Dirección de Desarrollo Empresarial (DDE) impulsa el emprendimiento. Para orientar al alumnado, distingue la actividad, la fuente de ingreso y la estructura que da continuidad al proyecto [1].',
      ...resumen,
      'El autoempleo y el emprendimiento pueden coexistir mientras construyes y pruebas esa estructura.', '**Emprende UAEMéx 365 · Inspiration Days**. Antes de presentar los servicios de la DDE, pregunta al equipo qué necesidad resuelve y qué evidencia tiene. ¿Qué describe mejor su actividad actual?');
  }
  if (detalle) lineas.push('### Cómo acompañar al equipo', pasos + ' [1]',
    '**Evidencia sugerida.** Anoten la necesidad, qué aprendieron de los usuarios, qué cambiarán, quién lo hará y en qué fecha revisarán el resultado.');
  return resultado(lineas, etapa, siguientes);
}
