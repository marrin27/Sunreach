import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { formatRelativeTime } from "../../shared/utils/date";
import { getOpinionsByForumId } from "../../shared/data/opinions";

const FORUM_MEMBER_LIMIT = 20;

export const FORUM_ROLE = {
  ADMIN: "admin",
  MODERATOR: "moderador",
  MEMBER: "miembro",
};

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
      { handle: "@tu_redaccion", role: FORUM_ROLE.ADMIN },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MODERATOR },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MEMBER },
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
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@RadioCosta", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@RadioCosta", role: FORUM_ROLE.ADMIN },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MODERATOR },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MEMBER },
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
      { handle: "@SevillaMueve", role: FORUM_ROLE.ADMIN },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MODERATOR },
      { handle: "@RadioCosta", role: FORUM_ROLE.MEMBER },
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
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.ADMIN },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@RadioCosta", role: FORUM_ROLE.ADMIN },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@tu_redaccion", role: FORUM_ROLE.ADMIN },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MODERATOR },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MEMBER },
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
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@RadioCosta", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.ADMIN },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@RadioCosta", role: FORUM_ROLE.ADMIN },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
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
      { handle: "@tu_redaccion", role: FORUM_ROLE.ADMIN },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MODERATOR },
      { handle: "@RadioCosta", role: FORUM_ROLE.MEMBER },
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
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MODERATOR },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MEMBER },
    ],
  },
];


const MAX_FORUM_RULES = 10;

const nowIso = () => new Date().toISOString();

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

const getForumMemberRoleMap = (forum) => {
  const roleMap = new Map();
  (forum?.members ?? []).forEach((member) => {
    const normalizedHandle = normalizeProfileHandle(member.handle);
    if (!normalizedHandle || roleMap.has(normalizedHandle)) {
      return;
    }
    roleMap.set(normalizedHandle, member.role ?? FORUM_ROLE.MEMBER);
  });
  return roleMap;
};

const annotateCommentWithRole = (comment, roleMap) => {
  const normalizedHandle = normalizeProfileHandle(comment?.handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...comment,
    authorForumRole,
    replies: (comment?.replies ?? []).map((reply) => annotateCommentWithRole(reply, roleMap)),
  };
};

const annotatePostWithRole = (post, roleMap) => {
  const normalizedHandle = normalizeProfileHandle(post?.handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...post,
    authorForumRole,
    comments: (post?.comments ?? []).map((comment) => annotateCommentWithRole(comment, roleMap)),
  };
};

