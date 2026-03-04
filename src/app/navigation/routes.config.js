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
    viewId: "following",
    createInitialScope: (viewState) => ({
      routeKey: "following",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    path: "/perfil/:handle/:tab?",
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
    viewId: ({ trendId }) => `trend-${trendId}`,
    createInitialScope: (viewState, params) => ({
      routeKey: `trend-${params.trendId}`,
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSelectedPostId: viewState.selectedPostId ?? null,
    }),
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
