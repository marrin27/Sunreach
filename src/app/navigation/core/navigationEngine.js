import { matchPath } from "react-router-dom";
import { normalizeDetailOrigin } from "../../../shared/navigation/feedNavigationContract";
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../../shared/data/profiles";
import {
  DETAIL_ROUTE_TYPES,
  ROUTE_CATALOG,
  ROUTE_CATALOG_BY_ID,
  ROUTE_IDS,
  ROUTE_SECTION_IDS,
} from "./routeCatalog";
import {
  ROUTE_REGISTRY,
  ROUTE_REGISTRY_BY_ID,
  SECTION_ROOT_PATH_BY_SECTION,
} from "../config/routeRegistry";

const DEFAULT_SECTION_ID = ROUTE_SECTION_IDS.HOME;
const SECTION_ROOT_ROUTE_BY_SECTION = ROUTE_REGISTRY.filter((route) => route.isSectionRoot).reduce(
  (acc, route) => {
    acc[route.sectionId] = route;
    return acc;
  },
  {}
);

const sortByPriority = (a, b) => {
  if (b.priority !== a.priority) {
    return b.priority - a.priority;
  }

  return b.pattern.length - a.pattern.length;
};

const ROUTE_MATCHERS = ROUTE_CATALOG.map((route) => ({
  routeId: route.id,
  sectionId: route.sectionId,
  pattern: route.pattern,
  parse: route.parse,
  build: route.build,
  priority: route.priority ?? 0,
})).sort(sortByPriority);

function splitPathAndSearch(pathnameWithSearch) {
  const [rawPath = "/", ...searchParts] = String(pathnameWithSearch ?? "").split("?");
  const path = rawPath || "/";
  const search = searchParts.length ? `?${searchParts.join("?")}` : "";
  return { path, search };
}

function sanitizeSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

export function normalizeAppPath(pathnameWithSearch) {
  const { path, search } = splitPathAndSearch(pathnameWithSearch);
  const normalizedPath = path === "/" ? "/home" : path;
  return `${normalizedPath}${search}`;
}

function normalizePath(pathnameWithSearch) {
  const [pathname = "/home", ...searchParts] = normalizeAppPath(pathnameWithSearch).split("?");
  const search = searchParts.length ? `?${searchParts.join("?")}` : "";
  return { pathname, search };
}

function buildRouteKey(routeId, params = {}) {
  const routeRegistryItem = ROUTE_REGISTRY_BY_ID[routeId];
  return routeRegistryItem?.routeKeyResolver?.(params) ?? resolveSectionRouteKey(DEFAULT_SECTION_ID);
}

function resolveSectionRouteKey(sectionId) {
  return SECTION_ROOT_ROUTE_BY_SECTION[sectionId]?.routeKeyResolver?.({}) ?? "home";
}

function normalizeRouteParams(routeId, params = {}) {
  if (routeId === ROUTE_IDS.PERFIL || routeId === ROUTE_IDS.PERFIL_TAB) {
    return {
      ...params,
      handle: normalizeProfileHandle(params.handle, CURRENT_PROFILE_HANDLE),
      tab: params.tab ?? null,
    };
  }

  return params;
}

export function buildPath(routeId, params = {}) {
  const route = ROUTE_CATALOG_BY_ID[routeId];
  if (!route?.build) {
    return null;
  }

  return route.build(params);
}

export function buildForumPath(forumId) {
  return buildPath(ROUTE_IDS.FORUM_DETAIL, { forumId });
}

export function buildListPath(listId) {
  return buildPath(ROUTE_IDS.LIST_DETAIL, { listId });
}

export function buildProfilePath(handle, tab = null) {
  if (tab) {
    return buildPath(ROUTE_IDS.PERFIL_TAB, { handle, tab });
  }

  return buildPath(ROUTE_IDS.PERFIL, { handle });
}

export function buildTrendPath(trendId) {
  return buildPath(ROUTE_IDS.TREND_DETAIL, { trendId });
}

