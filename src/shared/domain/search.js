export const SEARCH_SUGGESTION_QUICK_ACTIONS = [
  {
    id: "current-query",
    icon: "fa-magnifying-glass",
    labelTemplate: 'Buscar "{query}"',
    queryTemplate: "{query}",
  },
  {
    id: "hashtag-query",
    icon: "fa-hashtag",
    labelTemplate: "#{query}",
    queryTemplate: "#{query}",
  },
  {
    id: "profile-query",
    icon: "fa-user",
    labelTemplate: "Personas que coinciden con {query}",
    queryTemplate: "{query}",
  },
];

export const SEARCH_PEOPLE_RESULTS_DATASET = [
  {
    "handle": "@AlbaNovoa",
    "role": "Editora en Horizonte Diario",
    "bio": "Curadora de historias emergentes y responsable del boletín matutino."
  },
  {
    "handle": "@RescarzaTV",
    "role": "Corresponsal en Ruta Internacional",
    "bio": "Cubre cumbres globales con foco en verificación y contexto regional."
  },
  {
    "handle": "@InesOviedo_",
    "role": "Reportera de campo en Red Andina",
    "bio": "Relata transformaciones urbanas con enfoque en derechos ciudadanos."
  },
  {
    "handle": "@tllarena",
    "role": "Productor ejecutivo en Señal Local",
    "bio": "Coordina enlaces en directo y la verificación audiovisual en redacciones."
  },
  {
    "handle": "@LauraSantiso",
    "role": "Analista de datos en Radar Público",
    "bio": "Traduciendo datasets gubernamentales en historias aptas para el público."
  }
];


export const SEARCH_POST_RESULTS_DATASET = [
  {
    id: "noticia-movilidad-1",
    displayName: "Alba Novoa",
    handle: "@AlbaNovoa",
    initials: "AN",
    tone: "Editora en Horizonte Diario",
    postedAt: "2025-11-21T22:14:22.248558Z",
    text:
      "Coordinamos con movilidad la nueva señalización temporal para mantener despejada la vía principal durante la cumbre.",
    media:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80",
    reputation: {
      status: "veraz",
      updatedAt: "2025-11-21T22:30:00.000Z",
    },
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
    postedAt: "2025-11-21T22:10:22.248558Z",
    text:
      "Desde la sala de prensa confirman que las delegaciones coordinan traslados sostenibles para minimizar los cortes urbanos.",
    reputation: {
      status: "no-verificada",
      updatedAt: null,
    },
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
    postedAt: "2025-11-21T22:02:22.248558Z",
    text:
      "Mapeamos puntos de embarque para que vecindarios puedan anticipar desvíos y servicios especiales esta tarde.",
    reputation: {
      status: "dudosa",
      updatedAt: "2025-11-21T22:22:00.000Z",
    },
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
    postedAt: "2025-11-21T21:48:22.248558Z",
    text:
      "Publicamos tablero con tiempos de viaje estimados y capas de transporte compartido para planificar recorridos.",
    reputation: {
      status: "falsa",
      updatedAt: "2025-11-21T22:05:00.000Z",
    },
    stats: {
      replies: 5,
      retweets: 21,
      likes: 176,
      dislikes: 0,
      views: 3400,
    },
  },
];
