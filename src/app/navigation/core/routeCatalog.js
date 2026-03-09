import { hasProfileHandle, normalizeProfileHandle } from "../../../shared/data/profiles";

export const ROUTE_SECTION_IDS = {
  HOME: "Inicio",
  FEED: "Feed",
  FOROS: "Foros",
  LISTAS: "Listas",
  NOTIFICACIONES: "Notificaciones",
  SIGUIENDO: "Siguiendo",
  HISTORIAL: "Historial",
  PERFIL: "Perfil",
  EXPLORAR: "Explorar",
};

export const ROUTE_IDS = {
  HOME: "home",
  FOROS: "foros",
  LISTAS: "listas",
  HISTORIAL: "historial",
  NOTIFICACIONES: "notificaciones",
  SIGUIENDO: "siguiendo",
  PERFIL: "perfil",
  PERFIL_TAB: "perfilTab",
  PERFIL_LEGACY: "perfilLegacy",
  EXPLORAR: "explorar",
  TREND_DETAIL: "trendDetail",
  FORUM_DETAIL: "forumDetail",
  FOROS_TAB: "forosTab",
  LIST_DETAIL: "listDetail",
  HISTORIAL_TAB: "historialTab",
  NOTIFICACIONES_TAB: "notificacionesTab",
  POST_DETAIL: "postDetail",
  OPINION_DETAIL: "opinionDetail",
  NEWS_DETAIL: "newsDetail",
};

export const DETAIL_ROUTE_TYPES = {
  FORUM: "forum",
  LIST: "list",
  PROFILE: "profile",
  TREND: "trend",
  FOROS: "foros",
  HISTORIAL: "historial",
  NOTIFICACIONES: "notificaciones",
  POST: "post",
  OPINION: "opinion",
  NEWS: "news",
};

const sanitizeSegment = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
};

export function resolveMockRouteId(rawId, fallback = null) {
  const normalized = sanitizeSegment(rawId);
  if (!normalized) return fallback;
  const [baseId] = normalized.split("--");
  return sanitizeSegment(baseId || normalized) || fallback;
}

const parseHandle = (rawHandle) => {
  const normalizedHandle = normalizeProfileHandle(resolveMockRouteId(rawHandle));
  if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
    return null;
  }

  return normalizedHandle;
};

