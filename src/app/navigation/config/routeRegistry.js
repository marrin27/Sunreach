/** Registro de rutas legacy basado en el catálogo canónico src/app/navigation/core/routeCatalog.js. */
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../../shared/data/profiles";
import { fromLegacySelectionFields } from "../../../shared/navigation/feedSelection";
import {
  ROUTE_CATALOG_BY_ID,
  ROUTE_IDS,
  ROUTE_SECTION_IDS,
} from "../core/routeCatalog";

const routeFromCatalog = (routeId) => ROUTE_CATALOG_BY_ID[routeId];

export { ROUTE_IDS, ROUTE_SECTION_IDS };


const resolveFeedSelection = (viewState = {}, params = {}) =>
  viewState.feedSelection ??
  viewState.selectedFeedEntity ??
  fromLegacySelectionFields({
    selectedPostId: params.postId ?? viewState.selectedPostId,
    selectedOpinionId: params.opinionId ?? viewState.selectedOpinionId,
    selectedNewsId: params.newsId ?? viewState.selectedNewsId,
  });

const withFeedSelectionScope = (scope, viewState = {}, params = {}) => {
  const selection = resolveFeedSelection(viewState, params);
  return {
    ...scope,
    selectedFeedEntity: selection,
    feedSelection: selection,
  };
};

