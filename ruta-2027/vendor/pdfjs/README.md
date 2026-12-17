# PDF.js 6.5.438

El visor carga bajo demanda dos módulos oficiales de Mozilla PDF.js, versión 6.5.438, con licencia Apache 2.0. Se copiaron sin modificar desde [pdfjs-dist](https://www.npmjs.com/package/pdfjs-dist/v/6.5.438), directorio `legacy/build/`. Las extensiones cambian de `.mjs` a `.js` para que los servidores estáticos los entreguen como JavaScript.

Para actualizar, obtén el paquete con `npm pack pdfjs-dist@6.5.438`, sustituye ambos módulos por las versiones correspondientes de `pdf.min.mjs` y `pdf.worker.min.mjs`, conserva la licencia y revisa los estilos de la capa de texto en `../../visor.css`. Comprueba los documentos con `python tests/ruta_ue.py` desde la raíz del sitio. Los originales en PDF siguen disponibles directamente.
