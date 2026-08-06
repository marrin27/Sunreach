import { getUserByHandle } from "@/features/user/repositories";

/**
 * News history fixtures used by the History repository.
 *
 * @type {Array<Object>}
 */
export const HISTORY_NEWS_DATASET = [
  {
    id: "historial-news-1",
    displayName: "Redacción Metropolitana",
    handle: "@Metropolitana24h",
    avatarUrl: null,
    tone: "Cobertura metropolitana",
    text:
      "Actualizamos el mapa interactivo con los desvíos confirmados para el operativo de esta noche. Revisa tu barrio y planifica el regreso a casa.",
    media:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=600&q=80",
    newsedAt: "2024-06-11T19:40:00-03:00",
    comments: [
      {
        id: "historial-news-1-comment-1",
        displayName: "Lucía Farías",
        handle: "@LuFarias",
        avatarUrl: null,
        text:
          "Gracias por aclarar los desvíos calle por calle. Ayer fue imposible coordinar el regreso del equipo.",
        newsedAt: "2024-06-11T19:52:00-03:00",
        likes: 28,
        dislikes: 0,
        replies: [
          {
            id: "historial-news-1-reply-1",
            displayName: "Redacción Metropolitana",
            handle: "@Metropolitana24h",
            avatarUrl: null,
            text:
              "Actualizamos la capa cada 15 minutos. Si detectan un nuevo corte avisen por DM para sumarlo.",
            newsedAt: "2024-06-11T19:55:00-03:00",
            likes: 6,
            dislikes: 0,
          },
        ],
      },
      {
        id: "historial-news-1-comment-2",
        displayName: "Operativo Centro",
        handle: "@OperativoCentro",
        avatarUrl: null,
        text:
          "Coordinamos con tránsito liberar una mano adicional sobre la Av. Costanera entre las 20:00 y 22:00.",
        newsedAt: "2024-06-11T19:47:00-03:00",
        likes: 15,
        dislikes: 1,
        replies: [
          {
            id: "historial-news-1-reply-2",
            displayName: "Julia Monte",
            handle: "@JuliMonte",
            avatarUrl: null,
            text: "¿La guardia urbana va a señalizar el desvío alternativo hacia el bajo?",
            newsedAt: "2024-06-11T19:50:00-03:00",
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
    id: "historial-news-2",
    displayName: "Alerta Ciudadana",
    handle: "@Alertaciudad",
    avatarUrl: null,
    tone: "Boletín en vivo",
    text:
      "El cuerpo de bomberos confirma que el incendio de depósito está controlado. Mantendrán una guardia preventiva hasta las 2:00.",
    newsedAt: "2024-06-11T19:15:00-03:00",
    comments: [
      {
        id: "historial-news-2-comment-1",
        displayName: "Observatorio Vecinal",
        handle: "@ObservaBarrio",
        avatarUrl: null,
        text:
          "En el perímetro aún se percibe humo bajo. ¿Se mantiene la recomendación de cerrar ventanas?",
        newsedAt: "2024-06-11T19:28:00-03:00",
        likes: 21,
        dislikes: 0,
        replies: [
          {
            id: "historial-news-2-reply-1",
            displayName: "Alerta Ciudadana",
            handle: "@Alertaciudad",
            avatarUrl: null,
            text:
              "Sí, hasta que terminen de ventilar. Defensa Civil avisará cuando se levante la alerta.",
            newsedAt: "2024-06-11T19:30:00-03:00",
            likes: 5,
            dislikes: 0,
          },
        ],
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
    id: "historial-news-3",
    displayName: "Movilidad Hoy",
    handle: "@MovilidadHoy",
    avatarUrl: null,
    tone: "Seguimiento en ruta",
    text:
      "Los carriles reversibles del corredor norte quedan habilitados desde las 19:00. Personal de tránsito acompaña el operativo para agilizar el egreso.",
    newsedAt: "2024-06-11T18:45:00-03:00",
    comments: [
      {
        id: "historial-news-3-comment-1",
        displayName: "Colectivo Barrios Conectados",
        handle: "@BarriosConecta",
        avatarUrl: null,
        text:
          "Compartimos en los grupos barriales el mapa con los accesos peatonales habilitados.",
        newsedAt: "2024-06-11T18:58:00-03:00",
        likes: 18,
        dislikes: 0,
        replies: [
          {
            id: "historial-news-3-reply-1",
            displayName: "Movilidad Hoy",
            handle: "@MovilidadHoy",
            avatarUrl: null,
            text:
              "Excelente. Si detectan congestión en alguna bajada avisen para redirigir personal.",
            newsedAt: "2024-06-11T19:02:00-03:00",
            likes: 4,
            dislikes: 0,
          },
        ],
      },
      {
        id: "historial-news-3-comment-2",
        displayName: "Lucía Farías",
        handle: "@LuFarias",
        avatarUrl: null,
        text:
          "¿Se mantiene la frecuencia reforzada del subte hasta el cierre del operativo?",
        newsedAt: "2024-06-11T18:52:00-03:00",
        likes: 9,
        dislikes: 0,
        replies: [
          {
            id: "historial-news-3-reply-2",
            displayName: "Movilidad Hoy",
            handle: "@MovilidadHoy",
            avatarUrl: null,
            text: "Sí, confirmaron intervalos de 8 minutos hasta las 23:30.",
            newsedAt: "2024-06-11T18:55:00-03:00",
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

/**
 * User history fixtures used by the History repository.
 *
 * @type {Array<Object>}
 */
export const HISTORY_PEOPLE_DATASET = [
  {
    id: "historial-person-1",
    displayName: "Camila Antúnez",
    handle: "@CamilaAntunez",
    avatarUrl: null,
    bio: "Periodista en Radio Ciudad que cubre emergencias urbanas minuto a minuto.",
  },
  {
    id: "historial-person-2",
    displayName: "Sala de Situación",
    handle: "@SalaSituacion",
    avatarUrl: null,
    bio: "Equipo municipal que coordina reportes oficiales durante contingencias.",
  },
  {
    id: "historial-person-3",
    displayName: "Colectivo Barrios Conectados",
    handle: "@BarriosConecta",
    avatarUrl: null,
    bio: "Vecinas y vecinos que comparten avisos comunitarios y necesidades urgentes.",
  },
];

/**
 * Handles of the canonical users featured as History aside sources.
 *
 * @type {Array<string>}
 */
const HISTORY_SOURCE_HANDLES = ["@MonitorCiudad"];

/**
 * Source history fixtures used by the History aside.
 *
 * Identity and bio always come straight from the canonical user repository —
 * no hand-authored copy, no fallback text. If a bio is empty, it stays
 * empty; that's a signal the docs collection needs it filled in, not
 * something to paper over here.
 *
 * @type {Array<Object>}
 */
export const HISTORY_SOURCES_DATASET = HISTORY_SOURCE_HANDLES.map((handle) => {
  const user = getUserByHandle(handle);

  return {
    id: user.id,
    displayName: user.displayName,
    handle: user.handle,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
  };
});
