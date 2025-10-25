// Colección de pestañas disponibles en la interfaz de resultados de búsqueda.
// Se mantienen en castellano para acompañar la captura de referencia.
export const searchResultTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
  { id: "personas", label: "Personas" },
];

// Listado completo de perfiles ficticios que aparecerán cuando se filtra por
// "Personas" o dentro de la sección superior de la pestaña "Top".
export const searchPeopleResults = [
  {
    id: "alba-novoa",
    name: "Alba Novoa",
    handle: "@AlbaNovoa",
    role: "Editora en Horizonte Diario",
    bio: "Curadora de historias emergentes y responsable del boletín matutino.",
  },
  {
    id: "raul-escarza",
    name: "Raúl Escarza",
    handle: "@RescarzaTV",
    role: "Corresponsal en Ruta Internacional",
    bio: "Cubre cumbres globales con foco en verificación y contexto regional.",
  },
  {
    id: "ines-oviedo",
    name: "Inés Oviedo",
    handle: "@InesOviedo_",
    role: "Reportera de campo en Red Andina",
    bio: "Relata transformaciones urbanas con enfoque en derechos ciudadanos.",
  },
  {
    id: "tomas-llarena",
    name: "Tomás Llarena",
    handle: "@tllarena",
    role: "Productor ejecutivo en Señal Local",
    bio: "Coordina enlaces en directo y la verificación audiovisual en redacciones.",
  },
  {
    id: "laura-santiso",
    name: "Laura Santiso",
    handle: "@LauraSantiso",
    role: "Analista de datos en Radar Público",
    bio: "Traduciendo datasets gubernamentales en historias aptas para el público.",
  },
];

// Publicaciones simuladas para acompañar los resultados de la búsqueda.
const baseSearchPosts = [
  {
    id: "noticia-movilidad-1",
    displayName: "Alba Novoa",
    handle: "@AlbaNovoa",
    initials: "AN",
    tone: "Editora en Horizonte Diario",
    time: "Hace 8 minutos",
    minutesAgo: 8,
    text:
      "Coordinamos con movilidad la nueva señalización temporal para mantener despejada la vía principal durante la cumbre.",
    media:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80",
    stats: {
      replies: 12,
      retweets: 48,
      likes: 286,
      dislikes: 1,
      views: 5800,
    },
  },
  {
    id: "noticia-movilidad-2",
    displayName: "Raúl Escarza",
    handle: "@RescarzaTV",
    initials: "RE",
    tone: "Corresponsal en Ruta Internacional",
    time: "Hace 12 minutos",
    minutesAgo: 12,
    text:
      "Desde la sala de prensa confirman que las delegaciones coordinan traslados sostenibles para minimizar los cortes urbanos.",
    stats: {
      replies: 7,
      retweets: 26,
      likes: 194,
      dislikes: 0,
      views: 4300,
    },
  },
  {
    id: "noticia-movilidad-3",
    displayName: "Inés Oviedo",
    handle: "@InesOviedo_",
    initials: "IO",
    tone: "Reportera de campo en Red Andina",
    time: "Hace 20 minutos",
    minutesAgo: 20,
    text:
      "Mapeamos puntos de embarque para que vecindarios puedan anticipar desvíos y servicios especiales esta tarde.",
    stats: {
      replies: 9,
      retweets: 32,
      likes: 210,
      dislikes: 0,
      views: 3900,
    },
  },
  {
    id: "noticia-movilidad-4",
    displayName: "Laura Santiso",
    handle: "@LauraSantiso",
    initials: "LS",
    tone: "Analista de datos en Radar Público",
    time: "Hace 34 minutos",
    minutesAgo: 34,
    text:
      "Publicamos tablero con tiempos de viaje estimados y capas de transporte compartido para planificar recorridos.",
    stats: {
      replies: 5,
      retweets: 21,
      likes: 176,
      dislikes: 0,
      views: 3400,
    },
  },
];

// Se reutilizan las publicaciones base pero se invierte el orden para la pestaña
// de "Recientes" simulando un feed cronológico descendente.
const recentSearchPosts = [...baseSearchPosts].sort(
  (a, b) => a.minutesAgo - b.minutesAgo
);

// Mapa final con todos los datos que la interfaz necesita según la pestaña
// seleccionada.
export const searchResultDataset = {
  top: {
    people: searchPeopleResults.slice(0, 3),
    posts: baseSearchPosts,
  },
  recientes: {
    people: [],
    posts: recentSearchPosts,
  },
  personas: {
    people: searchPeopleResults,
    posts: [],
  },
};