const annotateOpinionWithRole = (opinion, roleMap) => {
  const handle = opinion?.createdBy?.handle ?? opinion?.handle;
  const normalizedHandle = normalizeProfileHandle(handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...opinion,
    authorForumRole,
    comments: (opinion?.comments ?? []).map((comment) => annotateCommentWithRole(comment, roleMap)),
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
    bannedHandles: Array.isArray(forum.bannedHandles) ? forum.bannedHandles : [],
    members: forum.members.map((member) => hydrateForumMember({
      ...member,
      memberSince: member.memberSince ?? forum.createdAt ?? nowIso(),
    })),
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
  const forum = getForoById(forumId);
  const roleMap = getForumMemberRoleMap(forum);
  const baseOpinions = getOpinionsByForumId(forumId);
  const draftOpinions = FORO_DRAFT_OPINIONS.filter((entry) => entry.forumId === forumId);

  return [...draftOpinions, ...baseOpinions]
    .map((opinion) => annotateOpinionWithRole(opinion, roleMap))
    .sort(sortByPostedAtDesc);
};

export const getForoPublications = (forumId) => {
  const forum = getForoById(forumId);
  if (!forum) {
    return [];
  }

  const publicationsIndex = new Map();
  const roleMap = getForumMemberRoleMap(forum);

  forum.members.forEach((member) => {
    const profile = member.profile ?? getProfileByHandle(member.handle);
    const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];
    timeline.forEach((post) => {
      if (!post?.id || publicationsIndex.has(post.id)) {
        return;
      }
      publicationsIndex.set(
        post.id,
        annotatePostWithRole(
          {
            ...post,
            forumId,
          },
          roleMap
        )
      );
    });
  });

  FORO_DRAFT_PUBLICATIONS.filter((entry) => entry.forumId === forumId).forEach((entry) => {
    if (!entry?.id || publicationsIndex.has(entry.id)) {
      return;
    }
    publicationsIndex.set(entry.id, annotatePostWithRole(entry, roleMap));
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


export const getForumRoleForHandle = (forumId, handle = CURRENT_PROFILE_HANDLE) => {
  const forum = getForoById(forumId);
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!forum || !normalizedHandle) return null;
  return forum.members.find((member) => normalizeProfileHandle(member.handle) === normalizedHandle)?.role ?? null;
};

const getEligibleAdminReplacement = (forum) => {
  const members = [...(forum?.members ?? [])];
  const moderators = members
    .filter((member) => member.role === FORUM_ROLE.MODERATOR)
    .sort((a, b) => new Date(a.memberSince).getTime() - new Date(b.memberSince).getTime());
  if (moderators.length) return moderators[0];
  const regularMembers = members
    .filter((member) => member.role === FORUM_ROLE.MEMBER)
    .sort((a, b) => new Date(a.memberSince).getTime() - new Date(b.memberSince).getTime());
  return regularMembers[0] ?? null;
};

export const setForumMemberRole = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, targetHandle, nextRole } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const normalizedTarget = normalizeProfileHandle(targetHandle);
  if (!forum || actorRole !== FORUM_ROLE.ADMIN || !normalizedTarget) return { success: false, reason: "forbidden" };

  const member = forum.members.find((entry) => normalizeProfileHandle(entry.handle) === normalizedTarget);
  if (!member || member.role === FORUM_ROLE.ADMIN || ![FORUM_ROLE.MODERATOR, FORUM_ROLE.MEMBER].includes(nextRole)) {
    return { success: false, reason: "invalid" };
  }

  member.role = nextRole;
  return { success: true, forum };
};

export const transferForumAdmin = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, targetHandle } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const normalizedActor = normalizeProfileHandle(actorHandle);
  const normalizedTarget = normalizeProfileHandle(targetHandle);
  if (!forum || actorRole !== FORUM_ROLE.ADMIN || !normalizedTarget) return { success: false, reason: "forbidden" };

  const actorMember = forum.members.find((entry) => normalizeProfileHandle(entry.handle) === normalizedActor);
  const targetMember = forum.members.find((entry) => normalizeProfileHandle(entry.handle) === normalizedTarget);
  if (!actorMember || !targetMember || targetMember.role !== FORUM_ROLE.MODERATOR) {
    return { success: false, reason: "invalid" };
  }

  actorMember.role = FORUM_ROLE.MODERATOR;
  targetMember.role = FORUM_ROLE.ADMIN;
  return { success: true, forum };
};

export const moderateForumMember = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, targetHandle, action = "expel" } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const targetRole = getForumRoleForHandle(forumId, targetHandle);
  const normalizedTarget = normalizeProfileHandle(targetHandle);
  if (!forum || !normalizedTarget || ![FORUM_ROLE.ADMIN, FORUM_ROLE.MODERATOR].includes(actorRole)) {
    return { success: false, reason: "forbidden" };
  }
  if (!targetRole || targetRole === FORUM_ROLE.ADMIN || actorRole === targetRole || (actorRole === FORUM_ROLE.MODERATOR && targetRole === FORUM_ROLE.MODERATOR)) {
    return { success: false, reason: "invalid-target" };
  }

  forum.members = forum.members.filter((member) => normalizeProfileHandle(member.handle) !== normalizedTarget);
  forum.memberCount = Math.max(0, forum.memberCount - 1);
  if (action === "ban") {
    forum.bannedHandles = Array.from(new Set([...(forum.bannedHandles ?? []), normalizedTarget]));
  }
  return { success: true, forum };
};