export const ROUTE_REGISTRY = [
  {
    routeId: ROUTE_IDS.HOME,
    sectionId: ROUTE_SECTION_IDS.HOME,
    pathPattern: routeFromCatalog(ROUTE_IDS.HOME).pattern,
    uiDestination: "home",
    isSectionRoot: true,
    elementKey: "home",
    viewId: "home",
    routeKeyResolver: () => "home",
    builder: routeFromCatalog(ROUTE_IDS.HOME).build,
    createInitialScope: (viewState) =>
      withFeedSelectionScope(
        {
          routeKey: "home",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState
      ),
  },
  {
    routeId: ROUTE_IDS.POST_DETAIL,
    sectionId: ROUTE_SECTION_IDS.FEED,
    pathPattern: routeFromCatalog(ROUTE_IDS.POST_DETAIL).pattern,
    elementKey: "feedDetail",
    viewId: "feed-detail",
    routeKeyResolver: () => "feed-detail",
    builder: routeFromCatalog(ROUTE_IDS.POST_DETAIL).build,
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: "feed-detail",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: params.postId ?? viewState.selectedPostId ?? null,
          initialSelectedMediaId: params.mediaId ?? viewState.selectedMediaId ?? null,
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.OPINION_DETAIL,
    sectionId: ROUTE_SECTION_IDS.FEED,
    pathPattern: routeFromCatalog(ROUTE_IDS.OPINION_DETAIL).pattern,
    elementKey: "feedDetail",
    viewId: "feed-detail",
    routeKeyResolver: () => "feed-detail",
    builder: routeFromCatalog(ROUTE_IDS.OPINION_DETAIL).build,
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: "feed-detail",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: params.opinionId ?? viewState.selectedPostId ?? null,
          initialSelectedMediaId: viewState.selectedMediaId ?? null,
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.NEWS_DETAIL,
    sectionId: ROUTE_SECTION_IDS.FEED,
    pathPattern: routeFromCatalog(ROUTE_IDS.NEWS_DETAIL).pattern,
    elementKey: "feedDetail",
    viewId: "feed-detail",
    routeKeyResolver: () => "feed-detail",
    builder: routeFromCatalog(ROUTE_IDS.NEWS_DETAIL).build,
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: "feed-detail",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: params.newsId ?? viewState.selectedPostId ?? null,
          initialSelectedMediaId: viewState.selectedMediaId ?? null,
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.FOROS,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pathPattern: routeFromCatalog(ROUTE_IDS.FOROS).pattern,
    uiDestination: "foros",
    isSectionRoot: true,
    elementKey: "foros",
    viewId: "foros",
    routeKeyResolver: () => "foros",
    builder: routeFromCatalog(ROUTE_IDS.FOROS).build,
    createInitialScope: (viewState) =>
      withFeedSelectionScope(
        {
          routeKey: "foros",
          initialScrollTop: viewState.scrollTop ?? 0,
          initialActiveTab: viewState.activeTab ?? "inicio",
          initialActiveForumId: viewState.activeForumId ?? null,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
          initialSelectedNewsId: viewState.selectedNewsId ?? null,
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState
      ),
  },
  {
    routeId: ROUTE_IDS.FOROS_TAB,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pathPattern: routeFromCatalog(ROUTE_IDS.FOROS_TAB).pattern,
    uiDestination: "foros",
    elementKey: "foros",
    viewId: "foros",
    routeKeyResolver: () => "foros",
    builder: routeFromCatalog(ROUTE_IDS.FOROS_TAB).build,
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: "foros",
          initialScrollTop: viewState.scrollTop ?? 0,
          initialActiveTab: params.tab ?? viewState.activeTab ?? "inicio",
          initialActiveForumId: viewState.activeForumId ?? null,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
          initialSelectedNewsId: viewState.selectedNewsId ?? null,
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.LISTAS,
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    pathPattern: routeFromCatalog(ROUTE_IDS.LISTAS).pattern,
    uiDestination: "lists",
    isSectionRoot: true,
    elementKey: "listas",
    viewId: "lists",
    routeKeyResolver: () => "lists",
    builder: routeFromCatalog(ROUTE_IDS.LISTAS).build,
    createInitialScope: (viewState) =>
      withFeedSelectionScope(
        {
          routeKey: "lists",
          initialScrollTop: viewState.scrollTop ?? 0,
          initialActiveListId: viewState.activeListId ?? null,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState
      ),
  },
  {
    routeId: ROUTE_IDS.HISTORIAL,
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    pathPattern: routeFromCatalog(ROUTE_IDS.HISTORIAL).pattern,
    uiDestination: "history",
    isSectionRoot: true,
    elementKey: "historial",
    viewId: "history",
    routeKeyResolver: () => "history",
    builder: routeFromCatalog(ROUTE_IDS.HISTORIAL).build,
    createInitialScope: (viewState) =>
      withFeedSelectionScope(
        {
          routeKey: "history",
          initialActiveTab: viewState.activeTab ?? "posts",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState
      ),
  },
  {
    routeId: ROUTE_IDS.HISTORIAL_TAB,
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    pathPattern: routeFromCatalog(ROUTE_IDS.HISTORIAL_TAB).pattern,
    uiDestination: "history",
    elementKey: "historial",
    viewId: "history",
    routeKeyResolver: () => "history",
    builder: routeFromCatalog(ROUTE_IDS.HISTORIAL_TAB).build,
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: "history",
          initialActiveTab: params.tab ?? viewState.activeTab ?? "posts",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.NOTIFICACIONES,
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    pathPattern: routeFromCatalog(ROUTE_IDS.NOTIFICACIONES).pattern,
    uiDestination: "notifications",
    isSectionRoot: true,
    elementKey: "notificaciones",
    viewId: "notifications",
    routeKeyResolver: () => "notifications",
    builder: routeFromCatalog(ROUTE_IDS.NOTIFICACIONES).build,
    createInitialScope: (viewState) =>
      withFeedSelectionScope(
        {
          routeKey: "notifications",
          initialActiveTab: viewState.activeTab ?? "todos",
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
          initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
          initialSelectedNewsId: viewState.selectedNewsId ?? null,
        },
        viewState
      ),
  },
  {
    routeId: ROUTE_IDS.SIGUIENDO,
    sectionId: ROUTE_SECTION_IDS.SIGUIENDO,
    pathPattern: routeFromCatalog(ROUTE_IDS.SIGUIENDO).pattern,
    uiDestination: "following",
    isSectionRoot: true,
    elementKey: "siguiendo",
    viewId: "following",
    routeKeyResolver: () => "following",
    builder: routeFromCatalog(ROUTE_IDS.SIGUIENDO).build,
    createInitialScope: (viewState) => ({
      routeKey: "following",
      initialScrollTop: viewState.scrollTop ?? 0,
    }),
  },
  {
    routeId: ROUTE_IDS.PERFIL,
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    pathPattern: routeFromCatalog(ROUTE_IDS.PERFIL).pattern,
    uiDestination: "profile",
    isSectionRoot: true,
    elementKey: "perfil",
    viewId: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    routeKeyResolver: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    builder: ({ handle = CURRENT_PROFILE_HANDLE } = {}) => routeFromCatalog(ROUTE_IDS.PERFIL).build({ handle }),
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: `profile:${normalizeProfileHandle(params.handle, CURRENT_PROFILE_HANDLE)}`,
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
          initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
          initialActiveTab: viewState.activeTab ?? "posts",
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.PERFIL_TAB,
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    pathPattern: routeFromCatalog(ROUTE_IDS.PERFIL_TAB).pattern,
    uiDestination: "profile",
    elementKey: "perfil",
    viewId: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    routeKeyResolver: ({ handle }) => `profile:${normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE)}`,
    builder: ({ handle = CURRENT_PROFILE_HANDLE, tab = "posts" } = {}) =>
      routeFromCatalog(ROUTE_IDS.PERFIL_TAB).build({ handle, tab }),
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: `profile:${normalizeProfileHandle(params.handle, CURRENT_PROFILE_HANDLE)}`,
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
          initialSelectedOpinionId: viewState.selectedOpinionId ?? null,
          initialActiveTab: params.tab ?? viewState.activeTab ?? "posts",
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.EXPLORAR,
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    pathPattern: routeFromCatalog(ROUTE_IDS.EXPLORAR).pattern,
    uiDestination: "explore",
    isSectionRoot: true,
    elementKey: "explorar",
    viewId: "explore",
    routeKeyResolver: () => "explore",
    builder: routeFromCatalog(ROUTE_IDS.EXPLORAR).build,
    createInitialScope: (viewState, _params, extraState = {}) => ({
      routeKey: "explore",
      initialActiveTab: viewState.activeTab ?? "para-ti",
      initialScrollTop: viewState.scrollTop ?? 0,
      initialSearchState: extraState.exploreSearchState,
    }),
  },
  {
    routeId: ROUTE_IDS.TREND_DETAIL,
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    pathPattern: routeFromCatalog(ROUTE_IDS.TREND_DETAIL).pattern,
    elementKey: "trendDetail",
    viewId: ({ trendId }) => `trend-${trendId}`,
    routeKeyResolver: ({ trendId }) => `trend-${trendId}`,
    builder: routeFromCatalog(ROUTE_IDS.TREND_DETAIL).build,
    createInitialScope: (viewState, params) =>
      withFeedSelectionScope(
        {
          routeKey: `trend-${params.trendId}`,
          initialScrollTop: viewState.scrollTop ?? 0,
          // @deprecated Compat temporal para vistas legacy.
          initialSelectedPostId: viewState.selectedPostId ?? null,
        },
        viewState,
        params
      ),
  },
  {
    routeId: ROUTE_IDS.FORUM_DETAIL,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    pathPattern: routeFromCatalog(ROUTE_IDS.FORUM_DETAIL).pattern,
    elementKey: "foros",
    routeKeyResolver: () => "foros",
    builder: routeFromCatalog(ROUTE_IDS.FORUM_DETAIL).build,
  },
  {
    routeId: ROUTE_IDS.LIST_DETAIL,
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    pathPattern: routeFromCatalog(ROUTE_IDS.LIST_DETAIL).pattern,
    elementKey: "listas",
    routeKeyResolver: () => "lists",
    builder: routeFromCatalog(ROUTE_IDS.LIST_DETAIL).build,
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
