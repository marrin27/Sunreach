/** Adapta pathnames a estado de ruta/sección y construye rutas por sección o detalle. */
import { matchPath } from "react-router-dom";
import {
  ROUTE_IDS,
  ROUTE_REGISTRY,
  ROUTE_REGISTRY_BY_ID,
  ROUTE_SECTION_IDS,
  SECTION_ROOT_PATH_BY_SECTION,
} from "../config/routes.config";
import {
  buildFeedMediaViewerPath,
  DETAIL_ROUTE_TYPES,
  parseDetailRoute,
} from "../config/detailRoutes.config";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../../shared/data/profiles";
import { normalizeDetailOrigin } from "../../../shared/navigation/feedNavigationContract";

function splitPathAndSearch(pathname) {
  const [path = "/", ...searchParts] = String(pathname ?? "").split("?");
  const search = searchParts.length ? `?${searchParts.join("?")}` : "";
  return {
    path: path || "/",
    search,
  };
}

export function normalizeAppPath(pathname) {
  const { path, search } = splitPathAndSearch(pathname);
  const normalizedPath = path === "/" ? "/home" : path;
  return `${normalizedPath}${search}`;
}

const DEFAULT_SECTION_ID = ROUTE_SECTION_IDS.HOME;

const SECTION_ROOT_ROUTE_BY_SECTION = ROUTE_REGISTRY.filter((route) => route.isSectionRoot).reduce(
  (acc, route) => {
    acc[route.sectionId] = route;
    return acc;
  },
  {},
);

function resolveSectionRouteKey(sectionId) {
  return SECTION_ROOT_ROUTE_BY_SECTION[sectionId]?.routeKeyResolver?.({}) ?? "home";
}

const MATCH_PRIORITY_ROUTE_IDS = [
  ROUTE_IDS.TREND_DETAIL,
  ROUTE_IDS.POST_DETAIL,
  ROUTE_IDS.OPINION_DETAIL,
  ROUTE_IDS.NEWS_DETAIL,
  ROUTE_IDS.FORUM_DETAIL,
  ROUTE_IDS.LIST_DETAIL,
  ROUTE_IDS.FOROS_TAB,
  ROUTE_IDS.HISTORIAL_TAB,
  ROUTE_IDS.NOTIFICACIONES_TAB,
];

const MATCH_PRIORITY_ROUTE_ID_SET = new Set(MATCH_PRIORITY_ROUTE_IDS);

const SECTION_MATCHERS = [
  ...MATCH_PRIORITY_ROUTE_IDS.map((routeId) => ROUTE_REGISTRY_BY_ID[routeId]).filter(Boolean),
  ...ROUTE_REGISTRY.filter(
    (route) => !MATCH_PRIORITY_ROUTE_ID_SET.has(route.routeId) && route.routeId !== ROUTE_IDS.PERFIL && route.routeId !== ROUTE_IDS.PERFIL_TAB
  ),
].map((route) => ({
  routeId: route.routeId,
  sectionId: route.sectionId,
  pathPattern: route.pathPattern,
  routeKeyResolver: route.routeKeyResolver,
}));

const FALLBACK_SECTION_STATE = {
  sectionId: DEFAULT_SECTION_ID,
  routeKey: resolveSectionRouteKey(DEFAULT_SECTION_ID),
};

function resolvePostDetailOriginRoute(originState = {}) {
  const normalizedOrigin = normalizeDetailOrigin(originState) ?? {};
  const originViewKey =
    typeof normalizedOrigin?.originViewKey === "string" ? normalizedOrigin.originViewKey.trim() : "";
  const originSnapshot = normalizedOrigin?.originSnapshot ?? null;

  if (!originViewKey) {
    return {
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.HOME),
      routeParams: {},
    };
  }

  if (originViewKey.startsWith("profile:")) {
    const handle = normalizeProfileHandle(originViewKey.replace("profile:", ""), CURRENT_PROFILE_HANDLE);

    return {
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: `profile:${handle}`,
      routeParams: {
        handle,
        ...(originSnapshot?.activeTab ? { tab: originSnapshot.activeTab } : {}),
      },
    };
  }

  if (originViewKey.startsWith("trend-")) {
    const trendId = originViewKey.replace("trend-", "");
    return {
      sectionId: ROUTE_SECTION_IDS.EXPLORAR,
      routeKey: `trend-${trendId}`,
      routeParams: { trendId },
    };
  }

  if (originViewKey === "explore" || originViewKey === "explore-search") {
    return {
      sectionId: ROUTE_SECTION_IDS.EXPLORAR,
      routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.EXPLORAR),
      routeParams: {},
    };
  }

  if (originViewKey === "history") {
    return {
      sectionId: ROUTE_SECTION_IDS.HISTORIAL,
      routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.HISTORIAL),
      routeParams: {
        ...(originSnapshot?.activeTab ? { tab: originSnapshot.activeTab } : {}),
      },
    };
  }

  if (originViewKey === "lists") {
    return {
      sectionId: ROUTE_SECTION_IDS.LISTAS,
      routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.LISTAS),
      routeParams: {
        ...(originSnapshot?.activeListId ? { listId: originSnapshot.activeListId } : {}),
      },
    };
  }

  if (originViewKey === "foros") {
    return {
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.FOROS),
      routeParams: {
        ...(originSnapshot?.activeTab ? { tab: originSnapshot.activeTab } : {}),
        ...(originSnapshot?.activeForumId ? { forumId: originSnapshot.activeForumId } : {}),
        ...(originSnapshot?.selectedOpinionId ? { opinionId: originSnapshot.selectedOpinionId } : {}),
        ...(originSnapshot?.selectedNewsId ? { newsId: originSnapshot.selectedNewsId } : {}),
      },
    };
  }

  if (originViewKey === "following") {
    return {
      sectionId: ROUTE_SECTION_IDS.SIGUIENDO,
      routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.SIGUIENDO),
      routeParams: {},
    };
  }

  return {
    sectionId: ROUTE_SECTION_IDS.HOME,
    routeKey: resolveSectionRouteKey(ROUTE_SECTION_IDS.HOME),
    routeParams: {},
  };
}

