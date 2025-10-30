// Registro compartido de perfiles utilizado por la aplicación para poblar
// la vista dedicada y enriquecer los datos mínimos que llegan desde otras
// interfaces. Cada entrada describe la información pública del perfil y su
// actividad reciente en un formato compatible con el componente Post.
export const PROFILE_DATASET = {
  "@agenciaglobal": {
    id: "agenciaglobal",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    isVerified: true,
    avatarColor: "#1d4ed8",
    coverImage:
      "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Redacción con pantallas encendidas mostrando gráficas y mapas en directo.",
    bio:
      "Periodismo colaborativo en tiempo real. Cobertura especial de cumbres, alertas urbanas y verificaciones en directo.",
    location: "Bruselas · Madrid",
    website: "agenciaglobal.media/directos",
    joined: "Unida en marzo de 2014",
    stats: {
      following: 812,
      followers: 125400,
      posts: 3402,
      highlights: 56,
    },
    highlights: [
      "Ganadora del premio Redacciones Conectadas 2023",
      "Enlace permanente con 28 corresponsales ciudadanos",
      "Alertas verificadas en menos de 8 minutos",
    ],
    mutualConnections: [
      {
        id: "laracampos",
        displayName: "Lara Campos",
        handle: "@laracampos",
        initials: "LC",
      },
      {
        id: "marcos-datos",
        displayName: "Marcos Datos",
        handle: "@datosmarcos",
        initials: "MD",
      },
      {
        id: "bruselas-analitica",
        displayName: "Analítica Bruselas",
        handle: "@an_brussels",
        initials: "AB",
      },
    ],
    recommendedProfiles: [
      {
        id: "gabriela-costa",
        displayName: "Gabriela Costa",
        handle: "@gabriela_costa",
        initials: "GC",
        description: "Periodista de datos urbanos en Agencia Territorio.",
      },
      {
        id: "ines-fiscal",
        displayName: "Inés Fiscal",
        handle: "@inesfiscal",
        initials: "IF",
        description: "Editora de investigación en Periodismo Federal.",
      },
      {
        id: "marina-sola",
        displayName: "Marina Solà",
        handle: "@marinasola",
        initials: "MS",
        description: "Corresponsal europea en Diario Horizonte.",
      },
    ],
    timeline: [
      {
        id: "ag-001",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "Pinned",
        tone: "Última hora",
        postedAt: "2024-10-18T07:40:00.000Z",
        text:
          "Hilo verificado | El Consejo Europeo aprueba el mecanismo de ajuste eléctrico. Añadimos una infografía interactiva con el impacto por región.",
        media:
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
        stats: { replies: 328, retweets: 712, likes: 2480, dislikes: 31, views: 210400 },
        comments: [
          {
            id: "ag-001-c1",
            displayName: "Lara Campos",
            handle: "@laracampos",
            initials: "LC",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: "2024-10-18T08:05:00.000Z",
            time: "35 m",
            text:
              "Ojo al impacto regional del mecanismo. Están revisando contratos marco con comercializadoras locales en menos de 48 h.",
            likes: 214,
            dislikes: 4,
            isVerified: true,
            replies: [
              {
                id: "ag-001-c1-r1",
                displayName: "DataHub Energy",
                handle: "@datahub_energy",
                initials: "DE",
                avatarUrl:
                  "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:12:00.000Z",
                text: "Tablero actualizado con las series horarias, añadimos comparativa con el trimestre anterior.",
                likes: 61,
                dislikes: 1,
              },
              {
                id: "ag-001-c1-r2",
                displayName: "María Grid",
                handle: "@maria_grid",
                initials: "MG",
                avatarUrl:
                  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:18:00.000Z",
                text: "Las comunidades energéticas piden sesión técnica esta tarde. Abrimos hilo colaborativo para preguntas.",
                likes: 43,
                dislikes: 0,
              },
            ],
          },
          {
            id: "ag-001-c2",
            displayName: "Periodismo Sin Filtro",
            handle: "@psinfiltro",
            initials: "PF",
            avatarUrl:
              "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
            postedAt: "2024-10-18T08:02:00.000Z",
            time: "38 m",
            text:
              "Confirmado: la cláusula de emergencia contempla revisar los cupos de importación LNG cada 90 días.",
            likes: 87,
            dislikes: 3,
            replies: [
              {
                id: "ag-001-c2-r1",
                displayName: "Analítica Bruselas",
                handle: "@an_brussels",
                initials: "AB",
                avatarUrl:
                  "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:10:00.000Z",
                text: "Ese anexo detalla qué industrias tendrán acceso prioritario. Subimos extracto al drive comunitario.",
                likes: 38,
                dislikes: 2,
              },
            ],
          },
        ],
      },
      {
        id: "ag-002",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "1 h",
        postedAt: "2024-10-18T09:20:00.000Z",
        text:
          "Nueva alerta de movilidad: la línea 6 de metro reduce frecuencia por mantenimiento. Compartimos alternativas y mapa actualizado.",
        stats: { replies: 91, retweets: 203, likes: 980, dislikes: 6, views: 54300 },
        comments: [
          {
            id: "ag-002-c1",
            displayName: "Movilidad Bilbao",
            handle: "@BilbaoMov",
            initials: "MB",
            avatarUrl:
              "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
            postedAt: "2024-10-18T09:05:00.000Z",
            time: "15 m",
            text:
              "Añadimos mapa colaborativo con las paradas en servicio y los refuerzos de autobús lanzadera.",
            likes: 54,
            dislikes: 1,
            replies: [],
          },
        ],
      },
      {
        id: "ag-003",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "3 h",
        postedAt: "2024-10-18T07:00:00.000Z",
        media:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
        text:
          "En directo desde el centro de coordinación ciudadana. Voluntariado local activa red de apoyo logístico para barrios sin suministro eléctrico.",
        stats: { replies: 64, retweets: 150, likes: 1340, dislikes: 12, views: 86500 },
        comments: [],
      },
      {
        id: "ag-004",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "Ayer",
        postedAt: "2024-10-17T19:10:00.000Z",
        text:
          "Abrimos tablero colaborativo para recopilar preguntas ciudadanas sobre el plan energético. Únete al documento compartido y aporta tus dudas.",
        stats: { replies: 43, retweets: 120, likes: 890, dislikes: 4, views: 40210 },
        comments: [],
      },
    ],
    pinnedPostId: "ag-001",
  },
  "@radardeportivo": {
    id: "radardeportivo",
    displayName: "Radar Deportivo",
    handle: "@radardeportivo",
    initials: "RD",
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    isVerified: true,
    avatarColor: "#ea580c",
    coverImage:
      "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Vista aérea de un circuito urbano iluminado al atardecer.",
    bio:
      "Seguimiento minuto a minuto de automovilismo y competiciones híbridas. Telemetría traducida a historias que se entienden.",
    location: "Austin · Londres",
    website: "radardeportivo.live/telemetria",
    joined: "Se unió en julio de 2016",
    stats: {
      following: 423,
      followers: 98200,
      posts: 2860,
      highlights: 41,
    },
    highlights: [
      "Cobertura premiada del Gran Premio de Singapur 2023",
      "Podcast semanal de ingeniería aplicada al deporte",
    ],
    mutualConnections: [
      {
        id: "helenapitlane",
        displayName: "Helena PitLane",
        handle: "@helenapitlane",
        initials: "HP",
      },
      {
        id: "tobias-analytics",
        displayName: "Tobias Analytics",
        handle: "@tobiracing",
        initials: "TA",
      },
    ],
    recommendedProfiles: [
      {
        id: "boxes-latam",
        displayName: "Boxes Latam",
        handle: "@boxeslatam",
        initials: "BL",
        description: "Cubrimos paddocks latinoamericanos con foco técnico.",
      },
      {
        id: "ingeniera-pitwall",
        displayName: "Ingeniera PitWall",
        handle: "@pitwall_ing",
        initials: "PI",
        description: "Análisis de simulaciones y setups con datos abiertos.",
      },
    ],
    timeline: [
      {
        id: "rd-001",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        time: "Pinned",
        postedAt: "2024-10-17T22:15:00.000Z",
        text:
          "Mapa interactivo | Así ajustó McLaren la carga aerodinámica en la curva 11. Comparamos telemetría de Singapur vs Austin.",
        stats: { replies: 117, retweets: 304, likes: 1897, dislikes: 18, views: 154200 },
        comments: [],
      },
      {
        id: "rd-002",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        time: "2 h",
        postedAt: "2024-10-18T08:10:00.000Z",
        text:
          "McLaren mantiene la especificación aerodinámica de Singapur. Norris prioriza estabilidad en curvas medias. Subimos gráfico interactivo.",
        stats: { replies: 96, retweets: 205, likes: 1430, dislikes: 16, views: 98800 },
        comments: [],
      },
      {
        id: "rd-003",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        time: "5 h",
        postedAt: "2024-10-18T05:20:00.000Z",
        media:
          "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
        text:
          "El box prueba nuevo piso con sensores de presión. Mostramos lectura comparada del eje trasero con datos del FP1.",
        stats: { replies: 58, retweets: 129, likes: 960, dislikes: 9, views: 68700 },
        comments: [],
      },
    ],
    pinnedPostId: "rd-001",
  },
};

