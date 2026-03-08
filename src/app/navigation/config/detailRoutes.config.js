/** Wrapper temporal de rutas de detalle basado en routeCatalog. */
import { matchPath } from "react-router-dom";
import {
  DETAIL_ROUTE_TYPES,
  resolveMockRouteId,
  ROUTE_CATALOG,
  ROUTE_IDS,
} from "../core/routeCatalog";

const sanitizeSegment = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
};

const routeById = (routeId) => ROUTE_CATALOG.find((route) => route.id === routeId);

export const DETAIL_ROUTE_PATTERNS = {
  POST: routeById(ROUTE_IDS.POST_DETAIL).pattern,
  OPINION: routeById(ROUTE_IDS.OPINION_DETAIL).pattern,
  NEWS: routeById(ROUTE_IDS.NEWS_DETAIL).pattern,
  FORUM: routeById(ROUTE_IDS.FORUM_DETAIL).pattern,
  LIST: routeById(ROUTE_IDS.LIST_DETAIL).pattern,
  PROFILE: routeById(ROUTE_IDS.PERFIL).pattern,
  PROFILE_TAB: routeById(ROUTE_IDS.PERFIL_TAB).pattern,
  PROFILE_LEGACY: routeById(ROUTE_IDS.PERFIL_LEGACY).pattern,
  TREND: routeById(ROUTE_IDS.TREND_DETAIL).pattern,
  FOROS_TAB: routeById(ROUTE_IDS.FOROS_TAB).pattern,
  HISTORIAL_TAB: routeById(ROUTE_IDS.HISTORIAL_TAB).pattern,
  NOTIFICACIONES_TAB: routeById(ROUTE_IDS.NOTIFICACIONES_TAB).pattern,
};

export const SECTION_TAB_ROUTE_PATTERNS = {
  FOROS: DETAIL_ROUTE_PATTERNS.FOROS_TAB,
  HISTORIAL: DETAIL_ROUTE_PATTERNS.HISTORIAL_TAB,
  NOTIFICACIONES: DETAIL_ROUTE_PATTERNS.NOTIFICACIONES_TAB,
  PERFIL: DETAIL_ROUTE_PATTERNS.PROFILE_TAB,
};

export { DETAIL_ROUTE_TYPES, resolveMockRouteId };

export function buildPostPath(postId) {
  return routeById(ROUTE_IDS.POST_DETAIL).build({ postId });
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

function resolveFeedMediaViewerParam(search = "") {
  if (!search) return null;
  const normalizedSearch = search.startsWith("?") ? search : `?${search}`;
  const searchParams = new URLSearchParams(normalizedSearch);
  const mediaId = searchParams.get("media");
  return sanitizeSegment(mediaId) || null;
}

export function buildOpinionPath(opinionId) {
  return routeById(ROUTE_IDS.OPINION_DETAIL).build({ opinionId });
}

export function buildNewsPath(newsId) {
  return routeById(ROUTE_IDS.NEWS_DETAIL).build({ newsId });
}

export function buildForumPath(forumId) {
  return routeById(ROUTE_IDS.FORUM_DETAIL).build({ forumId });
}

export function buildListPath(listId) {
  return routeById(ROUTE_IDS.LIST_DETAIL).build({ listId });
}

export function buildProfilePath(handle, tab = null) {
  if (tab) {
    return routeById(ROUTE_IDS.PERFIL_TAB).build({ handle, tab });
  }
  return routeById(ROUTE_IDS.PERFIL).build({ handle });
}

export function buildTrendPath(trendId) {
  return routeById(ROUTE_IDS.TREND_DETAIL).build({ trendId });
}

export function buildForosTabPath(tab) {
  return routeById(ROUTE_IDS.FOROS_TAB).build({ tab });
}

export function buildHistorialTabPath(tab) {
  return routeById(ROUTE_IDS.HISTORIAL_TAB).build({ tab });
}

export function buildNotificacionesTabPath(tab) {
  return routeById(ROUTE_IDS.NOTIFICACIONES_TAB).build({ tab });
}

const DETAIL_MATCHERS = ROUTE_CATALOG
  .filter((route) => route.detailType)
  .sort((a, b) => b.priority - a.priority)
  .map((route) => ({
    type: route.detailType,
    pattern: route.pattern,
    paramsResolver: route.parse,
  }));

export function parseDetailRoute(pathname) {
  const [rawPathname, rawSearch = ""] = String(pathname ?? "").split("?");
  const normalizedPath = sanitizeSegment(rawPathname) ? `/${sanitizeSegment(rawPathname)}` : "/";
  const normalizedSearch = rawSearch ? `?${rawSearch}` : "";
  const mediaId = resolveFeedMediaViewerParam(rawSearch);

  for (const matcher of DETAIL_MATCHERS) {
    const match = matchPath(matcher.pattern, normalizedPath);
    if (!match?.params) continue;

    const resolvedParams = matcher.paramsResolver(match.params);
    if (!resolvedParams) continue;

    return {
      type: matcher.type,
      pattern: matcher.pattern,
      params: mediaId ? { ...resolvedParams, mediaId } : resolvedParams,
      path: `${normalizedPath}${normalizedSearch}`,
    };
  }

  return null;
}
