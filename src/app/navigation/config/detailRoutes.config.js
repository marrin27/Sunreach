/** Wrapper temporal de rutas de detalle basado en routeCatalog. */
import {
  DETAIL_ROUTE_TYPES,
  resolveMockRouteId,
  ROUTE_CATALOG,
  ROUTE_IDS,
} from "../core/routeCatalog";
import { buildPath, parsePath } from "../core/navigationEngine";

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

  return {
    type,
    pattern: routeById(parsed.routeId)?.pattern,
    params: parsed.params,
    path: parsed.canonicalPath,
  };
}
