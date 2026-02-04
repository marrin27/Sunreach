import { getProfileByHandle, normalizeProfileHandle } from "./profiles";

const BASE_OPINION_COMMENTS = [
  {
    id: "comment-1",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarUrl: null,
    text:
      "Podemos agregar un canal dedicado para consolidar evidencias y evitar duplicidades. Propongo etiquetar cada aporte con la fuente principal.",
    postedAt: "2024-10-07T09:10:00.000Z",
    likes: 18,
    dislikes: 1,
    positionId: "a-favor",
    attachments: {
      media: [
        {
          url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80",
          alt: "Cruce urbano con semáforos encendidos.",
        },
        {
          url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
          alt: "Grifo de agua con gotas en primer plano.",
        },
      ],
    },
    replies: [
      {
        id: "reply-1",
        displayName: "Tu Redacción",
        handle: "@tu_redaccion",
        initials: "TR",
        avatarUrl: null,
        text:
          "De acuerdo, podríamos empezar con un formulario único y un protocolo rápido de validación antes de publicar.",
        postedAt: "2024-10-07T10:02:00.000Z",
        likes: 6,
        dislikes: 0,
        positionId: "a-favor",
        attachments: {
          links: [
            {
              url: "https://www.itu.int/en/ITU-D/Emergency-Telecommunications",
              title: "Protocolos de coordinación en emergencias",
              image:
                "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80",
              imageAlt: "Persona revisando informes en una mesa de trabajo.",
              siteName: "itu.int",
            },
          ],
        },
        replies: [],
      },
    ],
  },
  {
    id: "comment-2",
    displayName: "RadioCosta",
    handle: "@RadioCosta",
    initials: "R",
    avatarUrl: null,
    text:
      "Necesitamos priorizar zonas con mayor densidad y definir responsables por turno para evitar huecos.",
    postedAt: "2024-10-06T18:25:00.000Z",
    likes: 9,
    dislikes: 0,
    positionId: "en-contra",
    attachments: {
      links: [
        {
          url: "https://www.who.int/health-topics/emergencies",
          title: "Gestión de emergencias urbanas",
          image:
            "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
          imageAlt: "Equipo coordinando respuestas en una sala de crisis.",
          siteName: "who.int",
        },
      ],
    },
    replies: [],
  },
  {
    id: "comment-3",
    displayName: "Bilbao Vigilante",
    handle: "@BilbaoVigilante",
    initials: "BV",
    avatarUrl: null,
    text:
      "Si acordamos un checklist mínimo, podemos reducir falsas alarmas sin frenar reportes urgentes.",
    postedAt: "2024-10-05T07:15:00.000Z",
    likes: 12,
    dislikes: 2,
    positionId: "neutral",
    attachments: {
      media: [
        {
          url: "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=900&q=80",
          alt: "Mapa urbano con marcadores de incidencia.",
        },
        {
          url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80",
          alt: "Escenario con luces de evento cultural.",
        },
        {
          url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
          alt: "Campo deportivo iluminado al atardecer.",
        },
        {
          url: "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=900&q=80",
          alt: "Bloques de viviendas en un barrio urbano.",
        },
      ],
    },
    replies: [
      {
        id: "reply-2",
        displayName: "Sevilla Mueve",
        handle: "@SevillaMueve",
        initials: "SM",
        avatarUrl: null,
        text:
          "Me apunto a redactar el primer borrador del checklist con ejemplos reales.",
        postedAt: "2024-10-05T08:00:00.000Z",
        likes: 4,
        dislikes: 0,
        positionId: "neutral",
        attachments: {
          media: [
            {
              url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80",
              alt: "Mesa con documentos durante una investigación.",
            },
          ],
        },
        replies: [],
      },
    ],
  },
];

const BASE_POLL_COMMENTS = [
  {
    id: "comment-1",
    displayName: "Sevilla Mueve",
    handle: "@SevillaMueve",
    initials: "SM",
    avatarUrl: null,
    text:
      "Yo votaría por mantener el resumen diario, porque ayuda a consolidar lo urgente.",
    postedAt: "2024-10-08T09:10:00.000Z",
    likes: 14,
    dislikes: 1,
    replies: [],
  },
  {
    id: "comment-2",
    displayName: "Bilbao Vigilante",
    handle: "@BilbaoVigilante",
    initials: "BV",
    avatarUrl: null,
    text:
      "Me inclino por la opción semanal, así podemos validar mejor los datos antes de publicar.",
    postedAt: "2024-10-08T08:30:00.000Z",
    likes: 9,
    dislikes: 0,
    replies: [],
  },
  {
    id: "comment-3",
    displayName: "RadioCosta",
    handle: "@RadioCosta",
    initials: "RC",
    avatarUrl: null,
    text:
      "La opción mixta permitiría reaccionar rápido sin saturar a la audiencia.",
    postedAt: "2024-10-08T07:55:00.000Z",
    likes: 6,
    dislikes: 0,
    replies: [],
  },
];

