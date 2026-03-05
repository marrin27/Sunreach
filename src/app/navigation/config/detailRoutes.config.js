/** Helpers para construir y parsear rutas de detalle (post, perfil, foro, lista, trend). */
import { matchPath } from "react-router-dom";
import { hasProfileHandle, normalizeProfileHandle } from "../../../shared/data/profiles";

const sanitizeSegment = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
};

export const DETAIL_ROUTE_PATTERNS = {
  POST: "/post/:postId",
  OPINION: "/opinion/:opinionId",
  NEWS: "/news/:newsId",
  FORUM: "/foros/:forumId",
  LIST: "/listas/:listId",
  PROFILE: "/:handle",
  PROFILE_TAB: "/:handle/tab/:tab",
  PROFILE_LEGACY: "/perfil/:handle/:tab?",
  TREND: "/explorar/trend/:trendId",
  FOROS_TAB: "/foros/tab/:tab",
  HISTORIAL_TAB: "/historial/tab/:tab",
  NOTIFICACIONES_TAB: "/notificaciones/tab/:tab",
};


export const SECTION_TAB_ROUTE_PATTERNS = {
  FOROS: DETAIL_ROUTE_PATTERNS.FOROS_TAB,
  HISTORIAL: DETAIL_ROUTE_PATTERNS.HISTORIAL_TAB,
  NOTIFICACIONES: DETAIL_ROUTE_PATTERNS.NOTIFICACIONES_TAB,
  PERFIL: DETAIL_ROUTE_PATTERNS.PROFILE_TAB,
};
export const DETAIL_ROUTE_TYPES = {
  POST: "post",
  OPINION: "opinion",
  NEWS: "news",
  FORUM: "forum",
  LIST: "list",
  PROFILE: "profile",
  TREND: "trend",
  FOROS: "foros",
  HISTORIAL: "historial",
  NOTIFICACIONES: "notificaciones",
};

export function resolveMockRouteId(rawId, fallback = null) {
  const normalized = sanitizeSegment(rawId);
  if (!normalized) return fallback;
  const [baseId] = normalized.split("--");
  return sanitizeSegment(baseId || normalized) || fallback;
}

export function buildPostPath(postId) {
  return `/post/${sanitizeSegment(postId)}`;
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
  return `/opinion/${sanitizeSegment(opinionId)}`;
}

export function buildNewsPath(newsId) {
  return `/news/${sanitizeSegment(newsId)}`;
}

export function buildForumPath(forumId) {
  return `/foros/${sanitizeSegment(forumId)}`;
}

export function buildListPath(listId) {
  return `/listas/${sanitizeSegment(listId)}`;
}

export function buildProfilePath(handle, tab = null) {
  const normalizedHandle = sanitizeSegment(handle);
  const normalizedTab = sanitizeSegment(tab);
  const handleWithPrefix = normalizedHandle.startsWith("@")
    ? normalizedHandle
    : `@${normalizedHandle}`;
  return normalizedTab
    ? `/${handleWithPrefix}/tab/${normalizedTab}`
    : `/${handleWithPrefix}`;
}

export function buildTrendPath(trendId) {
  return `/explorar/trend/${sanitizeSegment(trendId)}`;
}

export function buildForosTabPath(tab) {
  return `/foros/tab/${sanitizeSegment(tab)}`;
}

export function buildHistorialTabPath(tab) {
  return `/historial/tab/${sanitizeSegment(tab)}`;
}

export function buildNotificacionesTabPath(tab) {
  return `/notificaciones/tab/${sanitizeSegment(tab)}`;
}

