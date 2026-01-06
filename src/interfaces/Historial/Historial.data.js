import { hydrateProfileEntry } from "../../shared/data/profiles";

export const historyTabs = [
  { id: "posts", label: "Posts" },
  { id: "comentarios", label: "Comentarios" },
  { id: "directo", label: "Directo" },
  { id: "personas", label: "Personas" },
];

const hydrateThreadEntry = (entry) => ({
  ...entry,
  ...hydrateProfileEntry(entry),
});

const hydrateHistoryComment = (comment) => ({
  ...comment,
  ...hydrateProfileEntry(comment),
  replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateThreadEntry) : [],
});

const hydrateHistoryPost = (post) => ({
  ...post,
  ...hydrateProfileEntry(post),
  comments: Array.isArray(post.comments) ? post.comments.map(hydrateHistoryComment) : [],
});

const historyPostsRaw = [
  {
    id: "historial-post-1",
    displayName: "Redacción Metropolitana",
    handle: "@Metropolitana24h",
    initials: "RM",
    avatarUrl: null,
    tone: "Cobertura metropolitana",    text:
      "Actualizamos el mapa interactivo con los desvíos confirmados para el operativo de esta noche. Revisa tu barrio y planifica el regreso a casa.",
    media:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=600&q=80",
    postedAt: "2024-06-11T19:40:00-03:00",
    comments: [
      {
        id: "historial-post-1-comment-1",
        displayName: "Lucía Farías",
        handle: "@LuFarias",
        initials: "LF",
    avatarUrl: null,
        text:
          "Gracias por aclarar los desvíos calle por calle. Ayer fue imposible coordinar el regreso del equipo.",
        postedAt: "2024-06-11T19:52:00-03:00",
        likes: 28,
        dislikes: 0,
        replies: [
          {
            id: "historial-post-1-reply-1",
            displayName: "Redacción Metropolitana",
            handle: "@Metropolitana24h",
            initials: "RM",
    avatarUrl: null,
            text: "Actualizamos la capa cada 15 minutos. Si detectan un nuevo corte avisen por DM para sumarlo.",
            postedAt: "2024-06-11T19:55:00-03:00",
            likes: 6,
            dislikes: 0,
          },
        ],
      },
      {
        id: "historial-post-1-comment-2",
        displayName: "Operativo Centro",
        handle: "@OperativoCentro",
        initials: "OC",
    avatarUrl: null,
        text:
          "Coordinamos con tránsito liberar una mano adicional sobre la Av. Costanera entre las 20:00 y 22:00.",
        postedAt: "2024-06-11T19:47:00-03:00",
        likes: 15,
        dislikes: 1,
        replies: [
          {
            id: "historial-post-1-reply-2",
            displayName: "Julia Monte",
            handle: "@JuliMonte",
            initials: "JM",
    avatarUrl: null,
            text:
              "¿La guardia urbana va a señalizar el desvío alternativo hacia el bajo?",
            postedAt: "2024-06-11T19:50:00-03:00",
            likes: 3,
            dislikes: 0,
          },
        ],
      },
    ],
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
    avatarUrl: null,
    tone: "Boletín en vivo",    text:
      "El cuerpo de bomberos confirma que el incendio de depósito está controlado. Mantendrán una guardia preventiva hasta las 2:00.",
    postedAt: "2024-06-11T19:15:00-03:00",
    comments: [
      {
        id: "historial-post-2-comment-1",
        displayName: "Observatorio Vecinal",
        handle: "@ObservaBarrio",
        initials: "OV",
    avatarUrl: null,
        text:
          "En el perímetro aún se percibe humo bajo. ¿Se mantiene la recomendación de cerrar ventanas?",
        postedAt: "2024-06-11T19:28:00-03:00",
        likes: 21,
        dislikes: 0,
        replies: [
          {
            id: "historial-post-2-reply-1",
            displayName: "Alerta Ciudadana",
            handle: "@Alertaciudad",
            initials: "AC",
    avatarUrl: null,
            text: "Sí, hasta que terminen de ventilar. Defensa Civil avisará cuando se levante la alerta.",
            postedAt: "2024-06-11T19:30:00-03:00",
            likes: 5,
            dislikes: 0,
          },
        ],
      },
      {
        id: "historial-post-2-comment-2",
        displayName: "Guardia Norte",
        handle: "@GuardiaNorte",
        initials: "GN",
    avatarUrl: null,
        text:
          "Reforzamos el monitoreo en los depósitos linderos por precaución. Sin novedades por ahora.",
        postedAt: "2024-06-11T19:22:00-03:00",
        likes: 12,
        dislikes: 0,
        replies: [],
      },
    ],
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
    avatarUrl: null,
    tone: "Seguimiento en ruta",    text:
      "Los carriles reversibles del corredor norte quedan habilitados desde las 19:00. Personal de tránsito acompaña el operativo para agilizar el egreso.",
    postedAt: "2024-06-11T18:45:00-03:00",
    comments: [
      {
        id: "historial-post-3-comment-1",
        displayName: "Colectivo Barrios Conectados",
        handle: "@BarriosConecta",
        initials: "BC",
    avatarUrl: null,
        text:
          "Compartimos en los grupos barriales el mapa con los accesos peatonales habilitados.",
        postedAt: "2024-06-11T18:58:00-03:00",
        likes: 18,
        dislikes: 0,
        replies: [
          {
            id: "historial-post-3-reply-1",
            displayName: "Movilidad Hoy",
            handle: "@MovilidadHoy",
            initials: "MH",
    avatarUrl: null,
            text:
              "Excelente. Si detectan congestión en alguna bajada avisen para redirigir personal.",
            postedAt: "2024-06-11T19:02:00-03:00",
            likes: 4,
            dislikes: 0,
          },
        ],
      },
      {
        id: "historial-post-3-comment-2",
        displayName: "Lucía Farías",
        handle: "@LuFarias",
        initials: "LF",
    avatarUrl: null,
        text:
          "¿Se mantiene la frecuencia reforzada del subte hasta el cierre del operativo?",
        postedAt: "2024-06-11T18:52:00-03:00",
        likes: 9,
        dislikes: 0,
        replies: [
          {
            id: "historial-post-3-reply-2",
            displayName: "Movilidad Hoy",
            handle: "@MovilidadHoy",
            initials: "MH",
    avatarUrl: null,
            text: "Sí, confirmaron intervalos de 8 minutos hasta las 23:30.",
            postedAt: "2024-06-11T18:55:00-03:00",
            likes: 3,
            dislikes: 0,
          },
        ],
      },
    ],
    stats: {
      replies: 6,
      retweets: 21,
      likes: 158,
      dislikes: 0,
      views: 4600,
    },
  },
];

