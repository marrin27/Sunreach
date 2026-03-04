import { matchPath } from "react-router-dom";
import {
  ROUTE_IDS,
  ROUTE_KEY_BY_SECTION,
  ROUTE_REGISTRY,
  ROUTE_REGISTRY_BY_ID,
  ROUTE_SECTION_IDS,
  SECTION_ROOT_PATH_BY_SECTION,
} from "./routes.config";
import { DETAIL_ROUTE_TYPES, parseDetailRoute } from "./detailRoutes.config";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../shared/data/profiles";

export function normalizeAppPath(pathname) {
  return pathname === "/" ? "/home" : pathname;
}

const SECTION_PATH_ENTRIES = Object.entries(SECTION_ROOT_PATH_BY_SECTION);

const DETAIL_ROUTE_CONFIG = {
  [DETAIL_ROUTE_TYPES.TREND]: {
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    routeKey: ({ trendId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.TREND_DETAIL].routeKeyResolver({ trendId }),
    params: ({ trendId }) => ({ trendId }),
    path: ({ trendId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.TREND_DETAIL].builder({ trendId }),
  },
  [DETAIL_ROUTE_TYPES.PROFILE]: {
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    routeKey: ({ handle }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL].routeKeyResolver({ handle }),
    params: ({ handle, tab }) => ({ handle, ...(tab ? { tab } : {}) }),
    path: ({ handle, tab }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL].builder({ handle, tab }),
    transformParams: ({ handle, tab }) => ({
      handle: normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE),
      tab: tab ?? null,
    }),
  },
  [DETAIL_ROUTE_TYPES.POST]: {
    sectionId: ROUTE_SECTION_IDS.HOME,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME] ?? "home",
    params: ({ postId }) => ({ postId }),
    path: ({ postId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.POST_DETAIL].builder({ postId }),
  },
  [DETAIL_ROUTE_TYPES.OPINION]: {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS] ?? "foros",
    params: ({ opinionId }) => ({ opinionId }),
    path: ({ opinionId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.OPINION_DETAIL].builder({ opinionId }),
  },
  [DETAIL_ROUTE_TYPES.FORUM]: {
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS] ?? "foros",
    params: ({ forumId }) => ({ forumId }),
    path: ({ forumId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.FORUM_DETAIL].builder({ forumId }),
  },
  [DETAIL_ROUTE_TYPES.LIST]: {
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.LISTAS] ?? "lists",
    params: ({ listId }) => ({ listId }),
    path: ({ listId }) => ROUTE_REGISTRY_BY_ID[ROUTE_IDS.LIST_DETAIL].builder({ listId }),
  },
};

function getSectionIdBySectionPaths(pathname) {
  return (
    SECTION_PATH_ENTRIES.find(([, basePath]) =>
      matchPath({ path: `${basePath}/*`, end: false }, pathname),
    )?.[0] ?? null
  );
}

export function getSectionFromPath(pathname) {
  const normalizedPath = normalizeAppPath(pathname);
  const sectionFromBasePath = getSectionIdBySectionPaths(normalizedPath);

  if (sectionFromBasePath) {
    return sectionFromBasePath;
  }

  for (const route of ROUTE_REGISTRY) {
    if (matchPath({ path: route.pathPattern, end: false }, normalizedPath)) {
      return route.sectionId;
    }
  }

  return ROUTE_SECTION_IDS.HOME;
}

export function getRouteStateFromPath(pathname) {
  const normalizedPath = normalizeAppPath(pathname);
  const detailRoute = parseDetailRoute(normalizedPath);

  if (detailRoute?.type) {
    const detailConfig = DETAIL_ROUTE_CONFIG[detailRoute.type];

    if (!detailConfig) {
      return null;
    }

    const params = detailConfig.transformParams
      ? detailConfig.transformParams(detailRoute.params)
      : detailRoute.params;

    return {
      sectionId: detailConfig.sectionId,
      routeKey: detailConfig.routeKey(params),
      params: detailConfig.params(params),
      path: detailConfig.path(params),
    };
  }

  const sectionId = getSectionFromPath(normalizedPath);

  return {
    sectionId,
    routeKey: ROUTE_KEY_BY_SECTION[sectionId] ?? "home",
    params: {},
    path: normalizedPath,
  };
}

export function getPathFromSection(sectionId, options = {}) {
  if (sectionId === ROUTE_SECTION_IDS.PERFIL) {
    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.PERFIL].builder({
      handle: options.profileHandle ?? CURRENT_PROFILE_HANDLE,
      tab: options.profileTab ?? null,
    });
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return ROUTE_REGISTRY_BY_ID[ROUTE_IDS.TREND_DETAIL].builder({ trendId: options.trendId });
  }

  return SECTION_ROOT_PATH_BY_SECTION[sectionId] ?? "/home";
}