const DETAIL_MATCHERS = [
  {
    type: DETAIL_ROUTE_TYPES.FOROS,
    pattern: DETAIL_ROUTE_PATTERNS.FOROS_TAB,
    paramsResolver: (params) => ({ tab: resolveMockRouteId(params.tab) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.HISTORIAL,
    pattern: DETAIL_ROUTE_PATTERNS.HISTORIAL_TAB,
    paramsResolver: (params) => ({ tab: resolveMockRouteId(params.tab) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.NOTIFICACIONES,
    pattern: DETAIL_ROUTE_PATTERNS.NOTIFICACIONES_TAB,
    paramsResolver: (params) => ({ tab: resolveMockRouteId(params.tab) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.POST,
    pattern: DETAIL_ROUTE_PATTERNS.POST,
    paramsResolver: (params) => ({ postId: resolveMockRouteId(params.postId) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.OPINION,
    pattern: DETAIL_ROUTE_PATTERNS.OPINION,
    paramsResolver: (params) => ({ opinionId: resolveMockRouteId(params.opinionId) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.NEWS,
    pattern: DETAIL_ROUTE_PATTERNS.NEWS,
    paramsResolver: (params) => ({ newsId: resolveMockRouteId(params.newsId) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.FORUM,
    pattern: DETAIL_ROUTE_PATTERNS.FORUM,
    paramsResolver: (params) => ({ forumId: resolveMockRouteId(params.forumId) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.LIST,
    pattern: DETAIL_ROUTE_PATTERNS.LIST,
    paramsResolver: (params) => ({ listId: resolveMockRouteId(params.listId) }),
  },
  {
    type: DETAIL_ROUTE_TYPES.PROFILE,
    pattern: DETAIL_ROUTE_PATTERNS.PROFILE_TAB,
    paramsResolver: (params) => {
      const normalizedHandle = normalizeProfileHandle(params.handle);
      if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
        return null;
      }

      return {
        handle: normalizedHandle,
        tab: resolveMockRouteId(params.tab),
      };
    },
  },
  {
    type: DETAIL_ROUTE_TYPES.PROFILE,
    pattern: DETAIL_ROUTE_PATTERNS.PROFILE,
    paramsResolver: (params) => {
      const normalizedHandle = normalizeProfileHandle(params.handle);
      if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
        return null;
      }

      return {
        handle: normalizedHandle,
        tab: null,
      };
    },
  },
  {
    type: DETAIL_ROUTE_TYPES.PROFILE,
    pattern: DETAIL_ROUTE_PATTERNS.PROFILE_LEGACY,
    paramsResolver: (params) => {
      const normalizedHandle = normalizeProfileHandle(params.handle);
      if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
        return null;
      }

      return {
        handle: normalizedHandle,
        tab: resolveMockRouteId(params.tab),
      };
    },
  },
  {
    type: DETAIL_ROUTE_TYPES.TREND,
    pattern: DETAIL_ROUTE_PATTERNS.TREND,
    paramsResolver: (params) => ({ trendId: resolveMockRouteId(params.trendId) }),
  },
];

export function parseDetailRoute(pathname) {
  const [rawPathname, rawSearch = ""] = String(pathname ?? "").split("?");
  const normalizedPath = sanitizeSegment(rawPathname) ? `/${sanitizeSegment(rawPathname)}` : "/";
  const mediaId = resolveFeedMediaViewerParam(rawSearch);

  for (const matcher of DETAIL_MATCHERS) {
    const match = matchPath(matcher.pattern, normalizedPath);
    if (!match?.params) continue;

    const resolvedParams = matcher.paramsResolver(match.params);
    if (!resolvedParams) continue;

    const paramsWithMedia =
      (matcher.type === DETAIL_ROUTE_TYPES.POST ||
        matcher.type === DETAIL_ROUTE_TYPES.OPINION ||
        matcher.type === DETAIL_ROUTE_TYPES.NEWS) &&
      mediaId
        ? { ...resolvedParams, mediaId }
        : resolvedParams;

    return {
      type: matcher.type,
      pattern: matcher.pattern,
      params: paramsWithMedia,
      path: `${normalizedPath}${rawSearch ? `?${rawSearch}` : ""}`,
    };
  }

  return null;
}