const DETAIL_ROUTE_CONFIG = {
  [DETAIL_ROUTE_TYPES.TREND]: {
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    routeKey: ({ trendId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.TREND_DETAIL].routeKeyResolver({ trendId }),
    params: ({ trendId }) => ({ trendId }),
    path: ({ trendId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.TREND_DETAIL].builder({ trendId }),
  },
  [DETAIL_ROUTE_TYPES.FOROS]: {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.FOROS),
    params: ({ tab }) => ({ tab }),
    path: ({ tab }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.FOROS_TAB].builder({ tab }),
  },
  [DETAIL_ROUTE_TYPES.HISTORIAL]: {
    sectionId: ROUTE_SECTION_IDS.HISTORIAL,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.HISTORIAL),
    params: ({ tab }) => ({ tab }),
    path: ({ tab }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.HISTORIAL_TAB].builder({ tab }),
  },
  [DETAIL_ROUTE_TYPES.NOTIFICACIONES]: {
    sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.NOTIFICACIONES),
    params: ({ tab }) => ({ tab }),
    path: ({ tab }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.NOTIFICACIONES_TAB].builder({ tab }),
  },
  [DETAIL_ROUTE_TYPES.PROFILE]: {
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    routeKey: ({ handle }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL].routeKeyResolver({ handle }),
    params: ({ handle, tab }) => ({ handle, ...(tab ? { tab } : {}) }),
    path: ({ handle, tab }) =>
      tab
        ? ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL_TAB].builder({ handle, tab })
        : ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL].builder({ handle }),
    transformParams: ({ handle, tab }) => ({
      handle: normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE),
      tab: tab ?? null,
    }),
  },
  [DETAIL_ROUTE_TYPES.POST]: {
    sectionId: (_params, detailOrigin) => resolvePostDetailOriginRoute(detailOrigin).sectionId,
    routeKey: (_params, detailOrigin) => resolvePostDetailOriginRoute(detailOrigin).routeKey,
    params: ({ postId, mediaId }) => ({ postId, ...(mediaId ? { mediaId } : {}) }),
    extraParams: (_params, detailOrigin) => resolvePostDetailOriginRoute(detailOrigin).routeParams,
    path: ({ postId, mediaId }) =>
      mediaId
        ? buildFeedMediaViewerPath(ROUTE_REGISTRY_BY_ID[ROUTE_IDS.POST_DETAIL].builder({ postId }), mediaId)
        : ROUTE_REGISTRY_BY_ID[ROUTE_IDS.POST_DETAIL].builder({ postId }),
  },
  [DETAIL_ROUTE_TYPES.OPINION]: {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.FOROS),
    params: ({ opinionId, mediaId }) => ({ opinionId, ...(mediaId ? { mediaId } : {}) }),
    path: ({ opinionId, mediaId }) =>
      mediaId
        ? buildFeedMediaViewerPath(ROUTE_REGISTRY_BY_ID[ROUTE_IDS.OPINION_DETAIL].builder({ opinionId }), mediaId)
        : ROUTE_REGISTRY_BY_ID[ROUTE_IDS.OPINION_DETAIL].builder({ opinionId }),
  },
  [DETAIL_ROUTE_TYPES.NEWS]: {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.FOROS),
    params: ({ newsId, mediaId }) => ({ newsId, ...(mediaId ? { mediaId } : {}) }),
    path: ({ newsId, mediaId }) =>
      mediaId
        ? buildFeedMediaViewerPath(ROUTE_REGISTRY_BY_ID[ROUTE_IDS.NEWS_DETAIL].builder({ newsId }), mediaId)
        : ROUTE_REGISTRY_BY_ID[ROUTE_IDS.NEWS_DETAIL].builder({ newsId }),
  },
  [DETAIL_ROUTE_TYPES.FORUM]: {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.FOROS),
    params: ({ forumId }) => ({ forumId }),
    path: ({ forumId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.FORUM_DETAIL].builder({ forumId }),
  },
  [DETAIL_ROUTE_TYPES.LIST]: {
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    routeKey: () => resolveSectionRouteKey(ROUTE_SECTION_IDS.LISTAS),
    params: ({ listId }) => ({ listId }),
    path: ({ listId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.LIST_DETAIL].builder({ listId }),
  },
};

