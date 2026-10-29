import { resolveUserByHandle } from "../../user/repositories/selectors";
import { MAX_FORUM_RULES } from "./forums.constants";
import { buildForumRouteId, buildForumRules, hydrateForumMember, nowIso } from "./forums.helpers";
import rawForums from "@collections/forums.json";

/**
 * Canonical forum identity fields keyed by routeSlug, derived from docs/.
 * Used to override any diverging fields in FORUMS_BASE.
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
 * Number of post entities grouped into one Forum detail list item.
 * @type {number}
 */
export const FORUM_NEWS_GROUP_SIZE = 2;

/**
 * Forum membership role identifiers used by selectors and mutations.
 * @type {Object<string, string>}
 */
export const FORUM_ROLE = {
  ADMIN: "admin",
  MODERATOR: "moderator",
  MEMBER: "member",
};

/**
 * Seed forums for the simulated Forums backend.
 *
 * Handles must reference users from the shared user repository. Hydration
 * below resolves those handles into canonical user objects before export.
 *
 * @type {Array<Object>}
 */
export const FORUMS_BASE = [
  {
    id: "alertas-urbanas-en-tiempo-real",
    title: "Real-time urban alerts",
    description:
      "Coordinated network to report traffic cuts, neighborhood incidents and essential services in each district.",
    bannerUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Urban traffic light panel at night.",
    createdBy: "@tu_redaccion",
    memberCount: 2840,
    discussionCount: 68,
    tabs: ["for-you", "national", "society"],
    members: [
      { handle: "@tu_redaccion", role: FORUM_ROLE.ADMIN },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MODERATOR },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "economia-cotidiana-y-consumo",
    title: "Everyday economy and consumption",
    description:
      "Shared tracking of prices, responsible consumption and changes in energy rates affecting daily life.",
    bannerUrl:
      "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Person reviewing economic graphs on a tablet.",
    createdBy: "@agenciaglobal",
    memberCount: 1920,
    discussionCount: 42,
    tabs: ["for-you", "national"],
    members: [
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@RadioCosta", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "clima-extremo-y-emergencias",
    title: "Extreme weather and emergencies",
    description:
      "Channel for weather alerts, safe routes and damage reports after storms.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Storm clouds over a coastal city.",
    createdBy: "@RadioCosta",
    memberCount: 3210,
    discussionCount: 75,
    tabs: ["for-you", "society", "international"],
    members: [
      { handle: "@RadioCosta", role: FORUM_ROLE.ADMIN },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MODERATOR },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "movilidad-urbana-y-transporte",
    title: "Urban mobility and transport",
    description:
      "Open table to analyze changes in transport lines, cuts and sustainable mobility plans.",
    bannerUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Urban crossroads with traffic and lighting signals.",
    createdBy: "@SevillaMueve",
    memberCount: 1675,
    discussionCount: 39,
    tabs: ["national", "society"],
    members: [
      { handle: "@SevillaMueve", role: FORUM_ROLE.ADMIN },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "escala-internacional",
    title: "International scale",
    description:
      "Collaborative coverage of summits, multilateral agreements and situations impacting Europe.",
    bannerUrl:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Conference room with people around a round table.",
    createdBy: "@agenciaglobal",
    memberCount: 2450,
    discussionCount: 58,
    tabs: ["international"],
    members: [
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MODERATOR },
      { handle: "@RadioCosta", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "barrios-seguros",
    title: "Safe neighborhoods",
    description:
      "Collaborative map of incidents, security alerts and neighborhood support routes.",
    bannerUrl:
      "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Urban map illuminated on a work desk.",
    createdBy: "@BilbaoVigilante",
    memberCount: 980,
    discussionCount: 21,
    tabs: ["society", "national"],
    members: [
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.ADMIN },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "cultura-local-y-agendas",
    title: "Local culture and agendas",
    description:
      "Shared agenda of festivals, exhibitions and cultural events with schedule verification.",
    bannerUrl:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Stage with event lighting.",
    createdBy: "@RadioCosta",
    memberCount: 1265,
    discussionCount: 34,
    tabs: ["culture"],
    members: [
      { handle: "@RadioCosta", role: FORUM_ROLE.ADMIN },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "deporte-comunitario",
    title: "Community sports",
    description:
      "Tracking of local leagues, neighborhood clubs and sports event coverage with citizen participation.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Sports field illuminated at sunset.",
    createdBy: "@tu_redaccion",
    memberCount: 1540,
    discussionCount: 29,
    tabs: ["sports"],
    members: [
      { handle: "@tu_redaccion", role: FORUM_ROLE.ADMIN },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MODERATOR },
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "investigacion-publica",
    title: "Public research",
    description:
      "Space to share findings, open documents and collaborative verification processes.",
    bannerUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Table with documents and laptops during research.",
    createdBy: "@agenciaglobal",
    memberCount: 2110,
    discussionCount: 51,
    tabs: ["for-you", "national"],
    members: [
      { handle: "@agenciaglobal", role: FORUM_ROLE.ADMIN },
      { handle: "@RadioCosta", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "vivienda-y-ciudad",
    title: "Housing and city",
    description:
      "Conversation about rentals, public housing and reports of new urban developments.",
    bannerUrl:
      "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Apartment blocks in an urban neighborhood.",
    createdBy: "@BilbaoVigilante",
    memberCount: 1435,
    discussionCount: 26,
    tabs: ["society", "national"],
    members: [
      { handle: "@BilbaoVigilante", role: FORUM_ROLE.ADMIN },
      { handle: "@SevillaMueve", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "salud-publica-y-bienestar",
    title: "Public health and wellbeing",
    description:
      "Daily summaries of campaigns, health alerts and verified community resources.",
    bannerUrl:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Health professionals in a hospital corridor.",
    createdBy: "@RadioCosta",
    memberCount: 1750,
    discussionCount: 33,
    tabs: ["society"],
    members: [
      { handle: "@RadioCosta", role: FORUM_ROLE.ADMIN },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MODERATOR },
      { handle: "@tu_redaccion", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "innovacion-local",
    title: "Local innovation",
    description:
      "Best practices in civic innovation, technological pilots and citizen laboratories.",
    bannerUrl:
      "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Table with technological prototypes and laptops.",
    createdBy: "@tu_redaccion",
    memberCount: 1180,
    discussionCount: 19,
    tabs: ["culture", "society"],
    members: [
      { handle: "@tu_redaccion", role: FORUM_ROLE.ADMIN },
      { handle: "@agenciaglobal", role: FORUM_ROLE.MODERATOR },
      { handle: "@RadioCosta", role: FORUM_ROLE.MEMBER },
    ],
  },
  {
    id: "deportes-de-elite",
    title: "Elite sports",
    description:
      "Cross coverage of international competitions, performance analysis and match schedules.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Stadium illuminated during a competition.",
    createdBy: "@agenciaglobal",
    memberCount: 2380,
    discussionCount: 47,
    tabs: ["sports", "international"],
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
export const FORUMS_BY_TAB = {
  "for-you": [
    "alertas-urbanas-en-tiempo-real",
    "economia-cotidiana-y-consumo",
    "clima-extremo-y-emergencias",
    "investigacion-publica",
    "innovacion-local",
    "deporte-comunitario",
  ],
  international: ["escala-internacional", "clima-extremo-y-emergencias", "deportes-de-elite"],
  national: [
    "alertas-urbanas-en-tiempo-real",
    "economia-cotidiana-y-consumo",
    "movilidad-urbana-y-transporte",
    "barrios-seguros",
    "vivienda-y-ciudad",
    "investigacion-publica",
  ],
  society: [
    "alertas-urbanas-en-tiempo-real",
    "clima-extremo-y-emergencias",
    "movilidad-urbana-y-transporte",
    "barrios-seguros",
    "vivienda-y-ciudad",
    "salud-publica-y-bienestar",
    "innovacion-local",
  ],
  culture: ["cultura-local-y-agendas", "innovacion-local"],
  sports: ["deporte-comunitario", "deportes-de-elite"],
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
  const createdByUser = resolveUserByHandle(forum.createdBy, { allowFallback: true });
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
export const FORUMS_INDEX = new Map(FORUMS_BASE.map((forum) => [forum.id, hydrateForum(forum)]));

/**
 * Featured source users shown in aside panels for forum-compatible views.
 * @type {Array<Object>}
 */
export const FORUMS_FEATURED_SOURCES = [
  "@tu_redaccion",
  "@agenciaglobal",
  "@BilbaoVigilante",
  "@SevillaMueve",
  "@RadioCosta",
]
   .map((handle) => resolveUserByHandle(handle, { allowFallback: true }))
  .filter(Boolean)
  .map((user) => ({
    id: user.id,
    displayName: user.displayName,
    handle: user.handle,
    initials: user.initials,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  }));

/**
 * Session-local forum publications created through composer flows.
 * @type {Array<Object>}
 */
export const FORUM_DRAFT_PUBLICATIONS = [];

/**
 * Session-local forum opinions created through composer flows.
 * @type {Array<Object>}
 */
export const FORUM_DRAFT_OPINIONS = [];

/**
 * Seeded and session-local official forum communications.
 * @type {Array<Object>}
 */
export const FORUM_DRAFT_COMMUNICATIONS = [
  {
    id: "alertas-urbanas-en-tiempo-real-communication-seed-1",
context:
        "Moderation notice: during the traffic alert we will prioritize verified incidents with exact location to avoid duplicates.",
    publishedAt: "2026-01-12T08:30:00.000Z",
    updatedAt: "2026-01-12T08:30:00.000Z",
    status: "active",
    format: "default",
    createdBy: resolveUserByHandle("@BilbaoVigilante", { allowFallback: true }),
    displayName: resolveUserByHandle("@BilbaoVigilante", { allowFallback: true })?.displayName,
    handle: resolveUserByHandle("@BilbaoVigilante", { allowFallback: true })?.handle,
    avatarUrl: resolveUserByHandle("@BilbaoVigilante", { allowFallback: true })?.avatarUrl,
    stats: { replies: 6, retweets: 2, likes: 18, dislikes: 1, views: 243 },
    comments: [],
    forumId: "alertas-urbanas-en-tiempo-real",
    forumOnly: true,
  },
  {
    id: "economia-cotidiana-y-consumo-communication-seed-1",
context:
       "Official notice: the energy rates thread is centralized in a single post to consolidate sources and schedule updates.",
    publishedAt: "2026-01-11T16:10:00.000Z",
    updatedAt: "2026-01-11T16:10:00.000Z",
    status: "active",
    format: "default",
    createdBy: resolveUserByHandle("@agenciaglobal", { allowFallback: true }),
    displayName: resolveUserByHandle("@agenciaglobal", { allowFallback: true })?.displayName,
    handle: resolveUserByHandle("@agenciaglobal", { allowFallback: true })?.handle,
    avatarUrl: resolveUserByHandle("@agenciaglobal", { allowFallback: true })?.avatarUrl,
    stats: { replies: 9, retweets: 4, likes: 27, dislikes: 0, views: 512 },
    comments: [],
    forumId: "economia-cotidiana-y-consumo",
    forumOnly: true,
  },
  {
    id: "clima-extremo-y-emergencias-communication-seed-1",
context:
       "Moderation communication: in strong wind episodes mark whether the road is closed or only partially affected to improve the shared map.",
    publishedAt: "2026-01-10T11:45:00.000Z",
    updatedAt: "2026-01-10T11:45:00.000Z",
    status: "active",
    format: "default",
    createdBy: resolveUserByHandle("@tu_redaccion", { allowFallback: true }),
    displayName: resolveUserByHandle("@tu_redaccion", { allowFallback: true })?.displayName,
    handle: resolveUserByHandle("@tu_redaccion", { allowFallback: true })?.handle,
    avatarUrl: resolveUserByHandle("@tu_redaccion", { allowFallback: true })?.avatarUrl,
    stats: { replies: 4, retweets: 1, likes: 14, dislikes: 0, views: 188 },
    comments: [],
    forumId: "clima-extremo-y-emergencias",
    forumOnly: true,
  },
];