export const historyPosts = historyPostsRaw.map(hydrateHistoryPost);

const historyCommentsRaw = [
  {
    id: "historial-comment-1",
    displayName: "Lucía Farías",
    handle: "@LuFarias",
    initials: "LF",
    avatarUrl: null,
    avatarColor: "#f97316",    postedAt: "2024-06-11T19:52:00-03:00",
    text:
      "Gracias por actualizar tan rápido el parte. Los cortes en el microcentro nos complicaron ayer y esto nos salva.",
    likes: 18,
    dislikes: 0,
    relatedPostId: "historial-post-1",
    relatedCommentId: "historial-post-1-comment-1",
    relatedPost: {
      authorHandle: "@Metropolitana24h",
      text:
        "Actualizamos el mapa interactivo con los desvíos confirmados para el operativo de esta noche. Revisa tu barrio y planificá el regreso a casa.",
    },
  },
  {
    id: "historial-comment-2",
    displayName: "Observatorio Vecinal",
    handle: "@ObservaBarrio",
    initials: "OV",
    avatarUrl: null,
    avatarColor: "#0ea5e9",    postedAt: "2024-06-11T19:28:00-03:00",
    text:
      "En la zona sur seguimos con baja presión de agua. ¿Alguna cuadrilla confirmó horario de normalización?",
    likes: 12,
    dislikes: 1,
    relatedPostId: "historial-post-2",
    relatedCommentId: "historial-post-2-comment-1",
    relatedPost: {
      authorHandle: "@Alertaciudad",
      text:
        "El cuerpo de bomberos confirma que el incendio de depósito está controlado. Mantendrán una guardia preventiva hasta las 2:00.",
    },
  },
  {
    id: "historial-comment-3",
    displayName: "Elián Duarte",
    handle: "@eliduart",
    initials: "ED",
    avatarUrl: null,
    avatarColor: "#22c55e",    postedAt: "2024-06-10T20:12:00-03:00",
    text:
      "El tablero de transporte quedó increíble. Lo sumamos al mural del centro comunitario para que vecinas puedan consultarlo.",
    likes: 9,
    dislikes: 0,
    relatedPostId: "historial-post-3",
    relatedCommentId: "historial-post-3-comment-1",
    relatedPost: {
      authorHandle: "@MovilidadHoy",
      text:
        "Los carriles reversibles del corredor norte quedan habilitados desde las 19:00. Personal de tránsito acompaña el operativo para agilizar el egreso.",
    },
  },
];

export const historyComments = historyCommentsRaw.map(hydrateThreadEntry);

const historyPeopleRaw = [
  {
    id: "historial-person-1",
    displayName: "Camila Antúnez",
    handle: "@CamilaAntunez",
    initials: "CA",
    avatarUrl: null,
    bio: "Periodista en Radio Ciudad que cubre emergencias urbanas minuto a minuto.",
  },
  {
    id: "historial-person-2",
    displayName: "Sala de Situación",
    handle: "@SalaSituacion",
    initials: "SS",
    avatarUrl: null,
    bio: "Equipo municipal que coordina reportes oficiales durante contingencias.",
  },
  {
    id: "historial-person-3",
    displayName: "Colectivo Barrios Conectados",
    handle: "@BarriosConecta",
    initials: "BC",
    avatarUrl: null,
    bio: "Vecinas y vecinos que comparten avisos comunitarios y necesidades urgentes.",
  },
];

export const historyPeople = historyPeopleRaw.map(hydrateThreadEntry);

const historySourcesRaw = [
  {
    id: "fuente-monitor-ciudad",
    displayName: "Monitor Ciudad",
    handle: "@MonitorCiudad",
    initials: "MC",
    avatarUrl: null,
    description: "Alertas verificadas sobre tránsito, clima y servicios urbanos.",
  },
  {
    id: "fuente-guardia-norte",
    displayName: "Guardia Norte",
    handle: "@GuardiaNorte",
    initials: "GN",
    avatarUrl: null,
    description: "Cobertura colaborativa de vecinas sobre seguridad barrial.",
  },
  {
    id: "fuente-salud-metro",
    displayName: "Salud Metropolitana",
    handle: "@SaludMetro",
    initials: "SM",
    avatarUrl: null,
    description: "Equipo de prensa que difunde partes médicos y preventivos.",
  },
];

export const historySources = historySourcesRaw.map(hydrateThreadEntry);
