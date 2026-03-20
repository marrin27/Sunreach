import { hydrateProfileEntry } from "../profiles";

const hydrateListReply = (reply) => ({
  ...reply,
  ...hydrateProfileEntry(reply),
});

const hydrateListComment = (comment) => ({
  ...comment,
  ...hydrateProfileEntry(comment),
  replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateListReply) : [],
});

const hydrateListPost = (post) => ({
  ...post,
  routeId: String(post.routeId ?? post.id),
  ...hydrateProfileEntry(post),
  comments: Array.isArray(post.comments) ? post.comments.map(hydrateListComment) : [],
});

const hydrateListEntry = (list) => ({
  ...list,
  routeId: String(list.routeId ?? list.id),
  createdBy: {
    ...list.createdBy,
    ...hydrateProfileEntry(list.createdBy),
  },
  posts: Array.isArray(list.posts) ? list.posts.map(hydrateListPost) : [],
});

const LISTS_OVERVIEW_BASE = [
  {
    id: "ver-mas-tarde",
    name: "Ver más tarde",
    description:
      "Bloc privado para guardar artículos extensos que quiero revisar con calma durante la semana.",
    visibility: "private",
    createdBy: {
      displayName: "Agenda personal",
      handle: "@agenda_personal",
      isCurrentUser: true,
    },
    posts: [
      {
        id: "post-ver-1",
        displayName: "Planificación Urbana BCN",
        handle: "@urbanaBCN",
        initials: "UB",
        avatarUrl:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-17T07:55:00Z",
        text: "Entrevista con la gerencia del distrito sobre el plan de arbolado 2030. Explican por qué retrasaron la licitación original, los cambios en el riego inteligente y el cronograma completo por barrios.",
        tags: ["urbanismo", "barcelona"],
        stats: { replies: 19, retweets: 42, likes: 265, dislikes: 4, views: 21400 },
        comments: [
          {
            id: "comment-ver-1",
            displayName: "Lucía Duque",
            handle: "@lucia_duque",
            text: "Buen resumen. Importante que aclaren el presupuesto adicional para los alcorques.",
            postedAt: "2024-04-17T08:03:00Z",
            likes: 15,
            dislikes: 0,
          },
        ],
      },
      {
        id: "post-ver-2",
        displayName: "Observatorio Energético",
        handle: "@energia_vecinal",
        initials: "EV",
        avatarUrl:
          "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T21:10:00Z",
        text: "Publicamos el informe comparativo de tarifas eléctricas para comunidades autogestionadas. Incluye escenarios de autoconsumo, baterías compartidas y recomendaciones legales actualizadas. Añadimos un anexo con calculadoras descargables y una tabla rápida para detectar penalizaciones ocultas.",
        media:
          "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80",
        tags: ["energía", "hogar"],
        stats: { replies: 8, retweets: 23, likes: 187, dislikes: 2, views: 13250 },
      },
      {
        id: "post-ver-3",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatarUrl:
          "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T18:15:00Z",
        text: "Podcast completo con las portavoces del colectivo marítimo. Explican cómo afectará la nueva normativa de pesca artesanal y qué apoyo reclaman a Puertos del Estado.",
        tags: ["podcast", "economía"],
        stats: { replies: 11, retweets: 30, likes: 203, dislikes: 1, views: 15600 },
      },
      {
        id: "post-ver-4",
        displayName: "Salud Comunitaria",
        handle: "@Salud_24h",
        initials: "SC",
        avatarUrl:
          "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T10:35:00Z",
        text: "Resumen técnico del nuevo protocolo de atención primaria para pacientes crónicos. Incluye cifras de cobertura, ratios de enfermería y la hoja de ruta de digitalización.",
        tags: ["salud", "protocolos"],
        stats: { replies: 5, retweets: 17, likes: 144, dislikes: 1, views: 9800 },
      },
      {
        id: "post-ver-5",
        displayName: "Revista Territorio",
        handle: "@territorio_analitico",
        initials: "RT",
        avatarUrl:
          "https://images.unsplash.com/photo-1471109880861-75cec67f8b68?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-14T19:40:00Z",
        text: "Crónica extensa de la asamblea ciudadana de vivienda en Zaragoza. Detalla propuestas de alquiler social, plazos para cesiones de suelo y acuerdos alcanzados con el ayuntamiento.",
        tags: ["vivienda", "zaragoza"],
        stats: { replies: 16, retweets: 44, likes: 276, dislikes: 3, views: 20110 },
      },
    ],
  },
  {
    id: "movilidad-diaria",
    name: "Movilidad diaria",
    description:
      "Recolección de avisos de tráfico, metro y bici pública para tenerlos a mano cada mañana.",
    visibility: "public",
    createdBy: {
      displayName: "Movilidad Sevilla",
      handle: "@SevillaMueve",
      isCurrentUser: false,
    },
    posts: [
      {
        id: "post-movilidad-1",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-17T06:45:00Z",
        text: "Línea 27 con retrasos de hasta 15 minutos por acumulación de viajeros en Kansas City. Refuerzo progresivo desde las 07:20 y reajuste en Plaza del Duque. Comparte también desvíos sugeridos por la policía local para quienes vayan hacia la estación de Santa Justa.",
        media:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80",
        tags: ["bus", "sevilla"],
        stats: { replies: 13, retweets: 22, likes: 158, dislikes: 1, views: 11800 },
      },
      {
        id: "post-movilidad-2",
        displayName: "DGT Andalucía",
        handle: "@DGTA_Andalucia",
        initials: "DA",
        avatarUrl:
          "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T19:20:00Z",
        text: "Accidente leve en SE-30 sentido Huelva a la altura de la salida 9. Retenciones de 4 km; equipos de conservación trabajando en carril derecho.",
        tags: ["tráfico", "andaluza"],
        stats: { replies: 18, retweets: 35, likes: 244, dislikes: 4, views: 20300 },
      },
      {
        id: "post-movilidad-3",
        displayName: "Metro de Sevilla",
        handle: "@MetroSev",
        initials: "MS",
        avatarUrl:
          "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T05:50:00Z",
        text: "Mantenimiento programado en San Bernardo este sábado de 22:00 a 06:00. Servicio con trenes cada 20 minutos y refuerzo de personal en Puerta de Jerez.",
        tags: ["metro", "servicio"],
        stats: { replies: 6, retweets: 14, likes: 110, dislikes: 0, views: 7200 },
      },
      {
        id: "post-movilidad-4",
        displayName: "Sevilla en Bici",
        handle: "@sevilla_bici",
        initials: "SB",
        avatarUrl:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T17:05:00Z",
        text: "Mapa interactivo con los nuevos cortes en el carril bici del Prado por obras del tranvía. Incluimos desvíos sugeridos y nivel estimado de congestión.",
        tags: ["bici", "obras"],
        stats: { replies: 9, retweets: 18, likes: 167, dislikes: 2, views: 9800 },
      },
      {
        id: "post-movilidad-5",
        displayName: "Taxi Al Minuto",
        handle: "@taxialminuto",
        initials: "TM",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T09:15:00Z",
        text: "Tarifas nocturnas especiales activas por la Feria. Detallamos suplementos, paradas de refuerzo y teléfonos de contacto para reservas anticipadas.",
        tags: ["taxi", "feria"],
        stats: { replies: 4, retweets: 9, likes: 73, dislikes: 0, views: 5100 },
      },
    ],
  },
  {
    id: "cultura-fin-de-semana",
    name: "Cultura fin de semana",
    description: "Eventos, exposiciones y entrevistas para revisar con calma antes del sábado.",
    visibility: "public",
    createdBy: {
      displayName: "Rita Hernández",
      handle: "@ritah_foto",
      isCurrentUser: false,
    },
    posts: [
      {
        id: "post-cultura-1",
        displayName: "Agenda Cultural",
        handle: "@AgendaCultural",
        initials: "AC",
        avatarUrl:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-17T09:30:00Z",
        text: "Inauguración de la muestra fotográfica 'Ciudades mínimas' en el Centro Cívico Alameda. El curador cuenta cómo se montaron las salas y qué piezas llegan por primera vez a Sevilla. Incluimos un mini video de montaje y una infografía sobre horarios especiales del fin de semana.",
        media:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
        tags: ["exposición", "fotografía"],
        stats: { replies: 7, retweets: 19, likes: 156, dislikes: 1, views: 9400 },
      },
      {
        id: "post-cultura-2",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatarUrl:
          "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T18:15:00Z",
        text: "Entrevista con la autora de 'Puertos invisibles'. Habla de su investigación en barrios portuarios y comparte lecturas recomendadas para el club de lectura municipal.",
        tags: ["entrevista", "radio"],
        stats: { replies: 10, retweets: 22, likes: 201, dislikes: 2, views: 13400 },
      },
      {
        id: "post-cultura-3",
        displayName: "Festival Cercano",
        handle: "@festival_cercano",
        initials: "FC",
        avatarUrl:
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T12:05:00Z",
        text: "Line up definitivo para el ciclo de conciertos en patios de Córdoba. Incluye horarios, ubicaciones y enlace para reservar pases gratuitos.",
        tags: ["música", "córdoba"],
        stats: { replies: 6, retweets: 15, likes: 138, dislikes: 1, views: 8600 },
      },
      {
        id: "post-cultura-4",
        displayName: "Teatro Encuentro",
        handle: "@teatro_encuentro",
        initials: "TE",
        avatarUrl:
          "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T11:20:00Z",
        text: "Reseña con spoilers controlados de la obra 'Las que regresan'. Analiza puesta en escena, escenografía y recepción del público en su estreno.",
        tags: ["teatro", "reseña"],
        stats: { replies: 9, retweets: 16, likes: 173, dislikes: 0, views: 10200 },
      },
    ],
  },
  {
    id: "emergencias-locales",
    name: "Emergencias locales",
    description:
      "Alertas de protección civil y reportes cruzados entre bomberos, policía y vecinos verificadores.",
    visibility: "public",
    createdBy: {
      displayName: "Centro Cívico Alameda",
      handle: "@civico_alameda",
      isCurrentUser: false,
    },
    posts: [
      {
        id: "post-emergencias-1",
        displayName: "Bomberos Sevilla",
        handle: "@BomberosSevilla",
        initials: "BS",
        avatarUrl:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-17T05:40:00Z",
        text: "Intervención en nave industrial del Polígono Navisa. Se controló un conato en cámara de pinturas y se ventila el recinto durante 30 minutos.",
        tags: ["bomberos", "sevilla"],
        stats: { replies: 12, retweets: 28, likes: 190, dislikes: 1, views: 12040 },
      },
      {
        id: "post-emergencias-2",
        displayName: "Protección Civil",
        handle: "@PCSevilla",
        initials: "PC",
        avatarUrl:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T22:10:00Z",
        text: "Simulacro nocturno en el entorno del río. Se probaron sirenas, mensajes push y coordinación con centros cívicos. Compartimos checklist completo.",
        tags: ["protección", "simulacro"],
        stats: { replies: 4, retweets: 14, likes: 132, dislikes: 0, views: 6500 },
      },
      {
        id: "post-emergencias-3",
        displayName: "Red Vecinal Macarena",
        handle: "@red_maca",
        initials: "RM",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T16:25:00Z",
        text: "Vecinas reportan apagón parcial en León XIII. Señalamos comercios afectados y pasos alternativos para personas dependientes.",
        tags: ["apagon", "macarena"],
        stats: { replies: 6, retweets: 10, likes: 97, dislikes: 0, views: 5300 },
      },
      {
        id: "post-emergencias-4",
        displayName: "Emergencias 112",
        handle: "@Emergencias112",
        initials: "E1",
        avatarUrl:
          "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T14:50:00Z",
        text: "Riesgo amarillo por vientos en litoral onubense. Avisamos a cofradías que viajan para programar descansos y rutas alternativas.",
        tags: ["alerta", "tiempo"],
        stats: { replies: 3, retweets: 8, likes: 80, dislikes: 0, views: 4200 },
      },
    ],
  },
  {
    id: "seguimiento-investigaciones",
    name: "Seguimiento investigaciones",
    description:
      "Dossier con reportajes en curso que necesito revisar y contrastar con otras fuentes.",
    visibility: "public",
    createdBy: {
      displayName: "Marcos Vidal",
      handle: "@marcosvidal",
      isCurrentUser: false,
    },
    posts: [
      {
        id: "post-investigacion-1",
        displayName: "Diario Frontera",
        handle: "@DiarioFrontera",
        initials: "DF",
        avatarUrl:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-17T08:05:00Z",
        text: "Primera entrega de la investigación sobre transporte escolar subcontratado. Analiza expedientes, multas y declaraciones de las empresas sancionadas.",
        tags: ["educación", "investigación"],
        stats: { replies: 14, retweets: 31, likes: 221, dislikes: 2, views: 17600 },
      },
      {
        id: "post-investigacion-2",
        displayName: "Data Pública",
        handle: "@datapublica",
        initials: "DP",
        avatarUrl:
          "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T20:40:00Z",
        text: "Mapa interactivo con los contratos de mantenimiento urbano adjudicados desde 2019. Permite filtrar por distrito, importe y empresa responsable.",
        tags: ["datos", "contratación"],
        stats: { replies: 9, retweets: 29, likes: 198, dislikes: 1, views: 14980 },
      },
      {
        id: "post-investigacion-3",
        displayName: "Revista Ágora",
        handle: "@RevistaAgora",
        initials: "RA",
        avatarUrl:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-16T13:25:00Z",
        text: "Crónica de tribunales sobre el caso cooperativas. Incluye cronología, actores implicados y próximos hitos judiciales.",
        tags: ["tribunales", "economía"],
        stats: { replies: 5, retweets: 12, likes: 120, dislikes: 0, views: 7800 },
      },
      {
        id: "post-investigacion-4",
        displayName: "La Mira Vecinal",
        handle: "@lamiravecinal",
        initials: "MV",
        avatarUrl:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T23:10:00Z",
        text: "Segunda parte del reportaje sobre abastecimiento de agua. Explican cómo se priorizan los cortes programados y ofrecen documentos en PDF descargables.",
        tags: ["agua", "servicios"],
        stats: { replies: 7, retweets: 18, likes: 167, dislikes: 1, views: 9800 },
      },
      {
        id: "post-investigacion-5",
        displayName: "Observatorio Digital",
        handle: "@ob_digital",
        initials: "OD",
        avatarUrl:
          "https://images.unsplash.com/photo-1471109880861-75cec67f8b68?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-04-15T16:30:00Z",
        text: "Entrevista con especialistas en ciberseguridad municipal. Revisan contratos, brechas recientes y protocolos recomendados para ayuntamientos medianos.",
        tags: ["ciberseguridad", "municipios"],
        stats: { replies: 10, retweets: 21, likes: 188, dislikes: 1, views: 11300 },
      },
    ],
  },
];

export const LISTS_OVERVIEW = LISTS_OVERVIEW_BASE.map(hydrateListEntry);

export const LISTS_FEATURED_SOURCES = [
  {
    id: "listas-renovables",
    displayName: "Radar vecinal",
    handle: "@radar_vecinal",
    initials: "RV",
    description:
      "Alertas de movilidad y avisos cívicos que se sincronizan con tus listas prioritarias.",
    avatarUrl:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "listas-cultura",
    displayName: "Agenda colaborativa",
    handle: "@agenda_comunitaria",
    initials: "AC",
    description:
      "Eventos confirmados por la comunidad para que completes listas temáticas sin buscarlos de nuevo.",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "listas-servicios",
    displayName: "Señal Urbana",
    handle: "@senal_urbana",
    initials: "SU",
    description:
      "Resúmenes diarios de servicios municipales listos para guardar en 'Ver más tarde'.",
    avatarUrl:
      "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=200&q=80",
  },
];