const FORO_DRAFT_COMMUNICATIONS = [
  {
    id: "foro-alertas-urbanas-communication-seed-1",
    context:
      "Comunicado de moderación: durante la alerta de tráfico priorizaremos incidencias verificadas con ubicación exacta para evitar duplicados.",
    postedAt: "2026-01-12T08:30:00.000Z",
    status: "active",
    format: "default",
    createdBy: getProfileByHandle("@BilbaoVigilante"),
    displayName: getProfileByHandle("@BilbaoVigilante")?.displayName,
    handle: getProfileByHandle("@BilbaoVigilante")?.handle,
    initials: getProfileByHandle("@BilbaoVigilante")?.initials,
    avatarUrl: getProfileByHandle("@BilbaoVigilante")?.avatarUrl,
    stats: { replies: 6, retweets: 2, likes: 18, dislikes: 1, views: 243 },
    comments: [],
    forumId: "foro-alertas-urbanas",
    forumOnly: true,
  },
  {
    id: "foro-economia-diaria-communication-seed-1",
    context:
      "Comunicado oficial: el hilo de tarifas energéticas se centraliza en una sola publicación para consolidar fuentes y actualizaciones horarias.",
    postedAt: "2026-01-11T16:10:00.000Z",
    status: "active",
    format: "default",
    createdBy: getProfileByHandle("@agenciaglobal"),
    displayName: getProfileByHandle("@agenciaglobal")?.displayName,
    handle: getProfileByHandle("@agenciaglobal")?.handle,
    initials: getProfileByHandle("@agenciaglobal")?.initials,
    avatarUrl: getProfileByHandle("@agenciaglobal")?.avatarUrl,
    stats: { replies: 9, retweets: 4, likes: 27, dislikes: 0, views: 512 },
    comments: [],
    forumId: "foro-economia-diaria",
    forumOnly: true,
  },
  {
    id: "foro-clima-alertas-communication-seed-1",
    context:
      "Comunicación de moderación: en episodios de viento fuerte marcad si la vía está cortada o solo parcialmente afectada para mejorar el mapa compartido.",
    postedAt: "2026-01-10T11:45:00.000Z",
    status: "active",
    format: "default",
    createdBy: getProfileByHandle("@tu_redaccion"),
    displayName: getProfileByHandle("@tu_redaccion")?.displayName,
    handle: getProfileByHandle("@tu_redaccion")?.handle,
    initials: getProfileByHandle("@tu_redaccion")?.initials,
    avatarUrl: getProfileByHandle("@tu_redaccion")?.avatarUrl,
    stats: { replies: 4, retweets: 1, likes: 14, dislikes: 0, views: 188 },
    comments: [],
    forumId: "foro-clima-alertas",
    forumOnly: true,
  },
];

export const publishForoCommunication = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, context } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const author = getProfileByHandle(actorHandle);
  if (!forum || !author || ![FORUM_ROLE.ADMIN, FORUM_ROLE.MODERATOR].includes(actorRole)) {
    return null;
  }

  const entry = {
    id: `${forumId}-communication-${Date.now()}`,
    context: context?.trim() || `Comunicación oficial de ${forum.title}.`,
    postedAt: nowIso(),
    status: "active",
    format: "default",
    createdBy: author,
    displayName: author.displayName,
    handle: author.handle,
    initials: author.initials,
    avatarUrl: author.avatarUrl,
    stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 0 },
    comments: [],
    forumId,
    forumOnly: true,
  };

  FORO_DRAFT_COMMUNICATIONS.unshift(entry);
  return entry;
};

export const getForoCommunicationItems = (forumId) => {
  const forum = getForoById(forumId);
  const roleMap = getForumMemberRoleMap(forum);
  const entries = FORO_DRAFT_COMMUNICATIONS
    .filter((entry) => entry.forumId === forumId)
    .map((entry) => annotateOpinionWithRole(entry, roleMap));
  return buildForoOpinionItems(forumId ? `${forumId}-communication` : "", entries);
};

