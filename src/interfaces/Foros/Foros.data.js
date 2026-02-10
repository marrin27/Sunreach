import { getProfileByHandle } from "../../shared/data/profiles";
import { formatRelativeTime } from "../../shared/utils/date";
import { getOpinionsByForumId } from "../../shared/data/opinions";

const FOROS_BASE = [
  {
    id: "foro-alertas-urbanas",
    title: "Alertas urbanas en tiempo real",
    description:
      "Red coordinada para reportar cortes de tráfico, incidencias vecinales y servicios esenciales en cada distrito.",
    bannerUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Panel luminoso de tráfico urbano durante la noche.",
    createdBy: "@tu_redaccion",
    memberCount: 2840,
    discussionCount: 68,
    tabs: ["para-ti", "nacional", "sociedad"],
    members: [
      { handle: "@tu_redaccion", role: "Coordinación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
      { handle: "@SevillaMueve", role: "Moderación" },
    ],
  },
  {
    id: "foro-economia-diaria",
    title: "Economía cotidiana y consumo",
    description:
      "Seguimiento compartido de precios, consumo responsable y cambios en tarifas energéticas que afectan al día a día.",
    bannerUrl:
      "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Persona revisando gráficos económicos en una tableta.",
    createdBy: "@agenciaglobal",
    memberCount: 1920,
    discussionCount: 42,
    tabs: ["para-ti", "nacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@RadioCosta", role: "Datos" },
      { handle: "@tu_redaccion", role: "Moderación" },
    ],
  },
  {
    id: "foro-clima-alertas",
    title: "Clima extremo y emergencias",
    description:
      "Canal para alertas meteorológicas, rutas seguras y reportes de daños tras tormentas.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Nubes de tormenta sobre una ciudad costera.",
    createdBy: "@RadioCosta",
    memberCount: 3210,
    discussionCount: 75,
    tabs: ["para-ti", "sociedad", "internacional"],
    members: [
      { handle: "@RadioCosta", role: "Coordinación" },
      { handle: "@tu_redaccion", role: "Verificación" },
      { handle: "@agenciaglobal", role: "Moderación" },
    ],
  },
  {
    id: "foro-movilidad-urbana",
    title: "Movilidad urbana y transporte",
    description:
      "Mesa abierta para analizar cambios en líneas de transporte, cortes y planes de movilidad sostenible.",
    bannerUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Cruce urbano con tráfico y señalización luminosa.",
    createdBy: "@SevillaMueve",
    memberCount: 1675,
    discussionCount: 39,
    tabs: ["nacional", "sociedad"],
    members: [
      { handle: "@SevillaMueve", role: "Coordinación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
      { handle: "@tu_redaccion", role: "Moderación" },
    ],
  },
  {
    id: "foro-internacional-escala",
    title: "Escala internacional",
    description:
      "Cobertura colaborativa de cumbres, acuerdos multilaterales y coyunturas que impactan en Europa.",
    bannerUrl:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Sala de conferencias con personas en una mesa redonda.",
    createdBy: "@agenciaglobal",
    memberCount: 2450,
    discussionCount: 58,
    tabs: ["internacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@tu_redaccion", role: "Contexto" },
      { handle: "@RadioCosta", role: "Moderación" },
    ],
  },
  {
    id: "foro-barrios-seguros",
    title: "Barrios seguros",
    description:
      "Mapa colaborativo de incidencias, alertas de seguridad y rutas de apoyo vecinal.",
    bannerUrl:
      "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Mapa urbano iluminado sobre una mesa de trabajo.",
    createdBy: "@BilbaoVigilante",
    memberCount: 980,
    discussionCount: 21,
    tabs: ["sociedad", "nacional"],
    members: [
      { handle: "@BilbaoVigilante", role: "Coordinación" },
      { handle: "@SevillaMueve", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-cultura-local",
    title: "Cultura local y agendas",
    description:
      "Agenda compartida de festivales, exposiciones y encuentros culturales con verificación de horarios.",
    bannerUrl:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Escenario con luces de evento cultural.",
    createdBy: "@RadioCosta",
    memberCount: 1265,
    discussionCount: 34,
    tabs: ["cultura"],
    members: [
      { handle: "@RadioCosta", role: "Coordinación" },
      { handle: "@agenciaglobal", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-deporte-comunidad",
    title: "Deporte comunitario",
    description:
      "Seguimiento de ligas locales, clubes de barrio y cobertura de eventos deportivos con participación ciudadana.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Campo deportivo iluminado al atardecer.",
    createdBy: "@tu_redaccion",
    memberCount: 1540,
    discussionCount: 29,
    tabs: ["deportes"],
    members: [
      { handle: "@tu_redaccion", role: "Coordinación" },
      { handle: "@SevillaMueve", role: "Moderación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
    ],
  },
  {
    id: "foro-investigacion-publica",
    title: "Investigación pública",
    description:
      "Espacio para compartir hallazgos, documentos abiertos y procesos de verificación colaborativa.",
    bannerUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Mesa con documentos y portátiles durante una investigación.",
    createdBy: "@agenciaglobal",
    memberCount: 2110,
    discussionCount: 51,
    tabs: ["para-ti", "nacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@RadioCosta", role: "Documentación" },
      { handle: "@tu_redaccion", role: "Moderación" },
    ],
  },
  {
    id: "foro-vivienda-urbana",
    title: "Vivienda y ciudad",
    description:
      "Conversación sobre alquileres, vivienda pública y reportes de nuevas promociones urbanas.",
    bannerUrl:
      "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Bloques de viviendas en un barrio urbano.",
    createdBy: "@BilbaoVigilante",
    memberCount: 1435,
    discussionCount: 26,
    tabs: ["sociedad", "nacional"],
    members: [
      { handle: "@BilbaoVigilante", role: "Coordinación" },
      { handle: "@SevillaMueve", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-salud-publica",
    title: "Salud pública y bienestar",
    description:
      "Resumenes diarios de campañas, alertas sanitarias y recursos comunitarios verificados.",
    bannerUrl:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Profesionales de salud en un pasillo hospitalario.",
    createdBy: "@RadioCosta",
    memberCount: 1750,
    discussionCount: 33,
    tabs: ["sociedad"],
    members: [
      { handle: "@RadioCosta", role: "Coordinación" },
      { handle: "@agenciaglobal", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-innovacion-local",
    title: "Innovación local",
    description:
      "Buenas prácticas de innovación cívica, pilotos tecnológicos y laboratorios ciudadanos.",
    bannerUrl:
      "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Mesa con prototipos tecnológicos y portátiles.",
    createdBy: "@tu_redaccion",
    memberCount: 1180,
    discussionCount: 19,
    tabs: ["cultura", "sociedad"],
    members: [
      { handle: "@tu_redaccion", role: "Coordinación" },
      { handle: "@agenciaglobal", role: "Mentoría" },
      { handle: "@RadioCosta", role: "Moderación" },
    ],
  },
  {
    id: "foro-deportes-elite",
    title: "Deportes de élite",
    description:
      "Cobertura cruzada de competiciones internacionales, análisis de rendimiento y agenda de partidos.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Estadio iluminado durante una competición.",
    createdBy: "@agenciaglobal",
    memberCount: 2380,
    discussionCount: 47,
    tabs: ["deportes", "internacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@tu_redaccion", role: "Moderación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
    ],
  },
];


const MAX_FORUM_RULES = 10;

const buildForumRules = (forumTitle) => {
  const normalizedTitle = forumTitle ?? "el foro";
  return [
    `Publica contenido verificable y relacionado con ${normalizedTitle.toLowerCase()}.`,
    "Usa un lenguaje respetuoso en opiniones y respuestas.",
    "Evita duplicados; añade contexto nuevo antes de publicar.",
    "No compartas datos personales ni información sensible.",
    "Incluye fuentes cuando afirmes cifras o hechos relevantes.",
    "No utilices títulos engañosos ni fuera de contexto.",
    "Señala claramente cuando una publicación sea actualización de otra.",
  ].slice(0, MAX_FORUM_RULES);
};

const FOROS_BY_TAB = {
  "para-ti": [
    "foro-alertas-urbanas",
    "foro-economia-diaria",
    "foro-clima-alertas",
    "foro-investigacion-publica",
    "foro-innovacion-local",
    "foro-deporte-comunidad",
  ],
  internacional: ["foro-internacional-escala", "foro-clima-alertas", "foro-deportes-elite"],
  nacional: [
    "foro-alertas-urbanas",
    "foro-economia-diaria",
    "foro-movilidad-urbana",
    "foro-barrios-seguros",
    "foro-vivienda-urbana",
    "foro-investigacion-publica",
  ],
  sociedad: [
    "foro-alertas-urbanas",
    "foro-clima-alertas",
    "foro-movilidad-urbana",
    "foro-barrios-seguros",
    "foro-vivienda-urbana",
    "foro-salud-publica",
    "foro-innovacion-local",
  ],
  cultura: ["foro-cultura-local", "foro-innovacion-local"],
  deportes: ["foro-deporte-comunidad", "foro-deportes-elite"],
};

const hydrateForumMember = (member) => {
  const profile = getProfileByHandle(member.handle);
  return {
    ...member,
    profile,
  };
};

const hydrateForum = (forum) => {
  const createdByProfile = getProfileByHandle(forum.createdBy);
  const rawRules = Array.isArray(forum.rules) ? forum.rules : buildForumRules(forum.title);
  const rules = rawRules.filter(Boolean).slice(0, MAX_FORUM_RULES);
  return {
    ...forum,
    rules,
    createdAt: forum.createdAt ?? "2024-01-15T09:00:00.000Z",
    createdBy: createdByProfile,
    members: forum.members.map(hydrateForumMember),
  };
};

const FOROS_INDEX = new Map(FOROS_BASE.map((forum) => [forum.id, hydrateForum(forum)]));

const normalizeForumId = (title = "") =>
  `foro-${title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")}-${Date.now()}`;


export const FOROS_FEATURED_SOURCES = [
  "@tu_redaccion",
  "@agenciaglobal",
  "@BilbaoVigilante",
  "@SevillaMueve",
  "@RadioCosta",
]
  .map((handle) => getProfileByHandle(handle))
  .filter(Boolean)
  .map((profile) => ({
    id: profile.id,
    displayName: profile.displayName,
    handle: profile.handle,
    initials: profile.initials,
    description: profile.bio,
    avatarUrl: profile.avatarUrl,
    avatarColor: profile.avatarColor,
  }));

export const getForosForTab = (tabId) => {
  const orderedIds = FOROS_BY_TAB[tabId] ?? [];
  if (orderedIds.length) {
    return orderedIds.map((id) => FOROS_INDEX.get(id)).filter(Boolean);
  }

  return Array.from(FOROS_INDEX.values());
};

export const getForoById = (forumId) => {
  if (!forumId) {
    return null;
  }
  return FOROS_INDEX.get(forumId) ?? null;
};

const FORO_DRAFT_PUBLICATIONS = [];
const FORO_DRAFT_OPINIONS = [];

const sortByPostedAtDesc = (a, b) =>
  new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();

const annotateRelativeDate = (postedAt) => formatRelativeTime(postedAt) || "";

export const publishForoDraftPublication = ({ forumId, post, forumOnly = false } = {}) => {
  if (!forumId || !post?.id) {
    return null;
  }

  const entry = { ...post, forumId, forumOnly: Boolean(forumOnly) };
  FORO_DRAFT_PUBLICATIONS.unshift(entry);
  return entry;
};

export const publishForoDraftOpinion = ({ forumId, opinion, forumOnly = false } = {}) => {
  if (!forumId || !opinion?.id) {
    return null;
  }

  const entry = { ...opinion, forumId, forumOnly: Boolean(forumOnly) };
  FORO_DRAFT_OPINIONS.unshift(entry);
  return entry;
};

export const getForoOpinions = (forumId) => {
  const baseOpinions = getOpinionsByForumId(forumId);
  const draftOpinions = FORO_DRAFT_OPINIONS.filter((entry) => entry.forumId === forumId);

  return [...draftOpinions, ...baseOpinions].sort(sortByPostedAtDesc);
};

export const getForoPublications = (forumId) => {
  const forum = getForoById(forumId);
  if (!forum) {
    return [];
  }

  const publicationsIndex = new Map();

  forum.members.forEach((member) => {
    const profile = member.profile ?? getProfileByHandle(member.handle);
    const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];
    timeline.forEach((post) => {
      if (!post?.id || publicationsIndex.has(post.id)) {
        return;
      }
      publicationsIndex.set(post.id, post);
    });
  });

  FORO_DRAFT_PUBLICATIONS.filter((entry) => entry.forumId === forumId).forEach((entry) => {
    if (!entry?.id || publicationsIndex.has(entry.id)) {
      return;
    }
    publicationsIndex.set(entry.id, entry);
  });

  return Array.from(publicationsIndex.values()).sort(sortByPostedAtDesc);
};

const FORO_NEWS_GROUP_SIZE = 2;

const buildForoNewsItems = (forumId, publications = []) => {
  if (!forumId || publications.length === 0) {
    return [];
  }

  const items = [];
  for (let index = 0; index < publications.length; index += FORO_NEWS_GROUP_SIZE) {
    const posts = publications.slice(index, index + FORO_NEWS_GROUP_SIZE);
    if (!posts.length) {
      continue;
    }

    const headline = posts[0]?.text ?? "";
    items.push({
      id: `${forumId}-news-${index + 1}`,
      title: headline,
      posts,
      postCount: posts.length,
      relativeDateLabel: annotateRelativeDate(posts[0]?.postedAt),
      forumOnly: posts.every((post) => post.forumOnly),
    });
  }

  return items;
};

const buildForoOpinionItems = (forumId, opinions = []) => {
  if (!forumId || opinions.length === 0) {
    return [];
  }

  const items = [];
  for (let index = 0; index < opinions.length; index += FORO_NEWS_GROUP_SIZE) {
    const groupedOpinions = opinions.slice(index, index + FORO_NEWS_GROUP_SIZE);
    if (!groupedOpinions.length) {
      continue;
    }

    items.push({
      id: `${forumId}-opinion-${index + 1}`,
      title: groupedOpinions[0]?.context ?? "",
      opinions: groupedOpinions,
      opinionCount: groupedOpinions.length,
      relativeDateLabel: annotateRelativeDate(groupedOpinions[0]?.postedAt),
      forumOnly: groupedOpinions.every((opinion) => opinion.forumOnly),
    });
  }

  return items;
};

export const getForoNewsItems = (forumId) => {
  const publications = getForoPublications(forumId);
  return buildForoNewsItems(forumId, publications);
};

export const getForoOpinionItems = (forumId) => {
  const opinions = getForoOpinions(forumId);
  return buildForoOpinionItems(forumId, opinions);
};


export const getForoRules = (forumId) => {
  const forum = getForoById(forumId);
  return Array.isArray(forum?.rules) ? forum.rules.slice(0, MAX_FORUM_RULES) : [];
};


export const getForosByMemberHandle = (handle) => {
  if (!handle) {
    return [];
  }

  return Array.from(FOROS_INDEX.values()).filter((forum) =>
    forum.members.some((member) => member.handle === handle)
  );
};

export const createForum = ({ title, description, bannerUrl, createdBy, rules = [] } = {}) => {
  if (!title || !createdBy) {
    return null;
  }

  const forum = hydrateForum({
    id: normalizeForumId(title),
    title,
    description,
    bannerUrl:
      bannerUrl ??
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: `Banner del foro ${title}`,
    createdBy,
    memberCount: 1,
    discussionCount: 0,
    tabs: ["para-ti", "nacional"],
    rules: Array.isArray(rules) ? rules : [],
    members: [{ handle: createdBy, role: "Coordinación" }],
    createdAt: new Date().toISOString(),
  });

  FOROS_INDEX.set(forum.id, forum);

  Object.keys(FOROS_BY_TAB).forEach((tabId) => {
    if (forum.tabs.includes(tabId)) {
      FOROS_BY_TAB[tabId] = [forum.id, ...(FOROS_BY_TAB[tabId] ?? [])];
    }
  });

  return forum;
};