// Perfil que utiliza la navegación lateral cuando la persona usuaria pulsa el
// botón "Perfil" sin haber seleccionado antes una cuenta concreta.
export const CURRENT_PROFILE_HANDLE = "@agenciaglobal";

// Normaliza un identificador de perfil para que coincida con las claves del
// registro anterior. Se aceptan manejos con o sin @ e incluso nombres sueltos.
export function normalizeProfileHandle(handle, fallbackId) {
  const base = typeof handle === "string" && handle.trim()
    ? handle.trim()
    : typeof fallbackId === "string" && fallbackId.trim()
    ? fallbackId.trim()
    : "";

  if (!base) {
    return null;
  }

  const sanitized = base.startsWith("@") ? base.slice(1) : base;
  const normalized = sanitized.toLowerCase();
  return `@${normalized}`;
}

// Obtiene la ficha completa del perfil solicitada. Si no existe, compone una
// versión mínima con los datos de respaldo entregados por la vista origen para
// evitar pantallas vacías.
export function getProfileByHandle(handle, fallbackProfile = {}) {
  const normalizedHandle = normalizeProfileHandle(handle, fallbackProfile.handle);
  if (!normalizedHandle) {
    return null;
  }

  const registryEntry = PROFILE_DATASET[normalizedHandle];
  if (registryEntry) {
    return registryEntry;
  }

  const displayName =
    fallbackProfile.displayName ||
    normalizedHandle.slice(1).replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const initials =
    fallbackProfile.initials ||
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  return {
    id: normalizedHandle.slice(1),
    displayName,
    handle: normalizedHandle,
    initials,
    avatarUrl: fallbackProfile.avatarUrl || null,
    avatarColor: fallbackProfile.avatarColor || "#2563eb",
    coverImage:
      fallbackProfile.coverImage ||
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    coverAlt: fallbackProfile.coverAlt || "Fotografía abstracta utilizada como cabecera del perfil.",
    bio:
      fallbackProfile.bio ||
      "Perfil en construcción. Añadiremos más información cuando esta cuenta publique su primera actualización.",
    location: fallbackProfile.location || "Ubicación no especificada",
    website: fallbackProfile.website || null,
    joined: fallbackProfile.joined || "Sin fecha de incorporación visible",
    stats: {
      following: fallbackProfile.stats?.following ?? 0,
      followers: fallbackProfile.stats?.followers ?? 0,
      posts: fallbackProfile.stats?.posts ?? 0,
      highlights: fallbackProfile.stats?.highlights ?? 0,
    },
    highlights: fallbackProfile.highlights || [],
    mutualConnections: fallbackProfile.mutualConnections || [],
    recommendedProfiles: fallbackProfile.recommendedProfiles || [],
    timeline: fallbackProfile.timeline || [],
    pinnedPostId: fallbackProfile.pinnedPostId || null,
  };
}
