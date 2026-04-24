/**
 * @file Utilidad de enrutado y contratos de rutas: feedRouteHelpers.
 */
import { ROUTE_PATHS } from "./routePaths";
import { buildRouteTextToken } from "../../navigation/routeText";
import { normalizeForumScope, parseScopeSegment } from "./scopeContext";

function normalizeMediaType(value) {
  return String(value).toLowerCase() === "video" ? "video" : "photo";
}

function collapseToRouteSegment(value) {
  const normalizedValue = buildRouteTextToken(value, {
    lowercase: false,
    normalizeDiacritics: false,
    preserveSlash: false,
  });

  if (!normalizedValue) {
    return null;
  }

  return normalizedValue.replace(/^%40/g, "@");
}

function normalizeScopedSegment(value, options = {}) {
  if (!value) return null;
  const normalized = collapseToRouteSegment(value);
  if (!normalized) return null;
  return options.lowercase ? normalized.toLowerCase() : normalized;
}

function normalizeHandleSegment(value) {
  if (!value) return null;
  const raw = String(value ?? "").replace(/^@+/, "").trim();
  if (!raw) return null;
  const normalized = collapseToRouteSegment(raw);
  if (!normalized) return null;
  return `@${normalized}`;
}

function resolveScopeSegment(base = {}) {
  const normalizedHandle = normalizeHandleSegment(base?.handle);
  const normalizedForum = base?.forum ? normalizeForumScope(base.forum) : null;

  if (base?.scopeType === "forum") {
    return normalizedForum ?? normalizedHandle;
  }

  return normalizedHandle ?? normalizedForum;
}

function buildScopedEntityPath(base = {}, entityType, entityId) {
  const scope = resolveScopeSegment(base);
  if (!scope || !entityId) return null;

  if (entityType === "news") {
    return ROUTE_PATHS.scopedNewsDetail(scope, normalizeScopedSegment(entityId));
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.scopedOpinionDetail(scope, normalizeScopedSegment(entityId));
  }

  return null;
}

function buildScopedMediaPath(base = {}, entityType, entityId, mediaId, mediaType = "photo") {
  const scope = resolveScopeSegment(base);
  if (!scope || !entityId || !mediaId) return null;

  const normalizedMediaType = normalizeMediaType(mediaType);

  if (entityType === "news") {
    return ROUTE_PATHS.scopedNewsMedia(
      scope,
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.scopedOpinionMedia(
      scope,
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  return null;
}

export function buildNewsPath(newsId) {
  return ROUTE_PATHS.newsDetail(newsId);
}

export function buildOpinionPath(opinionId) {
  return ROUTE_PATHS.opinionDetail(opinionId);
}

export function buildFeedMediaViewerPath(basePath, mediaId, mediaType = "photo") {
  const path = basePath || ROUTE_PATHS.home;
  if (!mediaId) return path;

  const normalizedMediaType = normalizeMediaType(mediaType);
  const scopedMatch = String(path).match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)/);
  if (scopedMatch) {
    const [, scope, type, entityId] = scopedMatch;
    const parsedScope = parseScopeSegment(scope);
    const scopeContext = parsedScope?.scopeType === "handle"
      ? { handle: parsedScope.handle, scopeType: "handle" }
      : parsedScope?.scopeType === "forum"
        ? { forum: parsedScope.scopeSegment, scopeType: "forum" }
        : null;
    const scoped = buildScopedMediaPath(scopeContext, type, entityId, mediaId, normalizedMediaType);
    if (scoped) return scoped;
  }

  const detailMatch = String(path).match(/^\/(news|opinion)\/([^/?#]+)/);
  if (detailMatch) {
    const [, type, entityId] = detailMatch;
    if (type === "news") {
      return ROUTE_PATHS.newsMedia(
        normalizeScopedSegment(entityId),
        normalizedMediaType,
        normalizeScopedSegment(mediaId)
      );
    }
    return ROUTE_PATHS.opinionMedia(
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  return `${path.replace(/\/$/, "")}/${normalizedMediaType}/${normalizeScopedSegment(mediaId)}`;
}

export function parseDetailRoute(pathname = "") {
  const [path, query = ""] = String(pathname).split("?");
  const mediaId = new URLSearchParams(query).get("media");

  const scopedMediaMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (scopedMediaMatch) {
    const [, scope, type, id, mediaType, scopedMediaId] = scopedMediaMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId: scopedMediaId, mediaType, scope }
      : { newsId: id, mediaId: scopedMediaId, mediaType, scope };
    return { type, params };
  }

  const scopedDetailMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)$/);
  if (scopedDetailMatch) {
    const [, scope, type, id] = scopedDetailMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId, scope }
      : { newsId: id, mediaId, scope };
    return { type, params };
  }

  const mediaMatch = path.match(/^\/(opinion|news)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (mediaMatch) {
    const [, type, id, mediaType, pathMediaId] = mediaMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId: pathMediaId, mediaType }
      : { newsId: id, mediaId: pathMediaId, mediaType };
    return { type, params };
  }

  const match = path.match(/^\/(news|opinion)\/([^/?#]+)/);
  if (!match) return null;
  const type = match[1];
  const id = match[2];
  const params =
    type === "opinion"
      ? { opinionId: id, mediaId }
      : { newsId: id, mediaId };
  return { type, params };
}

export function buildScopedFeedEntityPath(type, id, routeContext = null) {
  if (!type || !id) return null;

  // Intentar construir ruta scoped primero (si hay contexto)
  const scoped = buildScopedEntityPath(routeContext, type, id);
  if (scoped) return scoped;

  // Fallback a ruta sin scope si no hay contexto
  if (type === "news") return buildNewsPath(id);
  if (type === "opinion") return buildOpinionPath(id);
  return null;
}

export function buildFeedEntityPath(type, id, routeContext = null) {
  return buildScopedFeedEntityPath(type, id, routeContext);
}
