import { matchPath } from "react-router-dom";
import {
  APP_ROUTES,
  ROUTE_KEY_BY_SECTION,
  ROUTE_SECTION_IDS,
  SECTION_PATHS,
} from "./routes.config";
import {
  DETAIL_ROUTE_PATTERNS,
  DETAIL_ROUTE_TYPES,
  buildProfilePath,
  buildTrendPath,
  parseDetailRoute,
} from "./detailRoutes.config";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../shared/data/profiles";

export function normalizeAppPath(pathname) {
  return pathname === "/" ? "/home" : pathname;
}

const SECTION_PATH_ENTRIES = Object.entries(SECTION_PATHS);

const DETAIL_ROUTE_CONFIG = {
  [DETAIL_ROUTE_TYPES.TREND]: {
    pattern: DETAIL_ROUTE_PATTERNS.TREND,
    sectionId: ROUTE_SECTION_IDS.EXPLORAR,
    routeKey: ({ trendId }) => `trend-${trendId}`,
    params: ({ trendId }) => ({ trendId }),
    path: ({ trendId }) => buildTrendPath(trendId),
  },
  [DETAIL_ROUTE_TYPES.PROFILE]: {
    pattern: DETAIL_ROUTE_PATTERNS.PROFILE,
    sectionId: ROUTE_SECTION_IDS.PERFIL,
    routeKey: ({ handle }) => `profile:${handle}`,
    params: ({ handle, tab }) => ({ handle, ...(tab ? { tab } : {}) }),
    path: ({ handle, tab }) => buildProfilePath(handle, tab ?? null),
    transformParams: ({ handle, tab }) => ({
      handle: normalizeProfileHandle(handle, CURRENT_PROFILE_HANDLE),
      tab: tab ?? null,
    }),
  },
  [DETAIL_ROUTE_TYPES.POST]: {
    pattern: DETAIL_ROUTE_PATTERNS.POST,
    sectionId: ROUTE_SECTION_IDS.HOME,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME] ?? "home",
    params: ({ postId }) => ({ postId }),
    path: (_params, parsedPath) => parsedPath,
  },
  [DETAIL_ROUTE_TYPES.OPINION]: {
    pattern: DETAIL_ROUTE_PATTERNS.OPINION,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS] ?? "foros",
    params: ({ opinionId }) => ({ opinionId }),
    path: (_params, parsedPath) => parsedPath,
  },
  [DETAIL_ROUTE_TYPES.FORUM]: {
    pattern: DETAIL_ROUTE_PATTERNS.FORUM,
    sectionId: ROUTE_SECTION_IDS.FOROS,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS] ?? "foros",
    params: ({ forumId }) => ({ forumId }),
    path: (_params, parsedPath) => parsedPath,
  },
  [DETAIL_ROUTE_TYPES.LIST]: {
    pattern: DETAIL_ROUTE_PATTERNS.LIST,
    sectionId: ROUTE_SECTION_IDS.LISTAS,
    routeKey: () => ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.LISTAS] ?? "lists",
    params: ({ listId }) => ({ listId }),
    path: (_params, parsedPath) => parsedPath,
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

  for (const route of APP_ROUTES) {
    if (matchPath({ path: route.path, end: false }, normalizedPath)) {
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
      path: detailConfig.path(params, detailRoute.path),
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
    const handle = normalizeProfileHandle(
      options.profileHandle ?? CURRENT_PROFILE_HANDLE,
      CURRENT_PROFILE_HANDLE,
    );
    return buildProfilePath(handle, options.profileTab ?? null);
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return buildTrendPath(options.trendId);
  }

  return SECTION_PATHS[sectionId] ?? "/home";
}
