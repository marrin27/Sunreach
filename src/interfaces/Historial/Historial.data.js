export const historyTabs = [
  { id: "posts", label: "Posts" },
  { id: "comentarios", label: "Comentarios" },
  { id: "directo", label: "Directo" },
  { id: "personas", label: "Personas" },
];

export const historyPosts = [
  {
    id: "historial-post-1",
    displayName: "Redacción Metropolitana",
    handle: "@Metropolitana24h",
    initials: "RM",
    tone: "Cobertura metropolitana",
    time: "Hace 12 minutos",
    text:
      "Actualizamos el mapa interactivo con los desvíos confirmados para el operativo de esta noche. Revisa tu barrio y planifica el regreso a casa.",
    media:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=600&q=80",
    stats: {
      replies: 9,
      retweets: 31,
      likes: 214,
      dislikes: 1,
      views: 5200,
    },
  },
  {
    id: "historial-post-2",
    displayName: "Alerta Ciudadana",
    handle: "@Alertaciudad",
    initials: "AC",
    tone: "Boletín en vivo",
    time: "Hace 35 minutos",
    text:
      "El cuerpo de bomberos confirma que el incendio de depósito está controlado. Mantendrán una guardia preventiva hasta las 2:00.",
    stats: {
      replies: 14,
      retweets: 42,
      likes: 389,
      dislikes: 0,
      views: 8700,
    },
  },
  {
    id: "historial-post-3",
    displayName: "Movilidad Hoy",
    handle: "@MovilidadHoy",
    initials: "MH",
    tone: "Seguimiento en ruta",
    time: "Hace 1 hora",
    text:
      "Los carriles reversibles del corredor norte quedan habilitados desde las 19:00. Personal de tránsito acompaña el operativo para agilizar el egreso.",
    stats: {
      replies: 6,
      retweets: 21,
      likes: 158,
      dislikes: 0,
      views: 4600,
    },
  },
];

export const historyComments = [
  {
    id: "historial-comment-1",
    displayName: "Lucía Farías",
    handle: "@LuFarias",
    initials: "LF",
    avatarColor: "#f97316",
    time: "Hace 18 minutos",
    excerpt:
      "Gracias por actualizar tan rápido el parte. Los cortes en el microcentro nos complicaron ayer y esto nos salva.",
    threadTitle: "Seguimiento operativo nocturno",
    threadMeta: "Publicado por @Metropolitana24h",
  },
  {
    id: "historial-comment-2",
    displayName: "Observatorio Vecinal",
    handle: "@ObservaBarrio",
    initials: "OV",
    avatarColor: "#0ea5e9",
    time: "Hace 1 hora",
    excerpt:
      "En la zona sur seguimos con baja presión de agua. ¿Alguna cuadrilla confirmó horario de normalización?",
    threadTitle: "Reporte de servicios esenciales",
    threadMeta: "Reacción a @Alertaciudad",
  },
  {
    id: "historial-comment-3",
    displayName: "Elián Duarte",
    handle: "@eliduart",
    initials: "ED",
    avatarColor: "#22c55e",
    time: "Ayer",
    excerpt:
      "El tablero de transporte quedó increíble. Lo sumamos al mural del centro comunitario para que vecinas puedan consultarlo.",
    threadTitle: "Panel de movilidad colaborativo",
    threadMeta: "Conversación con @MovilidadHoy",
  },
];

export const historyPeople = [
  {
    id: "historial-person-1",
    displayName: "Camila Antúnez",
    handle: "@CamilaAntunez",
    initials: "CA",
    bio: "Periodista en Radio Ciudad que cubre emergencias urbanas minuto a minuto.",
  },
  {
    id: "historial-person-2",
    displayName: "Sala de Situación",
    handle: "@SalaSituacion",
    initials: "SS",
    bio: "Equipo municipal que coordina reportes oficiales durante contingencias.",
  },
  {
    id: "historial-person-3",
    displayName: "Colectivo Barrios Conectados",
    handle: "@BarriosConecta",
    initials: "BC",
    bio: "Vecinas y vecinos que comparten avisos comunitarios y necesidades urgentes.",
  },
];

export const historyTrends = [
  {
    id: "tendencia-operativo",
    context: "Actualidad",
    topic: "Operativo nocturno en el centro",
    meta: "3.1K personas comentando",
  },
  {
    id: "tendencia-servicios",
    context: "Servicios públicos",
    topic: "Plan de contingencia hídrica",
    meta: "1.8K reportes",
  },
  {
    id: "tendencia-transporte",
    context: "Movilidad",
    topic: "Refuerzos de transporte en hora pico",
    meta: "Tendencia en tu zona",
  },
];

export const historySources = [
  {
    id: "fuente-monitor-ciudad",
    displayName: "Monitor Ciudad",
    handle: "@MonitorCiudad",
    initials: "MC",
    description: "Alertas verificadas sobre tránsito, clima y servicios urbanos.",
  },
  {
    id: "fuente-guardia-norte",
    displayName: "Guardia Norte",
    handle: "@GuardiaNorte",
    initials: "GN",
    description: "Cobertura colaborativa de vecinas sobre seguridad barrial.",
  },
  {
    id: "fuente-salud-metro",
    displayName: "Salud Metropolitana",
    handle: "@SaludMetro",
    initials: "SM",
    description: "Equipo de prensa que difunde partes médicos y preventivos.",
  },
];
