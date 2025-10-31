// Colección estática empleada por la vista de "Siguiendo" para simular los
// medios a los que la persona usuaria está suscrita actualmente.
export const FOLLOWING_CHANNELS = [
  {
    id: "formula-fons",
    displayName: "Fórmula Fons",
    handle: "@FormulaFons",
    subscriberCountLabel: "345 k suscripciones",
    description:
      "Bienvenido a Fórmula Fons, tu lugar donde hablar de Fórmula 1. Aquí encontrarás actualidad y opinión con un tono desenfadado.",
    updateSummary: "Nuevos análisis cada semana",
    initials: "FF",
    avatarColor: "#f472b6",
  },
  {
    id: "farid-dieck",
    displayName: "Farid Dieck",
    handle: "@FaridDieckOficial",
    subscriberCountLabel: "12 M de suscripciones",
    description:
      "Mis amigos me dicen Fran. En este canal te invito a reflexionar y analizar la psicología cotidiana con historias y entrevistas inspiradoras.",
    updateSummary: "Publica historias cada jueves",
    initials: "FD",
    avatarColor: "#38bdf8",
  },
  {
    id: "yelisten",
    displayName: "yelisten",
    handle: "@yelisten",
    subscriberCountLabel: "198 k suscripciones",
    description:
      "Un espacio para hablar de música emergente, lanzamientos y cultura pop con el análisis directo de la comunidad y su host.",
    updateSummary: "Sesiones en vivo los fines de semana",
    initials: "YE",
    avatarColor: "#a3e635",
  },
  {
    id: "victor-abad",
    displayName: "Víctor Abad",
    handle: "@victorabadorg",
    subscriberCountLabel: "339 k suscripciones",
    description:
      "Crónica deportiva con perspectiva humana. Cobertura en pista, entrevistas exclusivas y análisis de alto rendimiento.",
    updateSummary: "Directos diarios tras cada carrera",
    initials: "VA",
    avatarColor: "#facc15",
  },
];

// Tendencias informativas relacionadas con los intereses de los medios que se están siguiendo.
export const FOLLOWING_TRENDS = [
  {
    id: "gran-premio-qatar",
    context: "En directo",
    topic: "#GranPremioQatar",
    meta: "45,6 k publicaciones",
  },
  {
    id: "ansiedad-jovenes",
    context: "Salud mental",
    topic: "Ansiedad en jóvenes",
    meta: "Historias que no puedes perderte",
  },
  {
    id: "escena-pop-latina",
    context: "Música",
    topic: "Escena pop latina",
    meta: "Los lanzamientos más comentados",
  },
];

// Fuentes sugeridas que complementan los medios que ya se siguen.
export const FOLLOWING_SUGGESTIONS = [
  {
    id: "urbetrack",
    displayName: "Urbetrack",
    handle: "@urbetrack",
    reason: "Cobertura en vivo de festivales urbanos",
    initials: "UR",
    avatarColor: "#6366f1",
  },
  {
    id: "pitwall-latam",
    displayName: "PitWall Latam",
    handle: "@pitwall_latam",
    reason: "Análisis técnico de cada gran premio",
    initials: "PL",
    avatarColor: "#fb7185",
  },
  {
    id: "conexion-mente",
    displayName: "Conexión Mente",
    handle: "@conexionmente",
    reason: "Historias reales sobre bienestar emocional",
    initials: "CM",
    avatarColor: "#22d3ee",
  },
];