export function getSectionFromPath(pathname, options = {}) {
  const normalizedPath = normalizeAppPath(pathname);
  const detailRoute = parseDetailRoute(normalizedPath);
  const detailOrigin = normalizeDetailOrigin(options?.detailOrigin ?? null);

  if (detailRoute?.type) {
    const detailSection = DETAIL_ROUTE_CONFIG[detailRoute.type]?.sectionId;
    return typeof detailSection === "function"
      ? detailSection(detailRoute.params, detailOrigin)
      : detailSection ?? FALLBACK_SECTION_STATE.sectionId;
  }

  for (const matcher of SECTION_MATCHERS) {
    if (matchPath({ path: matcher.pathPattern, end: false }, normalizedPath)) {
      return matcher.sectionId;
    }
  }

  return FALLBACK_SECTION_STATE.sectionId;
}

export function getRouteStateFromPath(pathname, options = {}) {
  const normalizedPath = normalizeAppPath(pathname);
  const { path: normalizedPathname } = splitPathAndSearch(normalizedPath);
  const detailRoute = parseDetailRoute(normalizedPath);
  const detailOrigin = normalizeDetailOrigin(options?.detailOrigin ?? null);

  if (detailRoute?.type) {
    const detailConfig = DETAIL_ROUTE_CONFIG[detailRoute.type];

    if (!detailConfig) {
      return null;
    }

    const params = detailConfig.transformParams
      ? detailConfig.transformParams(detailRoute.params)
      : detailRoute.params;

    const sectionId =
      typeof detailConfig.sectionId === "function"
        ? detailConfig.sectionId(params, detailOrigin)
        : detailConfig.sectionId;
    const routeKey =
      typeof detailConfig.routeKey === "function"
        ? detailConfig.routeKey(params, detailOrigin)
        : detailConfig.routeKey;
    const extraParams =
      typeof detailConfig.extraParams === "function"
        ? detailConfig.extraParams(params, detailOrigin)
        : {};

    return {
      sectionId,
      routeKey,
      params: { ...extraParams, ...detailConfig.params(params) },
      path: detailConfig.path(params),
      detailOrigin,
    };
  }

  for (const matcher of SECTION_MATCHERS) {
    const match = matchPath({ path: matcher.pathPattern, end: false }, normalizedPath);
    if (!match?.params) {
      continue;
    }

    const params = Object.entries(match.params).reduce((acc, [key, value]) => {
      if (value == null) {
        return acc;
      }

      acc[key] = value;
      return acc;
    }, {});

    return {
      sectionId: matcher.sectionId,
      routeKey: matcher.routeKeyResolver?.(params) ?? resolveSectionRouteKey(matcher.sectionId),
      params,
      path: normalizedPathname,
    };
  }

  const sectionId = getSectionFromPath(normalizedPath, { detailOrigin });

  return {
    sectionId,
    routeKey: resolveSectionRouteKey(sectionId),
    params: {},
    path: normalizedPathname,
  };
}

export function getPathFromSection(sectionId, options = {}) {
  if (sectionId === ROUTE_SECTION_IDS.PERFIL) {
    const profileHandle = options.profileHandle ?? CURRENT_PROFILE_HANDLE;
    if (options.profileTab) {
      return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL_TAB].builder({
        handle: profileHandle,
        tab: options.profileTab,
      });
    }

    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL].builder({
      handle: profileHandle,
    });
  }

  if (sectionId === ROUTE_SECTION_IDS.FOROS && options.tab) {
    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.FOROS_TAB].builder({ tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.HISTORIAL && options.tab) {
    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.HISTORIAL_TAB].builder({ tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.NOTIFICACIONES && options.tab) {
    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.NOTIFICACIONES_TAB].builder({ tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.TREND_DETAIL].builder({ trendId: options.trendId });
  }

  return SECTION_ROOT_PATH_BY_SECTION[sectionId] ?? SECTION_ROOT_PATH_BY_SECTION[FALLBACK_SECTION_STATE.sectionId] ?? "/home";
}
