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