export const reportForumContent = ({ forumId, contentId, contentType = "noticia", reporterHandle = CURRENT_PROFILE_HANDLE } = {}) => {
  if (!forumId || !contentId || !reporterHandle) return { success: false };
  return { success: true, reportId: `${forumId}-${contentType}-${contentId}-${Date.now()}` };
};

export const getForosByMemberHandle = (handle) => {
  if (!handle) {
    return [];
  }

  return Array.from(FOROS_INDEX.values()).filter((forum) =>
    forum.members.some((member) => member.handle === handle)
  );
};

export const getForumMemberLimit = () => FORUM_MEMBER_LIMIT;

export const canCreateOrJoinMoreForums = (handle = CURRENT_PROFILE_HANDLE) =>
  getForosByMemberHandle(handle).length < FORUM_MEMBER_LIMIT;

export const toggleForumMembership = ({ forumId, handle = CURRENT_PROFILE_HANDLE } = {}) => {
  const forum = getForoById(forumId);
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!forum || !normalizedHandle) {
    return { success: false, reason: "invalid" };
  }

  const isBanned = (forum.bannedHandles ?? []).some((entry) => normalizeProfileHandle(entry) === normalizedHandle);
  if (isBanned) {
    return { success: false, reason: "banned", forum };
  }

  const isMember = forum.members.some(
    (member) => normalizeProfileHandle(member.handle) === normalizedHandle
  );

  if (isMember) {
    const leavingMember = forum.members.find((member) => normalizeProfileHandle(member.handle) === normalizedHandle);
    forum.members = forum.members.filter(
      (member) => normalizeProfileHandle(member.handle) !== normalizedHandle
    );
    forum.memberCount = Math.max(0, forum.memberCount - 1);

    if (leavingMember?.role === FORUM_ROLE.ADMIN && forum.members.length > 0) {
      const replacement = getEligibleAdminReplacement(forum);
      if (replacement) {
        replacement.role = FORUM_ROLE.ADMIN;
      }
    }

    return { success: true, status: "left", forum };
  }

  if (!canCreateOrJoinMoreForums(normalizedHandle)) {
    return { success: false, reason: "limit", limit: FORUM_MEMBER_LIMIT, forum };
  }

  forum.members = [...forum.members, { handle: normalizedHandle, role: FORUM_ROLE.MEMBER, profile: getProfileByHandle(normalizedHandle), memberSince: nowIso() }];
  forum.memberCount += 1;
  return { success: true, status: "joined", forum };
};

export const createForum = ({ title, description, bannerUrl, createdBy, rules = [] } = {}) => {
  if (!title || !createdBy) {
    return null;
  }

  if (!canCreateOrJoinMoreForums(createdBy)) {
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
    members: [{ handle: createdBy, role: FORUM_ROLE.ADMIN, memberSince: nowIso() }],
    bannedHandles: [],
    createdAt: nowIso(),
  });

  FOROS_INDEX.set(forum.id, forum);

  Object.keys(FOROS_BY_TAB).forEach((tabId) => {
    if (forum.tabs.includes(tabId)) {
      FOROS_BY_TAB[tabId] = [forum.id, ...(FOROS_BY_TAB[tabId] ?? [])];
    }
  });

  return forum;
};

export const updateForum = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, patch = {} } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  if (!forum || actorRole !== FORUM_ROLE.ADMIN) {
    return { success: false, reason: "forbidden" };
  }

  const nextTitle = typeof patch.title === "string" ? patch.title.trim() : forum.title;
  if (!nextTitle) {
    return { success: false, reason: "validation", field: "title" };
  }

  const nextDescription =
    typeof patch.description === "string" ? patch.description.trim() : forum.description;
  const nextRules = Array.isArray(patch.rules)
    ? patch.rules.map((rule) => rule.trim()).filter(Boolean).slice(0, MAX_FORUM_RULES)
    : forum.rules;

  forum.title = nextTitle;
  forum.description = nextDescription;
  forum.rules = nextRules;
  forum.bannerUrl = patch.bannerUrl ?? forum.bannerUrl;
  forum.bannerAlt = patch.bannerAlt ?? forum.bannerAlt;

  return { success: true, forum };
};
