export const LISTS_OVERVIEW = [
  {
    id: "ver-mas-tarde",
    name: "Ver más tarde",
    description:
      "Tu espacio privado para guardar artículos rápidos sin tener que crear una lista nueva.",
    visibility: "private",
    createdBy: {
      displayName: "Redacción 24/7",
      handle: "@tu_redaccion",
      isCurrentUser: true,
    },
    posts: [
      {
        id: "post-ver-mas-tarde-1",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "BV",
        avatar:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-12T08:24:00Z",
        text: "Actualización de última hora: corte parcial en la Av. Sabino Arana por mantenimiento urgente. Desvíos habilitados por Licenciado Poza.",
        tags: ["movilidad", "bilbao"],
        stats: {
          replies: 12,
          retweets: 34,
          likes: 210,
          dislikes: 3,
          views: 12900,
        },
        comments: [
          {
            id: "comment-ver-1",
            displayName: "Marina Solà",
            handle: "@marina_sola",
            text: "Gracias por el aviso, hay agentes coordinando el tráfico en el cruce con Autonomía.",
            createdAt: "2024-04-12T08:40:00Z",
            likes: 14,
            dislikes: 0,
          },
        ],
      },
      {
        id: "post-ver-mas-tarde-2",
        displayName: "Radar climático",
        handle: "@MeteoVecinal",
        initials: "MV",
        avatar:
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-11T19:05:00Z",
        text: "Tormenta de evolución rápida entrando por el oeste. Precipitaciones intensas durante 30-40 minutos y descenso brusco de temperatura.",
        tags: ["clima", "alerta"],
        stats: {
          replies: 4,
          retweets: 21,
          likes: 98,
          dislikes: 1,
          views: 8200,
        },
        comments: [
          {
            id: "comment-ver-2",
            displayName: "Joel Patiño",
            handle: "@joel_patino",
            text: "Confirmado en la estación de datos del campus, racha máxima de 65 km/h.",
            createdAt: "2024-04-11T19:12:00Z",
            likes: 7,
            dislikes: 1,
          },
        ],
      },
    ],
  },
  {
    id: "movilidad-diaria",
    name: "Movilidad diaria",
    description:
      "Incidencias de transporte, desvíos y radares móviles para revisar cada mañana.",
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
        avatar:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-15T06:45:00Z",
        text: "Línea 27 con retrasos de 10 minutos por carga adicional. Refuerzo previsto a partir de las 07:15.",
        tags: ["transporte", "sevilla"],
        stats: {
          replies: 9,
          retweets: 18,
          likes: 142,
          dislikes: 2,
          views: 10300,
        },
        comments: [
          {
            id: "comment-movilidad-1",
            displayName: "Irene Torres",
            handle: "@irene_trs",
            text: "Confirmo, en Kansas City se acumula gente. Gracias por el aviso.",
            createdAt: "2024-04-15T06:50:00Z",
            likes: 6,
            dislikes: 0,
          },
        ],
      },
      {
        id: "post-movilidad-2",
        displayName: "DGT Andalucía",
        handle: "@DGTA_Andalucia",
        initials: "DA",
        avatar:
          "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-14T17:20:00Z",
        text: "Accidente leve en SE-30 a la altura de la salida 9. Retenciones de 3 km en sentido Huelva. Equipos en camino.",
        tags: ["tráfico", "sevilla"],
        stats: {
          replies: 11,
          retweets: 27,
          likes: 231,
          dislikes: 5,
          views: 18750,
        },
      },
      {
        id: "post-movilidad-3",
        displayName: "Metro de Sevilla",
        handle: "@MetroSev",
        initials: "MS",
        avatar:
          "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-13T14:10:00Z",
        text: "Mantenimiento programado en San Bernardo este sábado de 22:00 a 06:00. Frecuencia de paso cada 20 minutos.",
        tags: ["metro", "servicio"],
        stats: {
          replies: 3,
          retweets: 12,
          likes: 74,
          dislikes: 0,
          views: 5600,
        },
      },
    ],
  },
  {
    id: "cultura-fin-de-semana",
    name: "Cultura fin de semana",
    description: "Eventos, exposiciones y entrevistas que quiero revisar con calma.",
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
        avatar:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-16T09:30:00Z",
        text: "Se inaugura la muestra fotográfica 'Ciudades mínimas' en el Centro Cívico Alameda. Entrada libre hasta completar aforo.",
        tags: ["exposición", "fotografía"],
        stats: {
          replies: 7,
          retweets: 19,
          likes: 156,
          dislikes: 1,
          views: 9400,
        },
      },
      {
        id: "post-cultura-2",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatar:
          "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-15T18:15:00Z",
        text: "Entrevista con la autora de 'Puertos invisibles' este viernes a las 19:00. Abrimos preguntas de la audiencia.",
        tags: ["entrevista", "radio"],
        stats: {
          replies: 10,
          retweets: 22,
          likes: 201,
          dislikes: 2,
          views: 13400,
        },
      },
      {
        id: "post-cultura-3",
        displayName: "Agenda Cultural",
        handle: "@AgendaCultural",
        initials: "AC",
        avatar:
          "https://images.unsplash.com/photo-1471109880861-75cec67f8b68?auto=format&fit=crop&w=200&q=80",
        createdAt: "2024-04-14T11:40:00Z",
        text: "Ciclo de cine de autor al aire libre en el Parque Central. Trae manta, se prestarán mantas térmicas en el acceso.",
        tags: ["cine", "agenda"],
        stats: {
          replies: 5,
          retweets: 16,
          likes: 124,
          dislikes: 0,
          views: 7800,
        },
      },
    ],
  },
];

export const LISTS_FEATURED_SOURCES = [
  {
    id: "listas-renovables",
    displayName: "Radar vecinal",
    handle: "@radar_vecinal",
    initials: "RV",
    description:
      "Alertas de movilidad y avisos cívicos que se sincronizan con tus listas prioritarias.",
    avatar:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "listas-cultura",
    displayName: "Agenda colaborativa",
    handle: "@agenda_comunitaria",
    initials: "AC",
    description:
      "Eventos confirmados por la comunidad para que completes listas temáticas sin buscarlos de nuevo.",
    avatar:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "listas-servicios",
    displayName: "Señal Urbana",
    handle: "@senal_urbana",
    initials: "SU",
    description:
      "Resúmenes diarios de servicios municipales listos para guardar en 'Ver más tarde'.",
    avatar:
      "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=200&q=80",
  },
];
