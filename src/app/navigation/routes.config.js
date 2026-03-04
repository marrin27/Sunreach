import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../shared/data/profiles";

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

export const APP_ROUTES = [
  {
    sectionId: ROUTE_SECTION_IDS.HOME,
    path: "/home",
    elementKey: "home",
    routeKey: "home",
    isSectionRoot: true,
    viewId: "home",
    createInitialScope: (viewState) => ({
      routeKey: "home",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    path: "/foros",
    elementKey: "foros",
    routeKey: "foros",
    isSectionRoot: true,
    viewId: "foros",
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
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    path: "/listas",
    elementKey: "listas",
    routeKey: "lists",
    isSectionRoot: true,
    viewId: "lists",
    createInitialScope: (viewState) => ({
      routeKey: "lists",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialActiveListId: viewState.activeListId ?? null,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    path: "/historial",
    elementKey: "historial",
    routeKey: "history",
    isSectionRoot: true,
    viewId: "history",
    createInitialScope: (viewState) => ({
      routeKey: "history",
      initialActiveTab: viewState.activeTab ?? "posts",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    path: "/notificaciones",
    elementKey: "notificaciones",
    routeKey: "notifications",
    isSectionRoot: true,
    viewId: "notifications",
    createInitialScope: (viewState) => ({
      routeKey: "notifications",
      initialActiveTab: viewState.activeTab ?? "todos",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.SIGUIENDO,
    path: "/siguiendo",
    elementKey: "siguiendo",
    routeKey: "following",
    isSectionRoot: true,
    viewId: "following",
    createInitialScope: (viewState) => ({
      routeKey: "following",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    path: "/perfil/:handle/:tab?",
    elementKey: "perfil",
    viewId: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    createInitialScope: (viewState, params) => ({
      routeKey: `profile:${normalizeProfileHandle(params.handle, CURRENT_PROFILE_HANDLE)}`,
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
      initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
      initialActiveTab: viewState.activeTab ?? "posts",
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    path: "/explorar",
    elementKey: "explorar",
    routeKey: "explore",
    isSectionRoot: true,
    viewId: "explore",
    createInitialScope: (viewState, _params, extraState = {}) => ({
      routeKey: "explore",
      initialActiveTab: viewState.activeTab ?? "para-ti",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSearchState: extraState.exploreSearchState,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    path: "/explorar/trend/:trendId",
    elementKey: "trendDetail",
    viewId: ({ trendId }) => `trend-${trendId}`,
    createInitialScope: (viewState, params) => ({
      routeKey: `trend-${params.trendId}`,
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    path: "/foros/:forumId",
    elementKey: "foros",
  },
  {
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    path: "/listas/:listId",
    elementKey: "listas",
  },
  {
    sectionId: ROUTE_SECTION_IDS.HOME,
    path: "/post/:postId",
    elementKey: "home",
  },
  {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    path: "/opinion/:opinionId",
    elementKey: "foros",
  },
];

export const SECTION_PATHS = {
  [ROUTE_SECTION_IDS.HOME]: "/home",
  [ROUTE_SECTION_IDS.FOROS]: "/foros",
  [ROUTE_SECTION_IDS.LISTAS]: "/listas",
  [ROUTE_SECTION_IDS.NOTIFICACIONES]: "/notificaciones",
  [ROUTE_SECTION_IDS.SIGUIENDO]: "/siguiendo",
  [ROUTE_SECTION_IDS.HISTORIAL]: "/historial",
  [ROUTE_SECTION_IDS.EXPLORAR]: "/explorar",
};

const SECTION_ROOT_ROUTES = APP_ROUTES.filter((route) => route.isSectionRoot);

export const ROUTE_KEY_BY_SECTION = SECTION_ROOT_ROUTES.reduce((acc, route) => {
  if (route.routeKey) {
    acc[route.sectionId] = route.routeKey;
  }
  return acc;
}, {});