export function buildPostPath(postId) {
  return buildPath(ROUTE_IDS.POST_DETAIL, { postId });
}

export function buildOpinionPath(opinionId) {
  return buildPath(ROUTE_IDS.OPINION_DETAIL, { opinionId });
}

export function buildNewsPath(newsId) {
  return buildPath(ROUTE_IDS.NEWS_DETAIL, { newsId });
}

export function buildForosTabPath(tab) {
  return buildPath(ROUTE_IDS.FOROS_TAB, { tab });
}

export function buildHistorialTabPath(tab) {
  return buildPath(ROUTE_IDS.HISTORIAL_TAB, { tab });
}

export function buildNotificacionesTabPath(tab) {
  return buildPath(ROUTE_IDS.NOTIFICACIONES_TAB, { tab });
}

export function buildFeedMediaViewerSearch(mediaId) {
  const normalizedMediaId = sanitizeSegment(mediaId);
  if (!normalizedMediaId) return "";
  return `?media=${encodeURIComponent(normalizedMediaId)}`;
}

export function buildFeedMediaViewerPath(pathname, mediaId) {
  const normalizedPath = sanitizeSegment(pathname);
  if (!normalizedPath) return "/";
  const mediaSearch = buildFeedMediaViewerSearch(mediaId);
  return mediaSearch ? `/${normalizedPath}${mediaSearch}` : `/${normalizedPath}`;
}

export function parsePath(pathnameWithSearch) {
  const { pathname } = normalizePath(pathnameWithSearch);

  for (const matcher of ROUTE_MATCHERS) {
    const match = matchPath({ path: matcher.pattern, end: true }, pathname);
    if (!match?.params) {
      continue;
    }

    const parsedParams = matcher.parse?.(match.params);
    if (parsedParams === null) {
      continue;
    }

    const params = parsedParams ?? {};
    const canonicalPath = buildPath(matcher.routeId, params) ?? pathname;

    return {
      routeId: matcher.routeId,
      sectionId: matcher.sectionId,
      params,
      canonicalPath,
    };
  }

  return null;
}

const DETAIL_TYPE_BY_ROUTE_ID = {
  [ROUTE_IDS.POST_DETAIL]: DETAIL_ROUTE_TYPES.POST,
  [ROUTE_IDS.OPINION_DETAIL]: DETAIL_ROUTE_TYPES.OPINION,
  [ROUTE_IDS.NEWS_DETAIL]: DETAIL_ROUTE_TYPES.NEWS,
  [ROUTE_IDS.FORUM_DETAIL]: DETAIL_ROUTE_TYPES.FORUM,
  [ROUTE_IDS.LIST_DETAIL]: DETAIL_ROUTE_TYPES.LIST,
  [ROUTE_IDS.PERFIL]: DETAIL_ROUTE_TYPES.PROFILE,
  [ROUTE_IDS.PERFIL_TAB]: DETAIL_ROUTE_TYPES.PROFILE,
  [ROUTE_IDS.PERFIL_LEGACY]: DETAIL_ROUTE_TYPES.PROFILE,
  [ROUTE_IDS.TREND_DETAIL]: DETAIL_ROUTE_TYPES.TREND,
  [ROUTE_IDS.FOROS_TAB]: DETAIL_ROUTE_TYPES.FOROS,
  [ROUTE_IDS.HISTORIAL_TAB]: DETAIL_ROUTE_TYPES.HISTORIAL,
  [ROUTE_IDS.NOTIFICACIONES_TAB]: DETAIL_ROUTE_TYPES.NOTIFICACIONES,
};

export function parseDetailRoute(pathnameWithSearch) {
  const parsed = parsePath(pathnameWithSearch);
  if (!parsed) return null;

  const type = DETAIL_TYPE_BY_ROUTE_ID[parsed.routeId];
  if (!type) return null;

  const { search } = normalizePath(pathnameWithSearch);
  const searchParams = new URLSearchParams(search);
  const mediaId = sanitizeSegment(searchParams.get("media"));

  return {
    type,
    pattern: ROUTE_CATALOG_BY_ID[parsed.routeId]?.pattern,
    params: {
      ...parsed.params,
      ...(mediaId ? { mediaId } : {}),
    },
    path: parsed.canonicalPath,
  };
}

