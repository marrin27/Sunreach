/**
 * Spanish locale namespace for `media`.
 *
 * @type {Record<string, unknown>}
 */
const media = {
  openVideoLabel: "Abrir video",
  viewerLabel: "Visor multimedia de la publicación",
  mediaViewerLabel: "Visor multimedia de la publicación",
  openEnlargedLabel: "Abrir imagen ampliada",
  openImageLabel: "Abrir imagen ampliada",
  previousContent: "Contenido anterior",
  nextContent: "Contenido siguiente",
  detailCommentsAria: "Detalle y comentarios de la publicación",
  videoProgressBar: "Barra de progreso del video",
  noGraphicContent: "No hay contenido gráfico disponible.",
  resetCropLabel: "Restablecer recorte",
  zoomLabel: "Zoom de la imagen",
  discardChangesLabel: "Descartar ajustes",
  settingsLabel: "Configuración",
  volumeControlLabel: "Control de volumen",
  videoSettingsUnavailableLabel: "Configuración del video (no disponible)",
  errors: {
    readImage: "No se pudo leer la imagen",
    readVideo: "No se pudo leer el video",
  },
  validation: {
    defaultFileName: "El archivo",
    imageLabel: "imagen",
    videoLabel: "video",
    format: "{{name}} no es un {{mediaLabel}} permitido.",
    sizeMin: "{{name}} está por debajo del peso mínimo.",
    sizeMax: "{{name}} supera el peso máximo permitido.",
    ratio: "{{name}} no respeta las relaciones de aspecto permitidas.",
    resolutionMin: "{{name}} no alcanza la resolución mínima.",
    durationMax: "{{name}} supera la duración máxima.",
    default: "{{name}} no cumple con los requisitos.",
  },
};

export default media;