const BASE_AMA_COMMENTS = [
  {
    id: "question-1",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarUrl: null,
    text:
      "¿Qué protocolo vas a usar para validar reportes en tiempo real sin duplicar alertas?",
    postedAt: "2024-10-09T08:20:00.000Z",
    likes: 26,
    dislikes: 1,
    replies: [],
  },
  {
    id: "question-2",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
    avatarUrl: null,
    text:
      "¿Cómo coordinarás los turnos nocturnos cuando haya incidencias simultáneas?",
    postedAt: "2024-10-09T08:42:00.000Z",
    likes: 18,
    dislikes: 0,
    replies: [],
  },
  {
    id: "question-3",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
    avatarUrl: null,
    text:
      "¿Puedes compartir un ejemplo de flujo ideal para publicar una alerta verificada?",
    postedAt: "2024-10-09T09:05:00.000Z",
    likes: 32,
    dislikes: 2,
    replies: [],
  },
  {
    id: "question-4",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    initials: "AB",
    avatarUrl: null,
    text:
      "¿Qué herramientas recomiendas para mapear fuentes locales sin perder calidad?",
    postedAt: "2024-10-09T09:15:00.000Z",
    likes: 14,
    dislikes: 1,
    replies: [],
  },
];

const DEFAULT_OPINION_POSITIONS = [
  { id: "a-favor", label: "A favor" },
  { id: "en-contra", label: "En contra" },
  { id: "neutral", label: "Neutral" },
];

const DEFAULT_OPINION_CONCLUSIONS = [
  "Alinear las fuentes antes de publicar.",
  "Definir responsables por turno para validar incidencias.",
];