export function isFeedDetailPath(pathnameWithSearch) {
  const parsedDetailRoute = parseDetailRoute(pathnameWithSearch);
  if (!parsedDetailRoute) {
    return false;
  }

  return (
    parsedDetailRoute.type === DETAIL_ROUTE_TYPES.POST ||
    parsedDetailRoute.type === DETAIL_ROUTE_TYPES.OPINION ||
    parsedDetailRoute.type === DETAIL_ROUTE_TYPES.NEWS
  );
}

export function resolveRouteState(pathnameWithSearch, context = {}) {
  const parsed = parsePath(pathnameWithSearch);
  const detailOrigin = normalizeDetailOrigin(context?.detailOrigin ?? null);

  if (!parsed) {
    const { pathname } = normalizePath(pathnameWithSearch);
    return {
      routeId: null,
      sectionId: DEFAULT_SECTION_ID,
      routeKey: resolveSectionRouteKey(DEFAULT_SECTION_ID),
      params: {},
      path: pathname,
    };
  }

  const normalizedParams = normalizeRouteParams(parsed.routeId, parsed.params);
  const { search } = normalizePath(pathnameWithSearch);
  const searchParams = new URLSearchParams(search);
  const mediaId = sanitizeSegment(searchParams.get("media"));
  const paramsWithSearch = mediaId
    ? {
        ...normalizedParams,
        mediaId,
      }
    : normalizedParams;
  const routeKey = buildRouteKey(parsed.routeId, paramsWithSearch);

  return {
    routeId: parsed.routeId,
    sectionId: parsed.sectionId,
    routeKey,
    params: paramsWithSearch,
    path: parsed.canonicalPath,
    ...(ROUTE_CATALOG_BY_ID[parsed.routeId]?.detailType ? { detailOrigin } : {}),
  };
}

export function getSectionFromPath(pathname) {
  return parsePath(normalizeAppPath(pathname))?.sectionId ?? ROUTE_SECTION_IDS.HOME;
}

export function getRouteStateFromPath(pathname, options = {}) {
  const state = resolveRouteState(normalizeAppPath(pathname), {
    detailOrigin: options?.detailOrigin,
  });

  if (!state) return null;

  const { routeId: _routeId, ...legacyState } = state;
  return legacyState;
}

export function getPathFromSection(sectionId, options = {}) {
  if (sectionId === ROUTE_SECTION_IDS.PERFIL) {
    const profileHandle = normalizeProfileHandle(options.profileHandle, CURRENT_PROFILE_HANDLE);
    if (options.profileTab) {
      return buildPath(ROUTE_IDS.PERFIL_TAB, {
        handle: profileHandle,
        tab: options.profileTab,
      });
    }

    return buildPath(ROUTE_IDS.PERFIL, { handle: profileHandle });
  }

  if (sectionId === ROUTE_SECTION_IDS.FOROS && options.tab) {
    return buildPath(ROUTE_IDS.FOROS_TAB, { tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.HISTORIAL && options.tab) {
    return buildPath(ROUTE_IDS.HISTORIAL_TAB, { tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.NOTIFICACIONES && options.tab) {
    return buildPath(ROUTE_IDS.NOTIFICACIONES_TAB, { tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return buildPath(ROUTE_IDS.TREND_DETAIL, { trendId: options.trendId });
  }

  if (sectionId === ROUTE_SECTION_IDS.LISTAS && options.listId) {
    return buildPath(ROUTE_IDS.LIST_DETAIL, { listId: options.listId });
  }

  return getSectionRootPath(sectionId);
}

export function getSectionRootPath(sectionId) {
  return SECTION_ROOT_PATH_BY_SECTION[sectionId] ?? SECTION_ROOT_PATH_BY_SECTION[DEFAULT_SECTION_ID] ?? "/home";
}
