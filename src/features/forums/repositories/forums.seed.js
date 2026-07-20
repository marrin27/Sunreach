import { getUserByHandle } from "../../../repositories/user/selectors";
import { MAX_FORUM_RULES } from "./forums.constants";
import { buildForumRouteId, buildForumRules, hydrateForumMember, nowIso } from "./forums.helpers";
import rawForums from "@docs/mongodb-model/collections/forums.json";

/**
 * Canonical forum identity fields keyed by routeSlug, derived from docs/.
 * Used to override any diverging fields in FOROS_BASE.
 * @type {Map<string, Object>}
 */
const DOCS_FORUMS_BY_SLUG = new Map(
  rawForums.map((f) => [f.routeSlug, f])
);

/**
 * Maximum number of forums a user can create or join in the mock backend.
 * @type {number}
 */
export const FORUM_MEMBER_LIMIT = 20;

/**
 * Number of feed entities grouped into one Forum detail list item.
 * @type {number}
 */
export const FORO_NEWS_GROUP_SIZE = 2;

/**
 * Forum membership role identifiers used by selectors and mutations.
 * @type {Object<string, string>}
 */
export const FORUM_ROLE = {
  ADMIN: "admin",
  MODERATOR: "moderador",
  MEMBER: "miembro",
};

/**
 * Seed forums for the simulated Forums backend.
 *
 * Handles must reference users from the shared user repository. Hydration
 * below resolves those handles into canonical user objects before export.
 *
 * @type {Array<Object>}
 */
