import { hydrateProfileEntry } from "../../data/profiles";

export function buildMockPosts(referenceDate = Date.now()) {
  const referenceTime = typeof referenceDate === "number" ? referenceDate : new Date(referenceDate).getTime();

  const minutesAgo = (value) => new Date(referenceTime - value * 60 * 1000).toISOString();
  const hoursAgo = (value) => new Date(referenceTime - value * 60 * 60 * 1000).toISOString();
  const daysAgo = (value) => new Date(referenceTime - value * 24 * 60 * 60 * 1000).toISOString();
  const reputationStates = ["veraz", "no-verificada", "dudosa", "falsa"];

  const buildReputation = (post, index = 0) => {
    if (!post) return { status: "no-verificada", updatedAt: null };

    const rawStatus =
      post.reputation?.status ??
      post.reputationStatus ??
      post.trustStatus ??
      reputationStates[index % reputationStates.length];
    const status = reputationStates.includes(rawStatus) ? rawStatus : "no-verificada";
    const updatedAt =
      status === "no-verificada"
        ? null
        : post.reputation?.updatedAt ?? post.reputationUpdatedAt ?? hoursAgo(6 + index * 3);

    return {
      status,
      updatedAt,
    };
  };

  const hydrateReply = (reply) => ({
    ...reply,
    ...hydrateProfileEntry(reply),
  });

  const hydrateComment = (comment) => ({
    ...comment,
    ...hydrateProfileEntry(comment),
    replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateReply) : [],
  });

  const hydratePost = (post, index = 0) => ({
    ...post,
    reputation: buildReputation(post, index),
    ...hydrateProfileEntry(post),
    comments: Array.isArray(post.comments) ? post.comments.map(hydrateComment) : [],
    pages: Array.isArray(post.pages)
      ? post.pages.map((page, pageIndex) => ({
          ...page,
          reputation: buildReputation(page, pageIndex),
          ...hydrateProfileEntry(page),
          comments: Array.isArray(page.comments) ? page.comments.map(hydrateComment) : [],
        }))
      : [],
  });

  const posts = [
  {
    id: 1,
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    tone: "Última hora",
    postedAt: minutesAgo(95),
    text:
      "🚨 Actualización | La cumbre energética en Bruselas termina con un preacuerdo para limitar el precio del gas destinado a generación eléctrica. Los negociadores aseguran que habrá revisión trimestral y cláusula de emergencia para invierno.",
    media:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 143, retweets: 321, likes: 1284, dislikes: 37, views: 98200 },
    comments: [
      {
        id: "1-1",
        displayName: "Lara Campos",
        handle: "@laracampos",
        initials: "LC",
        avatarUrl:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
        postedAt: minutesAgo(82),
        text: "Ojo al dato: el borrador incluye objetivos vinculantes de eficiencia. Esto puede cambiar el plan de inversiones de las eléctricas en 2024.",
        likes: 214,
        dislikes: 4,
        isVerified: true,
        replies: [
          {
            id: "1-1-1",
            displayName: "DataHub Energy",
            handle: "@datahub_energy",
            initials: "DE",
            avatarUrl:
              "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
            postedAt: minutesAgo(74),
            text: "Estamos actualizando la hoja de cálculo en vivo con el detalle de consumo previsto por país.",
            likes: 61,
            dislikes: 1,
          },
          {
            id: "1-1-2",
            displayName: "María Grid",
            handle: "@maria_grid",
            initials: "MG",
            avatarUrl:
              "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
            postedAt: minutesAgo(71),
            text: "Las comercializadoras ya piden webinar urgente con la CNMC para saber cómo reportar el nuevo tope.",
            likes: 43,
            dislikes: 0,
          },
          {
            id: "1-1-3",
            displayName: "Economía Pública",
            handle: "@ec_publica",
            initials: "EP",
            avatarUrl:
              "https://images.unsplash.com/photo-1544723795-432537f65f03?auto=format&fit=crop&w=200&q=80",
            postedAt: minutesAgo(69),
            text: "Si fijan revisión trimestral habrá que reescribir todos los presupuestos autonómicos de energía.",
            likes: 52,
            dislikes: 2,
          },
        ],
      },
      {
        id: "1-2",
        displayName: "Gabriel S.",
        handle: "@gabrielstream",
        initials: "GS",
        avatarUrl:
          "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
        postedAt: minutesAgo(68),
        text: "¿Algún país se opuso? Porque si Alemania duda, esto no pasa del titular.",
        likes: 131,
        dislikes: 12,
        replies: [
          {
            id: "1-2-1",
            displayName: "Analítica Bruselas",
            handle: "@an_brussels",
            initials: "AB",
            avatarUrl:
              "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
            postedAt: minutesAgo(66),
            text: "Polonia pidió salvaguarda para industrias intensivas. Alemania se sumó si hay auditoría semestral.",
            likes: 38,
            dislikes: 4,
          },
          {
            id: "1-2-2",
            displayName: "Foro Energético",
            handle: "@foro_ener",
            initials: "FE",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: minutesAgo(63),
            text: "Atentos al anexo tercero: fija cupo de importaciones LNG con prima especial hasta marzo.",
            likes: 29,
            dislikes: 3,
          },
        ],
      },
      {
        id: "1-3",
        displayName: "Periodismo Sin Filtro",
        handle: "@psinfiltro",
        initials: "PF",
        avatarUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
        postedAt: minutesAgo(59),
        text: "El compromiso real será cuánto inviertan en infraestructura para almacenamiento. Seguimos el minuto a minuto.",
        likes: 87,
        dislikes: 3,
        replies: [
          {
            id: "1-3-1",
            displayName: "Almacena Datos",
            handle: "@almacena_datos",
            initials: "AD",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: minutesAgo(55),
            text: "El borrador fija 2.400 millones para depósitos subterráneos. Falta ver cómo lo financian.",
            likes: 41,
            dislikes: 1,
          },
        ],
      },
      {
        id: "1-d1",
        displayName: "Nodo Verifica",
        handle: "@nodoverifica",
        initials: "NV",
        avatarUrl:
          "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
        postedAt: minutesAgo(54),
        text: "Cruce de datos con las actas preliminares muestra cifras distintas a las difundidas en la rueda de prensa.",
        likes: 64,
        dislikes: 1,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "1-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
              alt: "Tabla de consumo energético comparado",
            },
          ],
          links: [],
        },
      },
      {
        id: "1-d2",
        displayName: "Economía Pública",
        handle: "@ec_publica",
        initials: "EP",
        avatarUrl:
          "https://images.unsplash.com/photo-1544723795-432537f65f03?auto=format&fit=crop&w=200&q=80",
        postedAt: minutesAgo(52),
        text: "Resumen visual del precio tope por mercados mayoristas frente al consumo residencial en el último trimestre.",
        likes: 41,
        dislikes: 1,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "1-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
              alt: "Gráfico de tope del gas por país",
            },
            {
              id: "1-d2-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=1400&q=80",
              alt: "Comparativa de consumo eléctrico semanal",
            },
          ],
          links: [],
        },
      },
    ],
    pages: [
      {
        id: "1-p1",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        tone: "Página",
        postedAt: minutesAgo(92),
        text:
          "Página 1 | Contexto adicional del acuerdo: el texto preliminar deja fuera a las plantas de respaldo y abre un tramo especial para importaciones críticas.",
        media:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
        stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 1240 },
        comments: [],
        attachments: {
          media: [],
          links: [],
        },
      },
      {
        id: "1-p2",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        tone: "Página",
        postedAt: minutesAgo(88),
        text:
          "Página 2 | Los negociadores señalan que el mecanismo se activará con un índice mixto y exige auditorías semestrales en producción.",
        media: null,
        stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 980 },
        comments: [],
        attachments: {
          media: [
            {
              id: "1-p2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1451186859696-371d9477be93?auto=format&fit=crop&w=1400&q=80",
              alt: "Mapa de flujo energético regional",
            },
          ],
          links: [],
        },
      },
      {
        id: "1-p3",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        tone: "Página",
        postedAt: minutesAgo(84),
        text:
          "Página 3 | Fuentes diplomáticas anticipan que el documento final incluirá un anexo con el calendario de inversión en almacenamiento y metas por región.",
        media: null,
        stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 760 },
        comments: [],
        attachments: {
          media: [],
          links: [],
        },
      },
    ],
    attachments: {
      media: [
        {
          id: "1-img-1",
          type: "image",
          url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
          alt: "Paneles solares al atardecer",
        },
        {
          id: "1-img-2",
          type: "image",
          url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80",
          alt: "Vista aérea de redes eléctricas",
        },
      ],
      links: [
        {
          url: "https://www.iea.org/reports/world-energy-outlook-2023",
          title: "World Energy Outlook 2023",
          description:
            "Análisis global con escenarios de precios energéticos, inversión en renovables y seguridad de suministro.",
          image:
            "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1600&q=80",
          imageAlt: "Panel solar con cielo al atardecer.",
          siteName: "iea.org",
        },
      ],
    },
  },
  {
    id: 2,
    displayName: "Radar Deportivo",
    handle: "@radardeportivo",
    initials: "RD",
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    tone: "Deportes",
    postedAt: hoursAgo(4),
    text:
      "McLaren confirma que mantendrá la especificación aerodinámica de Singapur para Austin. Norris dijo en conferencia que prefieren sacrificar recta por estabilidad en curvas medias. El box ya prueba nuevo piso con sensores de presión.",
    media:
      "https://images.unsplash.com/photo-1615309662473-4e7f1d7c1589?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 96, retweets: 205, likes: 1897, dislikes: 22, views: 154200 },
    comments: [
      {
        id: "2-1",
        displayName: "Helena PitLane",
        handle: "@helenapitlane",
        initials: "HP",
        avatarUrl:
          "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(3.4),
        text: "El nuevo piso reduce 0.18s por vuelta según telemetría interna. Van con todo para cerrar subcampeonato.",
        likes: 256,
        dislikes: 8,
        replies: [
          {
            id: "2-1-1",
            displayName: "Tobias Analytics",
            handle: "@tobiracing",
            initials: "TA",
            avatarUrl:
              "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(3.2),
            text: "Confirmado en la planilla FIA: sensor en eje trasero para estudiar degradación en stint largo.",
            likes: 48,
            dislikes: 0,
          },
          {
            id: "2-1-2",
            displayName: "Boxes Latam",
            handle: "@boxeslatam",
            initials: "BL",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(3.1),
            text: "La telemetría filtrada muestra mejora de tracción en curva 11. McLaren lo probará en simulador nocturno.",
            likes: 32,
            dislikes: 1,
          },
          {
            id: "2-1-3",
            displayName: "Ingeniera PitWall",
            handle: "@pitwall_ing",
            initials: "PI",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(3),
            text: "Atentos a los sensores de presión: si llueve en Austin tocará recalibrar el ala trasera.",
            likes: 27,
            dislikes: 2,
          },
        ],
      },
      {
        id: "2-2",
        displayName: "Marcos L.",
        handle: "@mlaposta",
        initials: "ML",
        avatarUrl:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(3),
        text: "Ferrari probó algo similar en Monza y terminaron desmontándolo. O se adaptan rápido o pierden viernes entero.",
        likes: 142,
        dislikes: 17,
        replies: [
          {
            id: "2-2-1",
            displayName: "Racing Data",
            handle: "@racingdata",
            initials: "RD",
            avatarUrl:
              "https://images.unsplash.com/photo-1544723795-432537f65f03?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(2.9),
            text: "La correlación túnel-pista fue 0.78 en Monza. Si McLaren clava Austin, Ferrari tendrá que copiar mapa.",
            likes: 24,
            dislikes: 3,
          },
        ],
      },
      {
        id: "2-3",
        displayName: "Claudia Timing",
        handle: "@ctiming",
        initials: "CT",
        postedAt: hoursAgo(2.5),
        text: "Horner dijo en la radio que mirarán onboard de Norris para Qualy. Esto ya es guerra fría aerodinámica.",
        likes: 119,
        dislikes: 9,
        replies: [
          {
            id: "2-3-1",
            displayName: "FanGarage",
            handle: "@fangarage",
            initials: "FG",
            postedAt: hoursAgo(2.3),
            text: "Checo también pidió cámara térmica. Quieren ver cómo gestiona McLaren el blistering.",
            likes: 21,
            dislikes: 2,
          },
          {
            id: "2-3-2",
            displayName: "Laura Overcut",
            handle: "@lauraovercut",
            initials: "LO",
            postedAt: hoursAgo(2.1),
            text: "Si cae safety temprano, la estrategia de Norris es doble parada. Se filtró briefing interno.",
            likes: 19,
            dislikes: 1,
          },
        ],
      },
      {
        id: "2-d1",
        displayName: "BoxData",
        handle: "@boxdata",
        initials: "BD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(2.2),
        text: "Comparativa de cargas muestra que el nuevo piso gana velocidad media sin penalizar degradación en tanda larga.",
        likes: 51,
        dislikes: 2,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "2-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80",
              alt: "Gráfico de rendimiento de monoplaza",
            },
          ],
          links: [],
        },
      },
      {
        id: "2-d2",
        displayName: "Analítica Bruselas",
        handle: "@an_brussels",
        initials: "AB",
        avatarUrl:
          "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(2.3),
        text: "Datos de telemetría filtrada señalan pérdida de tracción al salir de curva 11 con el ala actual.",
        likes: 36,
        dislikes: 4,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "2-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
              alt: "Mapa de calor de telemetría en Austin",
            },
            {
              id: "2-d2-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80&sat=-50",
              alt: "Comparativa de trazadas en sector dos",
            },
          ],
          links: [],
        },
      },
    ],
    attachments: {
      media: [
        {
          id: "2-img-1",
          type: "image",
          url: "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1600&q=80",
          alt: "Monoplaza en pista nocturna",
        },
        {
          id: "2-img-2",
          type: "image",
          url: "https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?auto=format&fit=crop&w=1600&q=80",
          alt: "Detalle técnico de alerón de Fórmula 1",
        },
      ],
      links: [],
    },
  },
  {
    id: 3,
    displayName: "Investigación Ciudadana",
    handle: "@investigacionciudadana",
    initials: "IC",
    tone: "Contexto",
    postedAt: hoursAgo(7.5),
    text:
      "Publicamos el especial sobre el negocio de la vivienda turística: 30 entrevistas, 12 bases de datos cruzadas y visualizaciones interactivas para entender cómo cambió el alquiler en el centro en cinco años.",
    stats: { replies: 211, retweets: 512, likes: 2784, dislikes: 44, views: 209300 },
    comments: [
      {
        id: "3-1",
        displayName: "Mapas Urbanos",
        handle: "@mapasurbanos",
        initials: "MU",
        postedAt: hoursAgo(6.8),
        text: "El mapa comparativo 2019 vs 2023 es brutal. Gracias por liberar los datos en CSV.",
        likes: 401,
        dislikes: 6,
        replies: [
          {
            id: "3-1-1",
            displayName: "GeoLab",
            handle: "@geolab_io",
            initials: "GL",
            postedAt: hoursAgo(6.5),
            text: "Importamos las capas a QGIS y ya vemos correlación con licencias turísticas.",
            likes: 58,
            dislikes: 2,
          },
        ],
      },
      {
        id: "3-2",
        displayName: "Irene Housing",
        handle: "@irene_housing",
        initials: "IH",
        postedAt: hoursAgo(6.2),
        text: "Ya tengo cita con inquilinos para comentar el reportaje. Las cifras por barrio explican por qué suben los desahucios.",
        likes: 318,
        dislikes: 11,
        replies: [
          {
            id: "3-2-1",
            displayName: "Frente Vecinal",
            handle: "@frentevecinal",
            initials: "FV",
            postedAt: hoursAgo(5.9),
            text: "Vamos a usarlo en la asamblea del sábado. Gracias por el acceso anticipado.",
            likes: 77,
            dislikes: 2,
          },
          {
            id: "3-2-2",
            displayName: "Observatorio Alquiler",
            handle: "@obsalquiler",
            initials: "OA",
            postedAt: hoursAgo(5.7),
            text: "El dataset incluye hipotecas por distrito. Eso permite cruzar con los desalojos de 2022.",
            likes: 49,
            dislikes: 1,
          },
        ],
      },
      {
        id: "3-3",
        displayName: "Nuria Reporter",
        handle: "@nuriReporter",
        initials: "NR",
        postedAt: hoursAgo(5.5),
        text: "Dejen fijo el gráfico de inversión extranjera. Da contexto a la historia de Airbnb en Latinoamérica.",
        likes: 195,
        dislikes: 5,
        replies: [
          {
            id: "3-3-1",
            displayName: "Datos Turismo",
            handle: "@datos_turismo",
            initials: "DT",
            postedAt: hoursAgo(5.2),
            text: "Les mandamos comparativa con Lisboa y Ciudad de México para complementar la historia.",
            likes: 33,
            dislikes: 0,
          },
        ],
      },
      {
        id: "3-d1",
        displayName: "GeoLab",
        handle: "@geolab_io",
        initials: "GL",
        postedAt: hoursAgo(5.1),
        text: "Mapa de calor de licencias turísticas sobrepuestos al padrón. Incluye capas editables para contrastar.",
        likes: 89,
        dislikes: 2,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "3-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80",
              alt: "Mapa de calor con licencias turísticas",
            },
            {
              id: "3-d1-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1451186859696-371d9477be93?auto=format&fit=crop&w=1400&q=80",
              alt: "Comparativa de barrios con más vivienda turística",
            },
          ],
          links: [],
        },
      },
      {
        id: "3-d2",
        displayName: "Frente Vecinal",
        handle: "@frentevecinal",
        initials: "FV",
        postedAt: hoursAgo(4.9),
        text: "En el dataset falta la serie histórica previa a 2017, así que contrastamos con registros municipales y cambian los totales.",
        likes: 63,
        dislikes: 7,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "3-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1483356256511-b48749959172?auto=format&fit=crop&w=1400&q=80",
              alt: "Tabla comparativa de viviendas turísticas 2015-2023",
            },
          ],
          links: [],
        },
      },
    ],
    attachments: {
      media: [],
      links: [
        {
          url: "https://www.ine.es/prensa/cp_vivienda_2024.pdf",
          title: "Informe de vivienda urbana 2024",
          description:
            "Resumen oficial con indicadores de presión turística, licencias y evolución de rentas por distrito.",
          image:
            "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80",
          imageAlt: "Mesa de trabajo con mapas urbanos y reportes.",
          siteName: "ine.es",
        },
      ],
    },
  },
  {
    id: 4,
    displayName: "Clima en Directo",
    handle: "@clima_directo",
    initials: "CD",
    tone: "Tiempo real",
    postedAt: minutesAgo(35),
    text:
      "Radar actualizado: el frente frío deja precipitaciones intensas en Galicia y desplazará las tormentas hacia León durante la madrugada. Protección Civil pide evitar desplazamientos en carreteras secundarias.",
    media:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 64, retweets: 138, likes: 932, dislikes: 14, views: 88400 },
    comments: [
      {
        id: "4-1",
        displayName: "Meteo Ourense",
        handle: "@meteoourense",
        initials: "MO",
        postedAt: minutesAgo(28),
        text: "Confirmamos ráfagas de 90 km/h en la estación del puerto. Subimos vídeo en breve.",
        likes: 173,
        dislikes: 3,
        replies: [
          {
            id: "4-1-1",
            displayName: "Alertas Galicia",
            handle: "@alertas_gal",
            initials: "AG",
            postedAt: minutesAgo(26),
            text: "Protección Civil despliega generadores en A Gudiña. Aviso naranja hasta las 05:00.",
            likes: 36,
            dislikes: 1,
          },
        ],
      },
      {
        id: "4-2",
        displayName: "Camila Tráfico",
        handle: "@camilatrafic",
        initials: "CT",
        postedAt: minutesAgo(24),
        text: "La A-52 ya tiene desvío preventivo. Eviten salir si no es imprescindible.",
        likes: 142,
        dislikes: 7,
        replies: [
          {
            id: "4-2-1",
            displayName: "DGT Noroeste",
            handle: "@dgt_noroeste",
            initials: "DN",
            postedAt: minutesAgo(22),
            text: "Se habilita carril reversible entre Verín y Xinzo. Actualizaremos cada 30 minutos.",
            likes: 28,
            dislikes: 1,
          },
        ],
      },
      {
        id: "4-3",
        displayName: "Edu Meteo",
        handle: "@edumeteo",
        initials: "EM",
        postedAt: minutesAgo(20),
        text: "Gracias por el radar en tiempo real. La celda llega a Ponferrada a las 23:40 según modelo WRF.",
        likes: 121,
        dislikes: 2,
        replies: [
          {
            id: "4-3-1",
            displayName: "Radar Castilla",
            handle: "@radarcastilla",
            initials: "RC",
            postedAt: minutesAgo(18),
            text: "El modelo ICON coincide con WRF. Se espera granizo mediano en El Bierzo.",
            likes: 23,
            dislikes: 0,
          },
          {
            id: "4-3-2",
            displayName: "Meteo Lugo",
            handle: "@meteolugo",
            initials: "ML",
            postedAt: minutesAgo(16),
            text: "Nuestra estación marca 12 litros en 20 minutos. Alerta en comarcas interiores.",
            likes: 19,
            dislikes: 0,
          },
        ],
      },
      {
        id: "4-d1",
        displayName: "Radar Castilla",
        handle: "@radarcastilla",
        initials: "RC",
        postedAt: minutesAgo(15),
        text: "Secuencia del radar mostrando la celda que cruza el Bierzo. Incluimos acumulado previsto y ráfagas.",
        likes: 54,
        dislikes: 1,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "4-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1476611338391-6f395a0ebc71?auto=format&fit=crop&w=1400&q=80",
              alt: "Mapa de radar con acumulados previstos",
            },
            {
              id: "4-d1-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80",
              alt: "Ráfagas de viento en el frente frío",
            },
          ],
          links: [],
        },
      },
      {
        id: "4-d2",
        displayName: "Alertas Galicia",
        handle: "@alertas_gal",
        initials: "AG",
        postedAt: minutesAgo(12),
        text: "El modelo AROME rebaja la intensidad en Lugo; el aviso rojo no aplica al interior según últimos pases.",
        likes: 37,
        dislikes: 5,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "4-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1502303756782-975c768d6563?auto=format&fit=crop&w=1400&q=80",
              alt: "Salida modelo AROME sobre Galicia",
            },
          ],
          links: [],
        },
      },
    ],
  },
  {
    id: 5,
    displayName: "TecnoFiles",
    handle: "@tecnofiles",
    initials: "TF",
    tone: "Tecnología",
    postedAt: daysAgo(1),
    text:
      "Meta adelantó en exclusiva que probará etiquetas obligatorias para contenidos generados por IA en Stories. El test inicial cubre 12 países y tendrá revisión en vivo con moderadores regionales.",
    stats: { replies: 178, retweets: 402, likes: 2190, dislikes: 58, views: 302500 },
    comments: [
      {
        id: "5-1",
        displayName: "Noelia Codes",
        handle: "@noeliacodes",
        initials: "NC",
        postedAt: hoursAgo(19),
        text: "Esto obliga a TikTok a mover ficha en disclosure. Revisen la letra pequeña: penalización si ocultas procedencia.",
        likes: 267,
        dislikes: 15,
        isVerified: true,
        replies: [
          {
            id: "5-1-1",
            displayName: "LegalTech Now",
            handle: "@legaltechnow",
            initials: "LN",
            postedAt: hoursAgo(18.7),
            text: "El contrato piloto obliga a etiquetar antes de las 24 horas o se suspende la cuenta publicitaria.",
            likes: 46,
            dislikes: 2,
          },
        ],
      },
      {
        id: "5-2",
        displayName: "Streaming Insider",
        handle: "@streaming_ins",
        initials: "SI",
        postedAt: hoursAgo(18.4),
        text: "Las agencias ya piden dashboard compartido para revisar cuántas piezas detectó la IA. Buen paso.",
        likes: 189,
        dislikes: 9,
        replies: [
          {
            id: "5-2-1",
            displayName: "MarTech Club",
            handle: "@martech_club",
            initials: "MC",
            postedAt: hoursAgo(18.1),
            text: "Meta incluirá alerta push para creativos cuando el clasificador marque una historia como IA.",
            likes: 28,
            dislikes: 1,
          },
        ],
      },
      {
        id: "5-3",
        displayName: "Javi Moderador",
        handle: "@javier_mod",
        initials: "JM",
        postedAt: hoursAgo(17.9),
        text: "Trabajo en el piloto. El etiquetado se añade en menos de 45 segundos tras subir la historia.",
        likes: 165,
        dislikes: 6,
        replies: [
          {
            id: "5-3-1",
            displayName: "IA Policies",
            handle: "@iapolicies",
            initials: "IP",
            postedAt: hoursAgo(17.5),
            text: "¿Aplicará también a reels patrocinados? El documento interno lo deja en manos del anunciante.",
            likes: 24,
            dislikes: 2,
          },
        ],
      },
      {
        id: "5-d1",
        displayName: "LegalTech Now",
        handle: "@legaltechnow",
        initials: "LN",
        postedAt: hoursAgo(17.4),
        text: "Publicamos captura del contrato piloto donde se detalla el campo obligatorio para marcar IA.",
        likes: 72,
        dislikes: 3,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "5-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=80",
              alt: "Captura de contrato piloto de etiquetado IA",
            },
            {
              id: "5-d1-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80",
              alt: "Detalle de cláusulas de disclosure",
            },
          ],
          links: [],
        },
      },
      {
        id: "5-d2",
        displayName: "IA Policies",
        handle: "@iapolicies",
        initials: "IP",
        postedAt: hoursAgo(17.2),
        text: "El documento interno contradice el tiempo de 45 segundos: en pruebas tardó casi 3 minutos.",
        likes: 58,
        dislikes: 6,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "5-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80&sat=-20",
              alt: "Captura de cronómetro del flujo de etiquetado",
            },
          ],
          links: [],
        },
      },
    ],
  },
  {
    id: 6,
    displayName: "Cultura Urbana",
    handle: "@culturaurbana",
    initials: "CU",
    tone: "Cultura",
    postedAt: hoursAgo(10.5),
    text:
      "El festival Sonidos del Barrio suma a Trueno, Villano Antillano y Ana Tijoux para el cierre del domingo. Habrá streaming multicámara y acceso libre a archivo de sesiones anteriores.",
    media:
      "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 87, retweets: 245, likes: 1734, dislikes: 19, views: 133800 },
    comments: [
      {
        id: "6-1",
        displayName: "Agenda Indie",
        handle: "@agenda_indie",
        initials: "AI",
        postedAt: hoursAgo(9.8),
        text: "Se agotan los abonos de domingo. El streaming será vía app municipal y YouTube simultáneo.",
        likes: 203,
        dislikes: 5,
        replies: [
          {
            id: "6-1-1",
            displayName: "Ticket Radar",
            handle: "@ticketradar",
            initials: "TR",
            postedAt: hoursAgo(9.5),
            text: "Confirman segunda tanda de entradas el viernes a las 10:00. Venta sólo online.",
            likes: 31,
            dislikes: 1,
          },
        ],
      },
      {
        id: "6-2",
        displayName: "Lupe en Vivo",
        handle: "@lupeenvivo",
        initials: "LV",
        postedAt: hoursAgo(9.1),
        text: "Necesitamos mapa de escenarios. ¿Lo publican mañana?",
        likes: 118,
        dislikes: 7,
        replies: [
          {
            id: "6-2-1",
            displayName: "Cultura Joven",
            handle: "@culturajoven",
            initials: "CJ",
            postedAt: hoursAgo(8.9),
            text: "El área de prensa dijo que suben PDF interactivo con accesos y horarios nocturnos.",
            likes: 22,
            dislikes: 1,
          },
          {
            id: "6-2-2",
            displayName: "Mapa Festival",
            handle: "@mapafestival",
            initials: "MF",
            postedAt: hoursAgo(8.8),
            text: "Preparando versión en Google Maps con rutas accesibles. La compartimos en unas horas.",
            likes: 18,
            dislikes: 0,
          },
        ],
      },
      {
        id: "6-3",
        displayName: "Santiago Crew",
        handle: "@santiagocrew",
        initials: "SC",
        postedAt: hoursAgo(8.7),
        text: "El documental del año pasado quedó libre en Vimeo. Buenísima decisión sumar archivo.",
        likes: 149,
        dislikes: 6,
        replies: [
          {
            id: "6-3-1",
            displayName: "Archivo Sonidos",
            handle: "@archivosonidos",
            initials: "AS",
            postedAt: hoursAgo(8.4),
            text: "Estamos remasterizando los shows de Trueno de 2022. Van a quedar en 4K.",
            likes: 26,
            dislikes: 1,
          },
        ],
      },
      {
        id: "6-d1",
        displayName: "Mapa Festival",
        handle: "@mapafestival",
        initials: "MF",
        postedAt: hoursAgo(8.5),
        text: "Aquí va el plano interactivo con accesos, baños y puntos accesibles. Incluimos miniatura para cada escenario.",
        likes: 84,
        dislikes: 2,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "6-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1523419400524-21184e9b30d8?auto=format&fit=crop&w=1400&q=80",
              alt: "Plano general del festival",
            },
            {
              id: "6-d1-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80",
              alt: "Detalle de escenarios y accesos",
            },
          ],
          links: [],
        },
      },
      {
        id: "6-d2",
        displayName: "Agenda Indie",
        handle: "@agenda_indie",
        initials: "AI",
        postedAt: hoursAgo(8.3),
        text: "El PDF oficial no incluye los showcases de medianoche. Añadimos captura del cronograma que envió producción.",
        likes: 57,
        dislikes: 5,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "6-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1519304754480-3f6f3f6a6519?auto=format&fit=crop&w=1400&q=80",
              alt: "Cronograma alternativo con showcases",
            },
          ],
          links: [],
        },
      },
    ],
  },
  {
    id: 7,
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    tone: "Cobertura",
    postedAt: hoursAgo(6.2),
    text:
      "Arrancamos pruebas de directos híbridos desde la sala de prensa central. Compartimos el montaje con operadores remotos y el feed limpio para sindicaciones locales.",
    stats: { replies: 68, retweets: 152, likes: 980, dislikes: 11, views: 76200 },
    comments: [
      {
        id: "7-1",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatarUrl:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(5.9),
        text: "Confirmen si en el feed limpio va incluido el audio de sala o solo la mezcla de comentaristas.",
        likes: 42,
        dislikes: 1,
        replies: [
          {
            id: "7-1-1",
            displayName: "Agencia Global",
            handle: "@agenciaglobal",
            initials: "AG",
            avatarUrl:
              "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(5.8),
            text: "Enviamos dos pistas: la mezcla internacional y el ambiente de sala independiente.",
            likes: 33,
            dislikes: 0,
          },
          {
            id: "7-1-2",
            displayName: "Lara Campos",
            handle: "@laracampos",
            initials: "LC",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(5.7),
            text: "¿Podéis incluir metadata de idioma en el canal de descripción? Facilita a las radios locales.",
            likes: 21,
            dislikes: 0,
          },
        ],
      },
      {
        id: "7-2",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        avatarUrl:
          "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(5.6),
        text: "En el plano cenital se ven tres focos con parpadeo. ¿Es deliberado o un fallo del dimmer?",
        likes: 18,
        dislikes: 2,
        replies: [
          {
            id: "7-2-1",
            displayName: "Agencia Global",
            handle: "@agenciaglobal",
            initials: "AG",
            avatarUrl:
              "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(5.5),
            text: "Era una prueba de balance. Ajustamos a 24fps para evitar flicker en emisión.",
            likes: 15,
            dislikes: 1,
          },
        ],
      },
      {
        id: "7-3",
        displayName: "Analítica Bruselas",
        handle: "@an_brussels",
        initials: "AB",
        avatarUrl:
          "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(5.4),
        text: "Gracias por compartir el bruto. Vamos a sincronizar subtítulos en francés y neerlandés.",
        likes: 27,
        dislikes: 0,
        replies: [
          {
            id: "7-3-1",
            displayName: "DataHub Energy",
            handle: "@datahub_energy",
            initials: "DE",
            avatarUrl:
              "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(5.2),
            text: "Subimos guía de marcas de tiempo en el drive compartido para facilitar el autogenerado.",
            likes: 13,
            dislikes: 0,
          },
        ],
      },
      {
        id: "7-4",
        displayName: "Foro Energético",
        handle: "@foro_ener",
        initials: "FE",
        avatarUrl:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(5.15),
        text: "¿Podéis fijar un marcador en el minuto 02:10 donde arranca la intervención del portavoz?",
        likes: 19,
        dislikes: 0,
        replies: [],
      },
      {
        id: "7-5",
        displayName: "Archivo Sonidos",
        handle: "@archivosonidos",
        initials: "AS",
        avatarUrl:
          "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(5),
        text: "Si mantenéis la claqueta en plano inicial, podemos alinear los stems de inmediato.",
        likes: 24,
        dislikes: 1,
        replies: [
          {
            id: "7-5-1",
            displayName: "Agencia Global",
            handle: "@agenciaglobal",
            initials: "AG",
            avatarUrl:
              "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
            postedAt: hoursAgo(4.9),
            text: "La mantenemos fija en los tres bloques y añadimos texto de referencia.",
            likes: 16,
            dislikes: 0,
          },
        ],
      },
      {
        id: "7-6",
        displayName: "Periodismo Sin Filtro",
        handle: "@psinfiltro",
        initials: "PF",
        avatarUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(4.85),
        text: "En el modo con comentarios se ve perfecta la señal, gracias. Dejamos marcadores de los mejores momentos.",
        likes: 31,
        dislikes: 2,
        replies: [],
      },
      {
        id: "7-d1",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatarUrl:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(4.7),
        text: "Compartimos captura del feed limpio con doble pista y timecodes para sindicaciones.",
        likes: 44,
        dislikes: 1,
        mode: "discursion",
        intent: "aclarar",
        replies: [],
        attachments: {
          media: [
            {
              id: "7-d1-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80",
              alt: "Captura del feed limpio con timecodes",
            },
            {
              id: "7-d1-media-2",
              type: "image",
              url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
              alt: "Detalle de pistas de audio del directo",
            },
          ],
          links: [],
        },
      },
      {
        id: "7-d2",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        avatarUrl:
          "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80",
        postedAt: hoursAgo(4.6),
        text: "Los focos siguen parpadeando en el plano cenital. Compartimos fotograma que lo muestra.",
        likes: 28,
        dislikes: 4,
        mode: "discursion",
        intent: "refutar",
        replies: [],
        attachments: {
          media: [
            {
              id: "7-d2-media-1",
              type: "image",
              url: "https://images.unsplash.com/photo-1433838552652-f9a46b332c40?auto=format&fit=crop&w=1400&q=80",
              alt: "Fotograma con parpadeo en focos",
            },
          ],
          links: [],
        },
      },
    ],
    attachments: {
      media: [
        {
          id: "7-video-1",
          type: "video",
          url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
        },
        {
          id: "7-img-1",
          type: "image",
          url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
          alt: "Periodistas revisando cintas en sala de edición",
        },
      ],
      links: [],
    },
  },
  ];

  return posts.map(hydratePost);
}
