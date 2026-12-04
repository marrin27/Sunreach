/**
 * Spanish locale namespace for `composer`.
 *
 * @type {Record<string, unknown>}
 */
const composer = {
  pollPendingEndpoint: "Las encuestas están aún en desarrollo: el endpoint del backend todavía no está disponible.",
  createNewsTitle: "Crear publicación",
  editNewsTitle: "Editar publicación",
  editOpinionTitle: "Editar opinión",
  addNewsAriaLabel: "Crear publicación",
  multipleAnswer: "Respuesta múltiple",
  optionNumber: "Opción {{number}}",
  durationDays: "Duración (días)",
  addMedia: "Añadir imagen o vídeo",
  addLink: "Añadir enlace",
  attachmentsRequired: "Añade al menos un recurso multimedia o un enlace.",
  attachmentsRequiredError:
    "Añade al menos un recurso multimedia o un enlace. Este campo no puede quedar vacío.",
  opinionFormat: "Formato de opinión",
  addPageTitle: "Añade una nueva página a esta noticia",
  addPage: "Añadir página",
  publishing: "Publicando...",
  publish: "Publicar",
  audience: "A quién va dirigido",
  allAudiences: "Todas",
  pageLabel: "Página {{number}}",
  deletePage: "Eliminar página",
  whatsHappening: "¿Qué está pasando?",
  describeNewsRequired: "Describe la noticia. Este campo no puede quedar vacío.",
  topicPlaceholder: "Escribe la temática...",
  removeTopic: "Quitar temática",
  editTopicAria: "Haz clic para editar la temática",
  linkPlaceholder: "Pega aquí el enlace...",
  editTopicOptional: "Editar temática (opcional)",
  addTopicOptional: "Añadir temática (opcional)",
  openLabel: "Abrir compositor de posts",
  selectCropLabel: "Seleccionar recorte",
  removeFileLabel: "Quitar archivo",
  removeLinkLabel: "Quitar enlace",
  addOptionLabel: "Añadir opción",
  attachMediaLabel: "Adjuntar multimedia",
  crop: {
    square: "Recorte cuadrado (1:1)",
    portrait: "Recorte vertical (4:5)",
    landscape: "Recorte horizontal (16:9)",
  },
  opinionTypes: {
    default: "Sin formato",
    ama: "AMA",
    debate: "Debate",
    poll: "Encuesta",
  },
};

export default composer;