export const FOROS_BASE = [
  {
    id: "alertas-urbanas-en-tiempo-real",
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
    id: "economia-cotidiana-y-consumo",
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
    id: "clima-extremo-y-emergencias",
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
    id: "movilidad-urbana-y-transporte",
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
    id: "escala-internacional",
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
    id: "barrios-seguros",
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
    id: "cultura-local-y-agendas",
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
    id: "deporte-comunitario",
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
    id: "investigacion-publica",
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
    id: "vivienda-y-ciudad",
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
    id: "salud-publica-y-bienestar",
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
    id: "innovacion-local",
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
    id: "deportes-de-elite",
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

/**
 * Ordered forum ids by Forums tab.
 *
 * Selectors use these lists to keep tab ordering stable while still falling
 * back to the full index for unknown tabs.
 *
 * @type {Object<string, Array<string>>}
 */
export const FOROS_BY_TAB = {
  "para-ti": [
    "alertas-urbanas-en-tiempo-real",
    "economia-cotidiana-y-consumo",
    "clima-extremo-y-emergencias",
    "investigacion-publica",
    "innovacion-local",
    "deporte-comunitario",
  ],
  internacional: ["escala-internacional", "clima-extremo-y-emergencias", "deportes-de-elite"],
  nacional: [
    "alertas-urbanas-en-tiempo-real",
    "economia-cotidiana-y-consumo",
    "movilidad-urbana-y-transporte",
    "barrios-seguros",
    "vivienda-y-ciudad",
    "investigacion-publica",
  ],
  sociedad: [
    "alertas-urbanas-en-tiempo-real",
    "clima-extremo-y-emergencias",
    "movilidad-urbana-y-transporte",
    "barrios-seguros",
    "vivienda-y-ciudad",
    "salud-publica-y-bienestar",
    "innovacion-local",
  ],
  cultura: ["cultura-local-y-agendas", "innovacion-local"],
  deportes: ["deporte-comunitario", "deportes-de-elite"],
};

/**
 * Hydrates a seed forum into the canonical repository shape.
 *
 * @param {Object} forum - Raw seed forum.
 * @returns {Object} Forum with route id, rules, user objects, and member metadata.
 */
const hydrateForum = (forum) => {
  const docsEntry = DOCS_FORUMS_BY_SLUG.get(forum.id.replace(/-/g, "+")) ?? {};
  const merged = {
    ...forum,
    // docs/ fields always win over seed fields
    title: docsEntry.title ?? forum.title,
    description: docsEntry.description ?? forum.description,
    bannerUrl: docsEntry.bannerUrl ?? forum.bannerUrl,
    bannerAlt: docsEntry.bannerAlt ?? forum.bannerAlt,
    memberCount: docsEntry.memberCount ?? forum.memberCount,
    discussionCount: docsEntry.discussionCount ?? forum.discussionCount,
    tabs: docsEntry.tabs ?? forum.tabs,
    rules: docsEntry.rules ?? forum.rules,
    _id: docsEntry._id,
  };
  const createdByUser = getUserByHandle(forum.createdBy);
  const rawRules = Array.isArray(merged.rules)
    ? merged.rules
    : buildForumRules({ forumTitle: merged.title, maxForumRules: MAX_FORUM_RULES });
  const rules = rawRules.filter(Boolean).slice(0, MAX_FORUM_RULES);

  return {
    ...merged,
    routeId: String(merged.routeId ?? buildForumRouteId(merged.title) ?? merged.id),
    rules,
    createdAt: merged.createdAt ?? "2024-01-15T09:00:00.000Z",
    createdBy: createdByUser,
    bannedHandles: Array.isArray(merged.bannedHandles) ? merged.bannedHandles : [],
    members: forum.members.map((member) =>
      hydrateForumMember({
        ...member,
        memberSince: member.memberSince ?? forum.createdAt ?? nowIso(),
      })
    ),
  };
};

/**
 * Hydrated forum index keyed by canonical forum id.
 *
 * Mutations intentionally update this map in memory so UI flows can behave like
 * a backend-backed repository during a browser session.
 *
 * @type {Map<string, Object>}
 */
export const FOROS_INDEX = new Map(FOROS_BASE.map((forum) => [forum.id, hydrateForum(forum)]));

/**
 * Featured source users shown in aside panels for forum-compatible views.
 * @type {Array<Object>}
 */
export const FOROS_FEATURED_SOURCES = [
  "@tu_redaccion",
  "@agenciaglobal",
  "@BilbaoVigilante",
  "@SevillaMueve",
  "@RadioCosta",
]
  .map((handle) => getUserByHandle(handle))
  .filter(Boolean)
  .map((user) => ({
    id: user.id,
    displayName: user.displayName,
    handle: user.handle,
    initials: user.initials,
    description: user.bio,
    avatarUrl: user.avatarUrl,
  }));

/**
 * Session-local forum publications created through composer flows.
 * @type {Array<Object>}
 */
export const FORO_DRAFT_PUBLICATIONS = [];

/**
 * Session-local forum opinions created through composer flows.
 * @type {Array<Object>}
 */
export const FORO_DRAFT_OPINIONS = [];

/**
 * Seeded and session-local official forum communications.
 * @type {Array<Object>}
 */
export const FORO_DRAFT_COMMUNICATIONS = [
  {
    id: "alertas-urbanas-en-tiempo-real-communication-seed-1",
    context:
      "Comunicado de moderación: durante la alerta de tráfico priorizaremos incidencias verificadas con ubicación exacta para evitar duplicados.",
    newsedAt: "2026-01-12T08:30:00.000Z",
    status: "active",
    format: "default",
    createdBy: getUserByHandle("@BilbaoVigilante"),
    displayName: getUserByHandle("@BilbaoVigilante")?.displayName,
    handle: getUserByHandle("@BilbaoVigilante")?.handle,
    initials: getUserByHandle("@BilbaoVigilante")?.initials,
    avatarUrl: getUserByHandle("@BilbaoVigilante")?.avatarUrl,
    stats: { replies: 6, retweets: 2, likes: 18, dislikes: 1, views: 243 },
    comments: [],
    forumId: "alertas-urbanas-en-tiempo-real",
    forumOnly: true,
  },
  {
    id: "economia-cotidiana-y-consumo-communication-seed-1",
    context:
      "Comunicado oficial: el hilo de tarifas energéticas se centraliza en una sola publicación para consolidar fuentes y actualizaciones horarias.",
    newsedAt: "2026-01-11T16:10:00.000Z",
    status: "active",
    format: "default",
    createdBy: getUserByHandle("@agenciaglobal"),
    displayName: getUserByHandle("@agenciaglobal")?.displayName,
    handle: getUserByHandle("@agenciaglobal")?.handle,
    initials: getUserByHandle("@agenciaglobal")?.initials,
    avatarUrl: getUserByHandle("@agenciaglobal")?.avatarUrl,
    stats: { replies: 9, retweets: 4, likes: 27, dislikes: 0, views: 512 },
    comments: [],
    forumId: "economia-cotidiana-y-consumo",
    forumOnly: true,
  },
  {
    id: "clima-extremo-y-emergencias-communication-seed-1",
    context:
      "Comunicación de moderación: en episodios de viento fuerte marcad si la vía está cortada o solo parcialmente afectada para mejorar el mapa compartido.",
    newsedAt: "2026-01-10T11:45:00.000Z",
    status: "active",
    format: "default",
    createdBy: getUserByHandle("@tu_redaccion"),
    displayName: getUserByHandle("@tu_redaccion")?.displayName,
    handle: getUserByHandle("@tu_redaccion")?.handle,
    initials: getUserByHandle("@tu_redaccion")?.initials,
    avatarUrl: getUserByHandle("@tu_redaccion")?.avatarUrl,
    stats: { replies: 4, retweets: 1, likes: 14, dislikes: 0, views: 188 },
    comments: [],
    forumId: "clima-extremo-y-emergencias",
    forumOnly: true,
  },
];