export const ROUTE_CATALOG = [
  {
    id: ROUTE_IDS.HOME,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.HOME,
    pattern: "/home",
    build: () => "/home",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.POST_DETAIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.FEED,
    detailType: DETAIL_ROUTE_TYPES.POST,
    pattern: "/post/:postId",
    build: ({ postId }) => `/post/${sanitizeSegment(postId)}`,
    parse: (params) => ({ postId: resolveMockRouteId(params.postId) }),
    priority: 100,
  },
  {
    id: ROUTE_IDS.OPINION_DETAIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.FEED,
    detailType: DETAIL_ROUTE_TYPES.OPINION,
    pattern: "/opinion/:opinionId",
    build: ({ opinionId }) => `/opinion/${sanitizeSegment(opinionId)}`,
    parse: (params) => ({ opinionId: resolveMockRouteId(params.opinionId) }),
    priority: 100,
  },
  {
    id: ROUTE_IDS.NEWS_DETAIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.FEED,
    detailType: DETAIL_ROUTE_TYPES.NEWS,
    pattern: "/news/:newsId",
    build: ({ newsId }) => `/news/${sanitizeSegment(newsId)}`,
    parse: (params) => ({ newsId: resolveMockRouteId(params.newsId) }),
    priority: 100,
  },
  {
    id: ROUTE_IDS.FOROS,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pattern: "/foros",
    build: () => "/foros",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.FOROS_TAB,
    type: "section-tab",
    sectionId: ROUTE_SECTION_IDS.FOROS,
    detailType: DETAIL_ROUTE_TYPES.FOROS,
    pattern: "/foros/tab/:tab",
    build: ({ tab = "inicio" } = {}) => `/foros/tab/${sanitizeSegment(tab)}`,
    parse: (params) => ({ tab: resolveMockRouteId(params.tab) }),
    priority: 90,
  },
  {
    id: ROUTE_IDS.LISTAS,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    pattern: "/listas",
    build: () => "/listas",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.HISTORIAL,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    pattern: "/historial",
    build: () => "/historial",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.HISTORIAL_TAB,
    type: "section-tab",
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    detailType: DETAIL_ROUTE_TYPES.HISTORIAL,
    pattern: "/historial/tab/:tab",
    build: ({ tab = "posts" } = {}) => `/historial/tab/${sanitizeSegment(tab)}`,
    parse: (params) => ({ tab: resolveMockRouteId(params.tab) }),
    priority: 90,
  },
  {
    id: ROUTE_IDS.NOTIFICACIONES,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    pattern: "/notificaciones",
    build: () => "/notificaciones",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.NOTIFICACIONES_TAB,
    type: "section-tab",
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    detailType: DETAIL_ROUTE_TYPES.NOTIFICACIONES,
    pattern: "/notificaciones/tab/:tab",
    build: ({ tab = "todos" } = {}) => `/notificaciones/tab/${sanitizeSegment(tab)}`,
    parse: (params) => ({ tab: resolveMockRouteId(params.tab) }),
    priority: 90,
  },
  {
    id: ROUTE_IDS.SIGUIENDO,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.SIGUIENDO,
    pattern: "/siguiendo",
    build: () => "/siguiendo",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.PERFIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    detailType: DETAIL_ROUTE_TYPES.PROFILE,
    pattern: "/:handle",
    build: ({ handle } = {}) => {
      const rawHandle = sanitizeSegment(handle);
      const prefixedHandle = rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`;
      return `/${prefixedHandle}`;
    },
    parse: (params) => {
      const handle = parseHandle(params.handle);
      if (!handle) return null;
      return { handle, tab: null };
    },
    priority: 70,
  },
  {
    id: ROUTE_IDS.PERFIL_TAB,
    type: "section-tab",
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    detailType: DETAIL_ROUTE_TYPES.PROFILE,
    pattern: "/:handle/tab/:tab",
    build: ({ handle, tab = "posts" } = {}) => {
      const rawHandle = sanitizeSegment(handle);
      const prefixedHandle = rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`;
      return `/${prefixedHandle}/tab/${sanitizeSegment(tab)}`;
    },
    parse: (params) => {
      const handle = parseHandle(params.handle);
      if (!handle) return null;
      return { handle, tab: resolveMockRouteId(params.tab) };
    },
    priority: 95,
  },
  {
    id: ROUTE_IDS.PERFIL_LEGACY,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    detailType: DETAIL_ROUTE_TYPES.PROFILE,
    pattern: "/perfil/:handle/:tab?",
    build: ({ handle, tab = null } = {}) => {
      const normalizedHandle = sanitizeSegment(handle);
      const normalizedTab = sanitizeSegment(tab);
      return normalizedTab ? `/perfil/${normalizedHandle}/${normalizedTab}` : `/perfil/${normalizedHandle}`;
    },
    parse: (params) => {
      const handle = parseHandle(params.handle);
      if (!handle) return null;
      return { handle, tab: resolveMockRouteId(params.tab) };
    },
    priority: 60,
  },
  {
    id: ROUTE_IDS.EXPLORAR,
    type: "section-root",
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    pattern: "/explorar",
    build: () => "/explorar",
    parse: () => ({}),
    priority: 10,
  },
  {
    id: ROUTE_IDS.TREND_DETAIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    detailType: DETAIL_ROUTE_TYPES.TREND,
    pattern: "/explorar/trend/:trendId",
    build: ({ trendId }) => `/explorar/trend/${sanitizeSegment(trendId)}`,
    parse: (params) => ({ trendId: resolveMockRouteId(params.trendId) }),
    priority: 100,
  },
  {
    id: ROUTE_IDS.FORUM_DETAIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.FOROS,
    detailType: DETAIL_ROUTE_TYPES.FORUM,
    pattern: "/foros/:forumId",
    build: ({ forumId }) => `/foros/${sanitizeSegment(forumId)}`,
    parse: (params) => ({ forumId: resolveMockRouteId(params.forumId) }),
    priority: 100,
  },
  {
    id: ROUTE_IDS.LIST_DETAIL,
    type: "detail",
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    detailType: DETAIL_ROUTE_TYPES.LIST,
    pattern: "/listas/:listId",
    build: ({ listId }) => `/listas/${sanitizeSegment(listId)}`,
    parse: (params) => ({ listId: resolveMockRouteId(params.listId) }),
    priority: 100,
  },
];

export const ROUTE_CATALOG_BY_ID = ROUTE_CATALOG.reduce((acc, route) => {
  acc[route.id] = route;
  return acc;
}, {});

export const ROUTE_CATALOG_BY_DETAIL_TYPE = ROUTE_CATALOG.reduce((acc, route) => {
  if (!route.detailType) {
    return acc;
  }

  if (!acc[route.detailType]) {
    acc[route.detailType] = [];
  }

  acc[route.detailType].push(route);
  return acc;
}, {});
