/** Registro central de rutas y metadatos de navegación para toda la app. */
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../../shared/data/profiles";

export const ROUTE_SECTION_IDS = {
  HOME: "Inicio",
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

export const SECTION_SCREEN_URL_STATE = {
  [ROUTE_SECTION_IDS.FOROS]: { param: "tab", defaultValue: "inicio", pathPattern: "/foros/tab/:tab" },
  [ROUTE_SECTION_IDS.HISTORIAL]: { param: "tab", defaultValue: "posts", pathPattern: "/historial/tab/:tab" },
  [ROUTE_SECTION_IDS.NOTIFICACIONES]: { param: "tab", defaultValue: "todos", pathPattern: "/notificaciones/tab/:tab" },
  [ROUTE_SECTION_IDS.PERFIL]: { param: "tab", defaultValue: "posts", pathPattern: "/@:handle/tab/:tab" },
};

export const ROUTE_REGISTRY = [
  {
    routeId: ROUTE_IDS.HOME,
    sectionId: ROUTE_SECTION_IDS.HOME,
    pathPattern: "/home",
    uiDestination: "home",
    isSectionRoot: true,
    elementKey: "home",
    viewId: "home",
    routeKeyResolver: () => "home",
    builder: () => "/home",
    createInitialScope: (viewState) => ({
      routeKey: "home",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.FOROS,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pathPattern: "/foros",
    uiDestination: "foros",
    isSectionRoot: true,
    elementKey: "foros",
    viewId: "foros",
    routeKeyResolver: () => "foros",
    builder: () => "/foros",
    createInitialScope: (viewState) => ({
      routeKey: "foros",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialActiveTab: viewState.activeTab ?? "inicio",
      initialActiveForumId: viewState.activeForumId ?? null,
      initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
      initialSelectedNewsId: viewState.selectedNewsId ?? null,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.FOROS_TAB,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pathPattern: "/foros/tab/:tab",
    uiDestination: "foros",
    elementKey: "foros",
    viewId: "foros",
    routeKeyResolver: () => "foros",
    builder: ({ tab = "inicio" } = {}) => `/foros/tab/${tab}`,
    createInitialScope: (viewState, params) => ({
      routeKey: "foros",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialActiveTab: params.tab ?? viewState.activeTab ?? "inicio",
      initialActiveForumId: viewState.activeForumId ?? null,
      initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
      initialSelectedNewsId: viewState.selectedNewsId ?? null,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.LISTAS,
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    pathPattern: "/listas",
    uiDestination: "lists",
    isSectionRoot: true,
    elementKey: "listas",
    viewId: "lists",
    routeKeyResolver: () => "lists",
    builder: () => "/listas",
    createInitialScope: (viewState) => ({
      routeKey: "lists",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialActiveListId: viewState.activeListId ?? null,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.HISTORIAL,
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    pathPattern: "/historial",
    uiDestination: "history",
    isSectionRoot: true,
    elementKey: "historial",
    viewId: "history",
    routeKeyResolver: () => "history",
    builder: () => "/historial",
    createInitialScope: (viewState) => ({
      routeKey: "history",
      initialActiveTab: viewState.activeTab ?? "posts",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.HISTORIAL_TAB,
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    pathPattern: "/historial/tab/:tab",
    uiDestination: "history",
    elementKey: "historial",
    viewId: "history",
    routeKeyResolver: () => "history",
    builder: ({ tab = "posts" } = {}) => `/historial/tab/${tab}`,
    createInitialScope: (viewState, params) => ({
      routeKey: "history",
      initialActiveTab: params.tab ?? viewState.activeTab ?? "posts",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.NOTIFICACIONES,
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    pathPattern: "/notificaciones",
    uiDestination: "notifications",
    isSectionRoot: true,
    elementKey: "notificaciones",
    viewId: "notifications",
    routeKeyResolver: () => "notifications",
    builder: () => "/notificaciones",
    createInitialScope: (viewState) => ({
      routeKey: "notifications",
      initialActiveTab: viewState.activeTab ?? "todos",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    routeId: ROUTE_IDS.NOTIFICACIONES_TAB,
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    pathPattern: "/notificaciones/tab/:tab",
    uiDestination: "notifications",
    elementKey: "notificaciones",
    viewId: "notifications",
    routeKeyResolver: () => "notifications",
    builder: ({ tab = "todos" } = {}) => `/notificaciones/tab/${tab}`,
    createInitialScope: (viewState, params) => ({
      routeKey: "notifications",
      initialActiveTab: params.tab ?? viewState.activeTab ?? "todos",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    routeId: ROUTE_IDS.SIGUIENDO,
    sectionId: ROUTE_SECTION_IDS.SIGUIENDO,
    pathPattern: "/siguiendo",
    uiDestination: "following",
    isSectionRoot: true,
    elementKey: "siguiendo",
    viewId: "following",
    routeKeyResolver: () => "following",
    builder: () => "/siguiendo",
    createInitialScope: (viewState) => ({
      routeKey: "following",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    routeId: ROUTE_IDS.PERFIL,
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    pathPattern: "/:handle",
    uiDestination: "profile",
    isSectionRoot: true,
    elementKey: "perfil",
    viewId: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    routeKeyResolver: ({ handle }) =>
      `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    builder: ({ handle = CURRENT_PROFILE_HANDLE } = {}) => {
      const rawHandle = typeof handle === "string" ? handle.trim() : "";
      const handleWithPrefix = rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`;
      const fallbackHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE, CURRENT_PROFILE_HANDLE);
      return `/${handleWithPrefix || fallbackHandle}`;
    },
    createInitialScope: (viewState, params) => ({
      routeKey: `profile:${normalizeProfileHandle(params.handle, CURRENT_PROFILE_HANDLE)}`,
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
      initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
      initialActiveTab: viewState.activeTab ?? "posts",
    }),
  },
  {
    routeId: ROUTE_IDS.PERFIL_TAB,
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    pathPattern: "/:handle/tab/:tab",
    uiDestination: "profile",
    elementKey: "perfil",
    viewId: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    routeKeyResolver: ({ handle }) =>
      `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    builder: ({ handle = CURRENT_PROFILE_HANDLE, tab = "posts" } = {}) => {
      const rawHandle = typeof handle === "string" ? handle.trim() : "";
      const handleWithPrefix = rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`;
      const fallbackHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE, CURRENT_PROFILE_HANDLE);
      return `/${handleWithPrefix || fallbackHandle}/tab/${tab}`;
    },
    createInitialScope: (viewState, params) => ({
      routeKey: `profile:${normalizeProfileHandle(params.handle, CURRENT_PROFILE_HANDLE)}`,
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
      initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
      initialActiveTab: params.tab ?? viewState.activeTab ?? "posts",
    }),
  },
  {
    routeId: ROUTE_IDS.EXPLORAR,
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    pathPattern: "/explorar",
    uiDestination: "explore",
    isSectionRoot: true,
    elementKey: "explorar",
    viewId: "explore",
    routeKeyResolver: () => "explore",
    builder: () => "/explorar",
    createInitialScope: (viewState, _params, extraState = {}) => ({
      routeKey: "explore",
      initialActiveTab: viewState.activeTab ?? "para-ti",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSearchState: extraState.exploreSearchState,
    }),
  },
  {
    routeId: ROUTE_IDS.POST_DETAIL,
    sectionId: ROUTE_SECTION_IDS.HOME,
    pathPattern: "/post/:postId",
    elementKey: "home",
    routeKeyResolver: ({ postId }) => `feed:post:${postId}`,
    builder: ({ postId }) => `/post/${postId}`,
  },
  {
    routeId: ROUTE_IDS.OPINION_DETAIL,
    sectionId: ROUTE_SECTION_IDS.HOME,
    pathPattern: "/opinion/:opinionId",
    elementKey: "home",
    routeKeyResolver: ({ opinionId }) => `feed:opinion:${opinionId}`,
    builder: ({ opinionId }) => `/opinion/${opinionId}`,
  },
  {
    routeId: ROUTE_IDS.NEWS_DETAIL,
    sectionId: ROUTE_SECTION_IDS.HOME,
    pathPattern: "/news/:newsId",
    elementKey: "home",
    routeKeyResolver: ({ newsId }) => `feed:news:${newsId}`,
    builder: ({ newsId }) => `/news/${newsId}`,
  },
  {
    routeId: ROUTE_IDS.TREND_DETAIL,
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    pathPattern: "/explorar/trend/:trendId",
    elementKey: "trendDetail",
    viewId: ({ trendId }) => `trend-${trendId}`,
    routeKeyResolver: ({ trendId }) => `trend-${trendId}`,
    builder: ({ trendId }) => `/explorar/trend/${trendId}`,
    createInitialScope: (viewState, params) => ({
      routeKey: `trend-${params.trendId}`,
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    routeId: ROUTE_IDS.FORUM_DETAIL,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pathPattern: "/foros/:forumId",
    elementKey: "foros",
    routeKeyResolver: () => "foros",
    builder: ({ forumId }) => `/foros/${forumId}`,
  },
  {
    routeId: ROUTE_IDS.LIST_DETAIL,
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    pathPattern: "/listas/:listId",
    elementKey: "listas",
    routeKeyResolver: () => "lists",
    builder: ({ listId }) => `/listas/${listId}`,
  },
];

export const SECTION_ROOT_REGISTRY = ROUTE_REGISTRY.filter((route) => route.isSectionRoot);

export const SECTION_ROOT_PATH_BY_SECTION = SECTION_ROOT_REGISTRY.reduce((acc, route) => {
  acc[route.sectionId] = route.pathPattern;
  return acc;
}, {});

export const ROUTE_KEY_BY_SECTION = SECTION_ROOT_REGISTRY.reduce((acc, route) => {
  acc[route.sectionId] = route.routeKeyResolver({});
  return acc;
}, {});

export const ROUTE_REGISTRY_BY_ID = ROUTE_REGISTRY.reduce((acc, route) => {
  acc[route.routeId] = route;
  return acc;
}, {});