const buildOpinionComments = (opinionId) =>
  BASE_OPINION_COMMENTS.map((comment) => ({
    ...comment,
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

const buildPollComments = (opinionId) =>
  BASE_POLL_COMMENTS.map((comment) => ({
    ...comment,
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

const buildAmaComments = (opinionId) =>
  BASE_AMA_COMMENTS.map((comment) => ({
    ...comment,
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

const OPINIONS_BASE = [
  {
    id: "opinion-alertas-001",
    forumId: "foro-alertas-urbanas",
    title: "Semáforos inteligentes en el eje norte",
    context:
      "Se propone coordinar la instalación de sensores en semáforos para reducir tiempos de espera durante emergencias. Compartamos reportes de congestión y datos de tiempos actuales para ajustar la propuesta.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-05T08:45:00.000Z",
    status: "active",
    participantCount: 186,
    media: [],
    links: [
      {
        url: "https://www.madrid.es/portal/site/munimadrid",
        title: "Plan municipal de movilidad 2030",
        image:
          "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
        imageAlt: "Cruce urbano con semáforos encendidos en la noche.",
        siteName: "madrid.es",
      },
    ],
  },
  {
    id: "opinion-alertas-002",
    forumId: "foro-alertas-urbanas",
    title: "Protocolos rápidos para cortes de agua",
    context:
      "Necesitamos definir mensajes coordinados cuando haya cortes inesperados. Propongo un repositorio de avisos verificados y un canal único de alertas vecinales.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-09-26T13:10:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [
      {
        url: "https://www.un.org/es/waterforlife",
        title: "Decenio Internacional para la Acción «Agua para la Vida»",
        image:
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
        imageAlt: "Grifo de agua con gotas en primer plano.",
        siteName: "un.org",
      },
    ],
  },
  {
    id: "opinion-alertas-003",
    forumId: "foro-alertas-urbanas",
    title: "Mapa colaborativo de incidencias nocturnas",
    context:
      "El mapa actual no refleja reportes de madrugada. Compartamos patrones y puntos críticos para reforzar cobertura y verificación.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-10-01T06:20:00.000Z",
    status: "active",
    participantCount: 94,
    media: [
      {
        url: "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=1200&q=80",
        alt: "Mapa urbano iluminado en una mesa de trabajo.",
      },
      {
        type: "video",
        url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
        poster:
          "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    links: [],
  },
  {
    id: "opinion-alertas-007",
    forumId: "foro-alertas-urbanas",
    title: "¿Cómo priorizamos los reportes urgentes?",
    context:
      "Necesitamos acordar un criterio único para decidir qué alertas salen primero en el canal principal.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-08T12:05:00.000Z",
    status: "active",
    participantCount: 128,
    media: [],
    links: [],
    poll: {
      allowMultiple: false,
      endsAt: "2026-12-05T12:00:00.000Z",
      options: [
        { id: "impacto", label: "Impacto inmediato en servicios", votes: 36 },
        { id: "poblacion", label: "Número estimado de afectados", votes: 58 },
        { id: "verificacion", label: "Nivel de verificación disponible", votes: 44 },
      ],
    },
  },
  {
    id: "opinion-alertas-008",
    forumId: "foro-alertas-urbanas",
    title: "AMA: Coordinación de alertas metropolitanas",
    context:
      "Hoy respondo preguntas sobre cómo estamos organizando las coberturas simultáneas y la verificación de alertas en tiempo real.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-09T11:45:00.000Z",
    status: "active",
    participantCount: 214,
    media: [
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
        alt: "Centro de control urbano con pantallas de monitoreo.",
      },
    ],
    links: [],
    format: "ama",
    amaQuestions: [
      {
        id: "question-1",
        answer: {
          text:
            "Estamos priorizando un checklist único con verificación cruzada y un tablero compartido para evitar duplicidades antes de publicar.",
          postedAt: "2024-10-09T12:30:00.000Z",
          attachments: {
            links: [
              {
                url: "https://www.itu.int/en/ITU-D/Emergency-Telecommunications",
                title: "Protocolos de coordinación en emergencias",
                image:
                  "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80",
                imageAlt: "Persona revisando informes en una mesa de trabajo.",
                siteName: "itu.int",
              },
            ],
          },
        },
      },
      {
        id: "question-2",
        answer: null,
      },
      {
        id: "question-3",
        answer: {
          text:
            "El flujo ideal parte de un reporte ciudadano, validación rápida con una fuente oficial y publicación con un hilo de seguimiento visible.",
          postedAt: "2024-10-09T12:55:00.000Z",
          attachments: {
            media: [
              {
                url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80",
                alt: "Pantallas de monitoreo en una sala de control.",
              },
            ],
          },
        },
      },
    ],
  },
  {
    id: "opinion-alertas-009",
    forumId: "foro-alertas-urbanas",
    context:
      "Centralizamos actualizaciones rápidas sobre incidencias menores para evitar duplicidades en el canal principal.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-09T13:10:00.000Z",
    status: "active",
    participantCount: 73,
    media: [],
    links: [],
    format: "default",
  },
  {
    id: "opinion-alertas-004",
    forumId: "foro-alertas-urbanas",
    title: "Verificación de avisos en transporte público",
    context:
      "Se han registrado retrasos sin confirmación oficial. ¿Cómo unificar fuentes para confirmar y evitar duplicados?",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-18T17:40:00.000Z",
    status: "active",
    participantCount: 132,
    media: [],
    links: [
      {
        url: "https://www.renfe.com/es/es/grupo-renfe/comunicacion",
        label: "Centro de comunicación de transporte",
      },
    ],
  },
  {
    id: "opinion-alertas-005",
    forumId: "foro-alertas-urbanas",
    title: "Alertas vecinales con criterios mínimos",
    context:
      "Se sugiere un checklist rápido antes de publicar una alerta. Revisemos criterios para no saturar el canal.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-12T09:05:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-alertas-006",
    forumId: "foro-alertas-urbanas",
    title: "Cobertura de emergencias en barrios periféricos",
    context:
      "Las alertas llegan tarde en zonas periféricas. Compartan turnos y recursos para cubrir estas áreas con mayor rapidez.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-10-08T11:30:00.000Z",
    status: "active",
    participantCount: 201,
    media: [
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        alt: "Nubes densas sobre la ciudad.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-economia-001",
    forumId: "foro-economia-diaria",
    title: "Comparativa de tarifas eléctricas por barrio",
    context:
      "Reunamos datos de facturas para entender la variación de tarifas. Solo compartiremos rangos para respetar la privacidad.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-03T14:15:00.000Z",
    status: "active",
    participantCount: 158,
    media: [
      {
        url: "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=1200&q=80",
        alt: "Persona revisando gráficos económicos en una tableta.",
      },
      {
        url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
        alt: "Mesa con documentos económicos y portátiles.",
      },
    ],
    links: [
      {
        url: "https://www.cnmc.es/energia",
        label: "Datos públicos de energía",
      },
    ],
  },
  {
    id: "opinion-economia-002",
    forumId: "foro-economia-diaria",
    title: "Seguimiento del IPC semanal en supermercados",
    context:
      "Necesitamos un tablero común para registrar cambios de precio en productos básicos. Propongo una lista de 12 productos y rotación semanal.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-29T10:20:00.000Z",
    status: "active",
    participantCount: 92,
    media: [],
    links: [
      {
        url: "https://www.ine.es/prensa/ipc_tabla.htm",
        label: "Referencias del IPC",
      },
    ],
  },
  {
    id: "opinion-economia-003",
    forumId: "foro-economia-diaria",
    title: "Tarjetas de transporte y gasto mensual",
    context:
      "Analicemos el impacto del transporte en el gasto familiar. Recojamos datos anónimos y estrategias de ahorro.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-15T19:05:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-economia-004",
    forumId: "foro-economia-diaria",
    title: "Consumo responsable en comunidades escolares",
    context:
      "Se propone un kit de compras básicas para comedores escolares. Compartamos proveedores locales y métricas de ahorro.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-10-07T12:45:00.000Z",
    status: "active",
    participantCount: 77,
    media: [
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
        alt: "Cruce urbano con tráfico moderado.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-economia-005",
    forumId: "foro-economia-diaria",
    title: "Inventario abierto de precios del gas",
    context:
      "Tenemos discrepancias entre provincias. Centralicemos comprobaciones y fuentes para mantener transparencia.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-02T08:10:00.000Z",
    status: "active",
    participantCount: 134,
    media: [],
    links: [
      {
        url: "https://www.miteco.gob.es/es/energia/",
        label: "Observatorio de energía",
      },
    ],
  },
  {
    id: "opinion-economia-006",
    forumId: "foro-economia-diaria",
    title: "Encuestas rápidas sobre ahorro en barrios",
    context:
      "Se propone un formato de encuesta de 4 preguntas para identificar prioridades de ahorro en hogares vulnerables.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-20T16:00:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-clima-001",
    forumId: "foro-clima-alertas",
    title: "Rutas seguras ante lluvias intensas",
    context:
      "Necesitamos mapear rutas peatonales seguras para lluvias severas. Compartan fotos y puntos de evacuación usados.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-06T07:35:00.000Z",
    status: "active",
    participantCount: 213,
    media: [
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        alt: "Tormenta sobre la costa.",
      },
      {
        url: "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=1200&q=80",
        alt: "Mapa urbano con rutas marcadas.",
      },
    ],
    links: [
      {
        url: "https://www.aemet.es/es/portada",
        label: "Alertas meteorológicas oficiales",
      },
    ],
  },
  {
    id: "opinion-clima-002",
    forumId: "foro-clima-alertas",
    title: "Coordinación de refugios temporales",
    context:
      "Se requiere un inventario actualizado de refugios disponibles y su capacidad real durante emergencias.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-30T18:50:00.000Z",
    status: "active",
    participantCount: 129,
    media: [],
    links: [
      {
        url: "https://www.proteccioncivil.es/",
        label: "Protección Civil",
      },
    ],
  },
  {
    id: "opinion-clima-003",
    forumId: "foro-clima-alertas",
    title: "Registro de daños en infraestructuras",
    context:
      "Necesitamos recopilar reportes estructurados de daños tras tormentas para acelerar las reparaciones.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-09-22T15:15:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-clima-004",
    forumId: "foro-clima-alertas",
    title: "Sensores ciudadanos de viento",
    context:
      "¿Podemos coordinar sensores de viento comunitarios? Compartamos modelos de bajo coste y protocolos de reporte.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-10-04T09:00:00.000Z",
    status: "active",
    participantCount: 87,
    media: [
      {
        url: "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80",
        alt: "Viviendas en una zona urbana bajo cielo nublado.",
      },
      {
        type: "video",
        url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
        poster:
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    links: [],
  },
  {
    id: "opinion-clima-005",
    forumId: "foro-clima-alertas",
    title: "Reportes ciudadanos en apps de emergencia",
    context:
      "Proponemos un formato estándar para reportes en apps comunitarias. Necesitamos consensuar etiquetas comunes.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-08T19:40:00.000Z",
    status: "active",
    participantCount: 166,
    media: [],
    links: [],
  },
  {
    id: "opinion-clima-006",
    forumId: "foro-clima-alertas",
    title: "Monitoreo de ríos y cauces",
    context:
      "Recopilemos niveles de cauce y puntos críticos antes de cada episodio de lluvia intensa.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-27T05:55:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-movilidad-001",
    forumId: "foro-movilidad-urbana",
    title: "Carriles temporales para buses en hora punta",
    context:
      "Se evalúa habilitar carriles temporales para buses en las avenidas principales. Necesitamos datos de flujo por tramo.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-10-02T07:25:00.000Z",
    status: "active",
    participantCount: 142,
    media: [],
    links: [
      {
        url: "https://www.dgt.es/",
        label: "Datos de movilidad",
      },
    ],
  },
  {
    id: "opinion-movilidad-002",
    forumId: "foro-movilidad-urbana",
    title: "Paradas accesibles para personas mayores",
    context:
      "Compilamos ubicaciones de paradas con poca accesibilidad. Necesitamos fotos y tiempos estimados de intervención.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-09-24T11:10:00.000Z",
    status: "active",
    participantCount: 68,
    media: [
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
        alt: "Vía urbana con señalización de transporte.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-movilidad-003",
    forumId: "foro-movilidad-urbana",
    title: "Integración de bicicletas públicas",
    context:
      "¿Cómo conectar estaciones de bicicleta pública con nodos de metro? Compartamos datos de demanda.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-16T13:35:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-movilidad-004",
    forumId: "foro-movilidad-urbana",
    title: "Plan de desvíos por obras",
    context:
      "Se reconfigurarán tres calles principales. Necesitamos validar alternativas y señalizaciones temporales.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-09T08:05:00.000Z",
    status: "active",
    participantCount: 115,
    media: [],
    links: [
      {
        url: "https://www.madrid.es/portal/site/munimadrid",
        label: "Avisos de obras",
      },
    ],
  },
  {
    id: "opinion-movilidad-005",
    forumId: "foro-movilidad-urbana",
    title: "Rutas escolares seguras",
    context:
      "Propuesta de rutas seguras para centros educativos. Compartamos puntos críticos y recomendaciones.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-10-01T12:00:00.000Z",
    status: "active",
    participantCount: 81,
    media: [
      {
        url: "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=1200&q=80",
        alt: "Mapa urbano con rutas marcadas.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-movilidad-006",
    forumId: "foro-movilidad-urbana",
    title: "Impacto del tráfico en contaminación",
    context:
      "Necesitamos correlacionar datos de tráfico con mediciones de calidad del aire. Se buscan estaciones ciudadanas.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-09-19T18:30:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-internacional-001",
    forumId: "foro-internacional-escala",
    title: "Seguimiento de acuerdos de energía limpia",
    context:
      "Compartamos resúmenes verificables de los acuerdos internacionales recientes y sus implicaciones locales.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-06T10:45:00.000Z",
    status: "active",
    participantCount: 173,
    media: [
      {
        url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
        alt: "Sala de conferencias con delegaciones.",
      },
    ],
    links: [
      {
        url: "https://www.un.org/es/climatechange",
        label: "Panel sobre cambio climático",
      },
    ],
  },
  {
    id: "opinion-internacional-002",
    forumId: "foro-internacional-escala",
    title: "Cobertura de cumbres multilaterales",
    context:
      "Necesitamos un tablero de cronogramas y compromisos de las próximas cumbres multilaterales.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-23T14:25:00.000Z",
    status: "active",
    participantCount: 96,
    media: [],
    links: [],
  },
  {
    id: "opinion-internacional-003",
    forumId: "foro-internacional-escala",
    title: "Fuentes para verificación de datos geopolíticos",
    context:
      "Lista compartida de fuentes fiables para validar datos geopolíticos en tiempo real.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-14T09:50:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [
      {
        url: "https://www.oecd.org/",
        label: "Datos OCDE",
      },
    ],
  },
  {
    id: "opinion-internacional-004",
    forumId: "foro-internacional-escala",
    title: "Alertas humanitarias coordinadas",
    context:
      "Necesitamos un protocolo de alerta rápida para crisis humanitarias. Compartamos contactos y criterios.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-07T18:05:00.000Z",
    status: "active",
    participantCount: 142,
    media: [],
    links: [
      {
        url: "https://reliefweb.int/",
        label: "ReliefWeb",
      },
    ],
  },
  {
    id: "opinion-internacional-005",
    forumId: "foro-internacional-escala",
    title: "Calendario de elecciones internacionales",
    context:
      "Se requiere un calendario actualizado con hitos electorales relevantes en Europa y LATAM.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-01T07:10:00.000Z",
    status: "active",
    participantCount: 88,
    media: [],
    links: [],
  },
  {
    id: "opinion-internacional-006",
    forumId: "foro-internacional-escala",
    title: "Análisis de impactos en comercio",
    context:
      "Debatamos impactos en comercio local tras nuevas regulaciones internacionales. Necesitamos cifras y casos.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-21T12:00:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-barrios-001",
    forumId: "foro-barrios-seguros",
    title: "Coordinación de patrullajes vecinales",
    context:
      "Propongo un calendario común para patrullajes voluntarios y coordinación con fuerzas de seguridad.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-10-05T21:00:00.000Z",
    status: "active",
    participantCount: 103,
    media: [],
    links: [],
  },
  {
    id: "opinion-barrios-002",
    forumId: "foro-barrios-seguros",
    title: "Canales de alerta para personas mayores",
    context:
      "Necesitamos definir canales de alerta específicos para personas mayores que viven solas.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-09-28T08:25:00.000Z",
    status: "active",
    participantCount: 76,
    media: [],
    links: [
      {
        url: "https://www.imserso.es/",
        label: "Recursos para mayores",
      },
    ],
  },
  {
    id: "opinion-barrios-003",
    forumId: "foro-barrios-seguros",
    title: "Iluminación en parques con poca visibilidad",
    context:
      "Identifiquemos parques con iluminación deficiente y definamos prioridades de intervención.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-17T20:15:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
        alt: "Parque urbano al anochecer.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-barrios-004",
    forumId: "foro-barrios-seguros",
    title: "Rutas seguras para bicicleta",
    context:
      "Se buscan rutas alternativas y bien iluminadas para bicicletas por la noche.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-10-03T06:40:00.000Z",
    status: "active",
    participantCount: 89,
    media: [],
    links: [],
  },
  {
    id: "opinion-barrios-005",
    forumId: "foro-barrios-seguros",
    title: "Puntos de apoyo vecinal",
    context:
      "Listado de comercios que ofrecen apoyo a vecinos en situaciones de emergencia.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-08T13:30:00.000Z",
    status: "active",
    participantCount: 112,
    media: [],
    links: [],
  },
  {
    id: "opinion-barrios-006",
    forumId: "foro-barrios-seguros",
    title: "Mensajería segura en grupos comunitarios",
    context:
      "Analicemos herramientas de mensajería segura para alertas comunitarias.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-09-13T09:10:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [
      {
        url: "https://www.incibe.es/",
        label: "Guías de seguridad digital",
      },
    ],
  },
  {
    id: "opinion-cultura-001",
    forumId: "foro-cultura-local",
    title: "Cartelera cultural con verificación de horarios",
    context:
      "Construyamos un tablero semanal con horarios verificados para eventos culturales locales.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-04T15:05:00.000Z",
    status: "active",
    participantCount: 91,
    media: [
      {
        url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
        alt: "Escenario iluminado para un evento cultural.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-cultura-002",
    forumId: "foro-cultura-local",
    title: "Cobertura de festivales de barrio",
    context:
      "Necesitamos definir criterios para cubrir festivales locales y validar asistencia real.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-25T18:10:00.000Z",
    status: "active",
    participantCount: 67,
    media: [],
    links: [],
  },
  {
    id: "opinion-cultura-003",
    forumId: "foro-cultura-local",
    title: "Agenda de exposiciones itinerantes",
    context:
      "Recojamos información sobre exposiciones itinerantes para evitar duplicidades.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-09-19T11:45:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-cultura-004",
    forumId: "foro-cultura-local",
    title: "Verificación de aforos y accesos",
    context:
      "Se requiere una lista de contactos de salas para verificar aforos antes de publicar.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-06T09:20:00.000Z",
    status: "active",
    participantCount: 84,
    media: [],
    links: [],
  },
  {
    id: "opinion-cultura-005",
    forumId: "foro-cultura-local",
    title: "Directorio de artistas locales",
    context:
      "Generemos un directorio básico de artistas locales para entrevistas comunitarias.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-01T10:55:00.000Z",
    status: "active",
    participantCount: 72,
    media: [],
    links: [],
  },
  {
    id: "opinion-cultura-006",
    forumId: "foro-cultura-local",
    title: "Circuito de ferias editoriales",
    context:
      "Mapear ferias editoriales con fechas confirmadas y contactos de prensa.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-09-12T13:25:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-deporte-001",
    forumId: "foro-deporte-comunidad",
    title: "Calendario de ligas locales",
    context:
      "Necesitamos un calendario unificado con horarios confirmados de ligas locales.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-05T08:15:00.000Z",
    status: "active",
    participantCount: 110,
    media: [
      {
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
        alt: "Campo deportivo iluminado al atardecer.",
      },
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
        alt: "Cruce urbano con señalización durante un evento deportivo.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-deporte-002",
    forumId: "foro-deporte-comunidad",
    title: "Cobertura de torneos escolares",
    context:
      "Coordinar equipos para cubrir torneos escolares sin solapamientos.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-09-27T17:35:00.000Z",
    status: "active",
    participantCount: 69,
    media: [],
    links: [],
  },
  {
    id: "opinion-deporte-003",
    forumId: "foro-deporte-comunidad",
    title: "Inventario de instalaciones deportivas",
    context:
      "Listado de instalaciones con horarios, tarifas y accesibilidad.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-09-18T12:10:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-deporte-004",
    forumId: "foro-deporte-comunidad",
    title: "Revisión de protocolos de seguridad",
    context:
      "Actualizar protocolos de seguridad para eventos deportivos comunitarios.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-09T10:20:00.000Z",
    status: "active",
    participantCount: 83,
    media: [],
    links: [],
  },
  {
    id: "opinion-deporte-005",
    forumId: "foro-deporte-comunidad",
    title: "Becas deportivas locales",
    context:
      "Reunamos información sobre becas deportivas para jóvenes en barrios con menos recursos.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-02T09:40:00.000Z",
    status: "active",
    participantCount: 58,
    media: [],
    links: [],
  },
  {
    id: "opinion-deporte-006",
    forumId: "foro-deporte-comunidad",
    title: "Seguimiento de equipos femeninos",
    context:
      "Necesitamos más visibilidad para equipos femeninos. Propuesta de cobertura semanal.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-09-11T16:05:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-investigacion-001",
    forumId: "foro-investigacion-publica",
    title: "Repositorio de documentos abiertos",
    context:
      "Organizar un repositorio con documentos abiertos para investigaciones públicas en curso.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-03T09:30:00.000Z",
    status: "active",
    participantCount: 121,
    media: [
      {
        url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
        alt: "Mesa con documentos y portátiles.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-investigacion-002",
    forumId: "foro-investigacion-publica",
    title: "Checklist de verificación colaborativa",
    context:
      "Definamos un checklist para validación de datos públicos antes de publicar.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-26T13:50:00.000Z",
    status: "active",
    participantCount: 95,
    media: [],
    links: [],
  },
  {
    id: "opinion-investigacion-003",
    forumId: "foro-investigacion-publica",
    title: "Seguimiento de contrataciones públicas",
    context:
      "Necesitamos un tablero de seguimiento de contrataciones públicas recientes y enlaces oficiales.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-20T18:40:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [
      {
        url: "https://contrataciondelestado.es/",
        label: "Plataforma de contratación",
      },
    ],
  },
  {
    id: "opinion-investigacion-004",
    forumId: "foro-investigacion-publica",
    title: "Fuentes para datos abiertos municipales",
    context:
      "Compartamos fuentes municipales que tengan datos abiertos actualizados.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-07T07:55:00.000Z",
    status: "active",
    participantCount: 104,
    media: [],
    links: [],
  },
  {
    id: "opinion-investigacion-005",
    forumId: "foro-investigacion-publica",
    title: "Protocolos de protección de fuentes",
    context:
      "Debatamos prácticas para proteger fuentes ciudadanas en investigaciones sensibles.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-02T17:20:00.000Z",
    status: "active",
    participantCount: 73,
    media: [],
    links: [],
  },
  {
    id: "opinion-investigacion-006",
    forumId: "foro-investigacion-publica",
    title: "Inventario de solicitudes de transparencia",
    context:
      "Consolidemos solicitudes de transparencia en curso para evitar duplicidades.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-15T10:45:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-vivienda-001",
    forumId: "foro-vivienda-urbana",
    title: "Mapa de alquileres por distrito",
    context:
      "Se propone un mapa con rangos de alquiler por distrito. Compartamos datos verificados y fuentes oficiales.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-10-04T12:40:00.000Z",
    status: "active",
    participantCount: 118,
    media: [
      {
        url: "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80",
        alt: "Edificios residenciales en una ciudad.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-vivienda-002",
    forumId: "foro-vivienda-urbana",
    title: "Seguimiento de promociones públicas",
    context:
      "Se necesita un registro de promociones públicas con fechas de inscripción.",
    createdBy: "@SevillaMueve",
    postedAt: "2024-09-27T09:15:00.000Z",
    status: "active",
    participantCount: 76,
    media: [],
    links: [],
  },
  {
    id: "opinion-vivienda-003",
    forumId: "foro-vivienda-urbana",
    title: "Protocolos para desalojos",
    context:
      "Revisemos protocolos de acompañamiento en casos de desalojo.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-18T16:10:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-vivienda-004",
    forumId: "foro-vivienda-urbana",
    title: "Iniciativas de vivienda cooperativa",
    context:
      "Compartamos experiencias de vivienda cooperativa y contactos clave.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-06T18:55:00.000Z",
    status: "active",
    participantCount: 88,
    media: [],
    links: [],
  },
  {
    id: "opinion-vivienda-005",
    forumId: "foro-vivienda-urbana",
    title: "Observatorio de vivienda turística",
    context:
      "Necesitamos datos de impacto de vivienda turística en barrios céntricos.",
    createdBy: "@BilbaoVigilante",
    postedAt: "2024-10-01T07:30:00.000Z",
    status: "active",
    participantCount: 64,
    media: [],
    links: [],
  },
  {
    id: "opinion-vivienda-006",
    forumId: "foro-vivienda-urbana",
    title: "Mediación en conflictos vecinales",
    context:
      "Debatamos mecanismos de mediación para conflictos vecinales en comunidades.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-12T12:15:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-salud-001",
    forumId: "foro-salud-publica",
    title: "Alertas tempranas de salud comunitaria",
    context:
      "Centralicemos alertas tempranas sobre brotes locales con datos verificados.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-05T06:25:00.000Z",
    status: "active",
    participantCount: 143,
    media: [],
    links: [],
  },
  {
    id: "opinion-salud-002",
    forumId: "foro-salud-publica",
    title: "Canales de atención primaria",
    context:
      "Necesitamos mapear canales de atención primaria con horarios y contactos.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-09-29T09:45:00.000Z",
    status: "active",
    participantCount: 88,
    media: [],
    links: [],
  },
  {
    id: "opinion-salud-003",
    forumId: "foro-salud-publica",
    title: "Red de voluntariado sanitario",
    context:
      "Definamos una red de voluntariado sanitario con protocolos de actuación.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-21T14:35:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-salud-004",
    forumId: "foro-salud-publica",
    title: "Inventario de recursos de bienestar",
    context:
      "Listado de recursos comunitarios de bienestar y salud mental.",
    createdBy: "@RadioCosta",
    postedAt: "2024-10-08T08:10:00.000Z",
    status: "active",
    participantCount: 97,
    media: [],
    links: [],
  },
  {
    id: "opinion-salud-005",
    forumId: "foro-salud-publica",
    title: "Centros de apoyo en emergencias",
    context:
      "Coordinar centros de apoyo para emergencias con capacidad y ubicación.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-02T11:55:00.000Z",
    status: "active",
    participantCount: 73,
    media: [],
    links: [],
  },
  {
    id: "opinion-salud-006",
    forumId: "foro-salud-publica",
    title: "Seguimiento de campañas de vacunación",
    context:
      "Compartamos datos de campañas de vacunación y cobertura en barrios.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-16T07:05:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-innovacion-001",
    forumId: "foro-innovacion-local",
    title: "Pilotos tecnológicos en barrios",
    context:
      "Consolidemos pilotos tecnológicos en barrios y criterios de evaluación.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-04T10:15:00.000Z",
    status: "active",
    participantCount: 102,
    media: [
      {
        url: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1200&q=80",
        alt: "Mesa con prototipos tecnológicos.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-innovacion-002",
    forumId: "foro-innovacion-local",
    title: "Laboratorios ciudadanos",
    context:
      "Definamos un calendario de laboratorios ciudadanos con objetivos claros.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-09-30T12:50:00.000Z",
    status: "active",
    participantCount: 85,
    media: [],
    links: [],
  },
  {
    id: "opinion-innovacion-003",
    forumId: "foro-innovacion-local",
    title: "Mentorías para proyectos cívicos",
    context:
      "Listado de mentores disponibles para proyectos cívicos innovadores.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-21T09:10:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-innovacion-004",
    forumId: "foro-innovacion-local",
    title: "Eventos de prototipado rápido",
    context:
      "Se propone un ciclo de eventos de prototipado rápido para soluciones cívicas.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-08T11:30:00.000Z",
    status: "active",
    participantCount: 91,
    media: [],
    links: [],
  },
  {
    id: "opinion-innovacion-005",
    forumId: "foro-innovacion-local",
    title: "Repositorio de casos de éxito",
    context:
      "Compartamos casos de éxito de innovación local para inspirar nuevos proyectos.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-01T15:40:00.000Z",
    status: "active",
    participantCount: 74,
    media: [],
    links: [],
  },
  {
    id: "opinion-innovacion-006",
    forumId: "foro-innovacion-local",
    title: "Mapeo de necesidades tecnológicas",
    context:
      "Identifiquemos necesidades tecnológicas prioritarias en comunidades locales.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-12T08:20:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-deportes-elite-001",
    forumId: "foro-deportes-elite",
    title: "Cobertura de competiciones internacionales",
    context:
      "Necesitamos un calendario con competencias internacionales y responsables de cobertura.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-05T09:25:00.000Z",
    status: "active",
    participantCount: 128,
    media: [
      {
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
        alt: "Estadio iluminado durante una competición.",
      },
    ],
    links: [],
  },
  {
    id: "opinion-deportes-elite-002",
    forumId: "foro-deportes-elite",
    title: "Seguimiento de rendimiento de atletas",
    context:
      "Compartamos métricas públicas de rendimiento para análisis comparativos.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-09-28T12:00:00.000Z",
    status: "active",
    participantCount: 93,
    media: [],
    links: [],
  },
  {
    id: "opinion-deportes-elite-003",
    forumId: "foro-deportes-elite",
    title: "Agenda de partidos clave",
    context:
      "Identifiquemos partidos clave para cobertura en tiempo real.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-19T19:10:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
  {
    id: "opinion-deportes-elite-004",
    forumId: "foro-deportes-elite",
    title: "Protocolos de prensa en competiciones",
    context:
      "Debatamos protocolos de prensa para acceso a competiciones internacionales.",
    createdBy: "@agenciaglobal",
    postedAt: "2024-10-08T07:50:00.000Z",
    status: "active",
    participantCount: 111,
    media: [],
    links: [],
  },
  {
    id: "opinion-deportes-elite-005",
    forumId: "foro-deportes-elite",
    title: "Cobertura de deportes emergentes",
    context:
      "Necesitamos mayor cobertura de deportes emergentes en circuitos internacionales.",
    createdBy: "@tu_redaccion",
    postedAt: "2024-10-02T11:10:00.000Z",
    status: "active",
    participantCount: 82,
    media: [],
    links: [],
  },
  {
    id: "opinion-deportes-elite-006",
    forumId: "foro-deportes-elite",
    title: "Coordinación de entrevistas",
    context:
      "Propuesta para coordinar entrevistas con atletas tras eventos clave.",
    createdBy: "@RadioCosta",
    postedAt: "2024-09-15T13:40:00.000Z",
    status: "inactive",
    participantCount: 0,
    media: [],
    links: [],
  },
];

const hydrateOpinion = (opinion) => {
  const createdByProfile = getProfileByHandle(opinion.createdBy);
  const baseEngagement = Math.max(8, Math.round((opinion.participantCount ?? 0) / 6));
  const views = Math.max(120, Math.round(baseEngagement * 22));
  const hasPoll = Array.isArray(opinion.poll?.options) && opinion.poll.options.length;
  const isAma = opinion.format === "ama";
  const isDefaultFormat = opinion.format === "default";
  const basePositions =
    !hasPoll &&
    !isAma &&
    !isDefaultFormat &&
    Array.isArray(opinion.positions) &&
    opinion.positions.length
      ? opinion.positions
      : !hasPoll && !isAma && !isDefaultFormat
      ? DEFAULT_OPINION_POSITIONS
      : [];
  const totalSupport = Math.max(0, opinion.participantCount ?? 0);
  const supportBase = basePositions.length
    ? Math.floor(totalSupport / basePositions.length)
    : 0;
  const supportRemainder = basePositions.length
    ? totalSupport % basePositions.length
    : 0;
  const resolvedPositions = basePositions.map((position, index) => ({
    id: position.id ?? `pos-${index + 1}`,
    label: position.label ?? position.name ?? `Postura ${index + 1}`,
    supportCount:
      Number.isFinite(position.supportCount)
        ? position.supportCount
        : supportBase + (index < supportRemainder ? 1 : 0),
  }));
  const resolvedConclusions =
    !hasPoll &&
    !isAma &&
    !isDefaultFormat &&
    Array.isArray(opinion.conclusions) &&
    opinion.conclusions.length
      ? opinion.conclusions.filter(Boolean)
      : !hasPoll && !isAma && !isDefaultFormat
      ? DEFAULT_OPINION_CONCLUSIONS
      : [];
  const resolvedAmaQuestions =
    isAma && Array.isArray(opinion.amaQuestions)
      ? opinion.amaQuestions.map((question, index) => {
          const questionId = question?.id ?? `question-${index + 1}`;
          const fullId = questionId.startsWith(`${opinion.id}-`)
            ? questionId
            : `${opinion.id}-${questionId}`;
          return {
            ...question,
            id: fullId,
            answer: question.answer ?? null,
          };
        })
      : [];
  return {
    ...opinion,
    createdBy: createdByProfile,
    positions: resolvedPositions,
    conclusions: resolvedConclusions,
    amaQuestions: resolvedAmaQuestions,
    comments:
      Array.isArray(opinion.comments) && opinion.comments.length
        ? opinion.comments
        : hasPoll
        ? buildPollComments(opinion.id)
        : isAma
        ? buildAmaComments(opinion.id)
        : buildOpinionComments(opinion.id),
    stats: {
      replies: Math.max(4, Math.round(baseEngagement / 2)),
      retweets: Math.max(2, Math.round(baseEngagement / 3)),
      likes: Math.max(6, Math.round(baseEngagement * 1.6)),
      dislikes: Math.max(1, Math.round(baseEngagement / 8)),
      views,
    },
  };
};

const OPINIONS_INDEX = new Map(
  OPINIONS_BASE.map((opinion) => [opinion.id, hydrateOpinion(opinion)])
);

export const getOpinionsByForumId = (forumId) => {
  if (!forumId) {
    return [];
  }

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => opinion.forumId === forumId)
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
};

export const getOpinionsByProfileHandle = (profileHandle) => {
  if (!profileHandle) {
    return [];
  }

  const normalizedHandle = normalizeProfileHandle(profileHandle);

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => {
      const opinionHandle = normalizeProfileHandle(
        opinion.createdBy?.handle,
        opinion.createdBy?.id
      );
      return opinionHandle === normalizedHandle;
    })
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
};

export const getOpinionById = (opinionId) => {
  if (!opinionId) {
    return null;
  }
  return OPINIONS_INDEX.get(opinionId) ?? null;
};
