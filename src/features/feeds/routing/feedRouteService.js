import { appendReturnToQuery, resolveSafeReturnPath } from "@/application/routing/nextNavigationContract";
import { buildRouteTextToken } from "@/application/routing/routeText";
import { ROUTE_PATHS } from "@/application/routing/routePaths";
import { normalizeForumScope, parseScopeSegment } from "@/application/routing/scopeContext";
import { hasProfileHandle } from "@/repositories/profile/selectors";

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

function resolveEntityForum(entity = {}) {
  return (
    entity?.forum?.routeId ??
    entity?.forumId ??
    entity?.forum?.id ??
    entity?.forumName ??
    entity?.forumTitle ??
    entity?.forum?.title ??
    null
  );
}

function resolveEntityHandle(entity = {}) {
  const handle = entity?.handle ?? entity?.createdBy?.handle ?? null;
  return hasProfileHandle(handle) ? handle : null;
}

function resolveRawEntityHandle(entity = {}) {
  return entity?.handle ?? entity?.createdBy?.handle ?? null;
}

function normalizeExplicitScope(routeContext = null) {
  if (!routeContext) return null;

  return {
    handle: routeContext.handle ?? null,
    forum: routeContext.forum ?? null,
    scopeType: routeContext.scopeType ?? null,
  };
}

export function deriveScope({ entityType, entity = null, routeContext = null } = {}) {
  const explicitScope = normalizeExplicitScope(routeContext);
  if (explicitScope) return explicitScope;

  if (entityType !== "news" && entityType !== "opinion") {
    return null;
  }

  const forum = resolveEntityForum(entity ?? {});
  const handle = resolveEntityHandle(entity ?? {});

  if (entity?.forumOnly === true && forum) {
    return {
      forum,
      handle: resolveRawEntityHandle(entity ?? {}),
      scopeType: "forum",
    };
  }

  if (handle) {
    return {
      handle,
      forum,
      scopeType: "handle",
    };
  }

  if (forum) {
    return {
      forum,
      handle,
      scopeType: "forum",
    };
  }

  return null;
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

export function buildDetailPath({ entityType, entityId, routeContext = null, entity = null } = {}) {
  if (!entityType || !entityId) return null;

  const scope = deriveScope({ entityType, entity, routeContext });
  const scoped = buildScopedEntityPath(scope, entityType, entityId);
  if (scoped) return scoped;

  if (entityType === "news") {
    return ROUTE_PATHS.newsDetail(normalizeScopedSegment(entityId));
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.opinionDetail(normalizeScopedSegment(entityId));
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

export function buildMediaPath({
  entityType,
  entityId,
  mediaId,
  mediaType = "photo",
  routeContext = null,
  entity = null,
  basePath = null,
} = {}) {
  if (basePath) {
    return buildMediaPathFromDetailPath(basePath, mediaId, mediaType);
  }

  if (!entityType || !entityId || !mediaId) return null;

  const scope = deriveScope({ entityType, entity, routeContext });
  const scoped = buildScopedMediaPath(scope, entityType, entityId, mediaId, mediaType);
  if (scoped) return scoped;

  const normalizedMediaType = normalizeMediaType(mediaType);
  if (entityType === "news") {
    return ROUTE_PATHS.newsMedia(
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.opinionMedia(
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  return null;
}

export function buildMediaPathFromDetailPath(basePath, mediaId, mediaType = "photo") {
  const path = basePath || ROUTE_PATHS.home;
  if (!mediaId) return path;

  const normalizedMediaType = normalizeMediaType(mediaType);
  const scopedMatch = String(path).match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)/);
  if (scopedMatch) {
    const [, scope, type, entityId] = scopedMatch;
    const parsedScope = parseScopeSegment(scope);
    const scopeContext =
      parsedScope?.scopeType === "handle"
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
    return buildMediaPath({
      entityType: type,
      entityId,
      mediaId,
      mediaType: normalizedMediaType,
    });
  }

  return `${path.replace(/\/$/, "")}/${normalizedMediaType}/${normalizeScopedSegment(mediaId)}`;
}

export function parseDetailPath(pathname = "") {
  const [path, query = ""] = String(pathname).split("?");
  const mediaId = new URLSearchParams(query).get("media");

  const scopedMediaMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (scopedMediaMatch) {
    const [, scope, type, id, mediaType, scopedMediaId] = scopedMediaMatch;
    const params =
      type === "opinion"
        ? { opinionId: id, mediaId: scopedMediaId, mediaType, scope }
        : { newsId: id, mediaId: scopedMediaId, mediaType, scope };
    return { type, params };
  }

  const scopedDetailMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)$/);
  if (scopedDetailMatch) {
    const [, scope, type, id] = scopedDetailMatch;
    const params =
      type === "opinion"
        ? { opinionId: id, mediaId, scope }
        : { newsId: id, mediaId, scope };
    return { type, params };
  }

  const mediaMatch = path.match(/^\/(opinion|news)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (mediaMatch) {
    const [, type, id, mediaType, pathMediaId] = mediaMatch;
    const params =
      type === "opinion"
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

export function parseMediaPath(pathname = "") {
  const parsed = parseDetailPath(pathname);
  if (!parsed?.params?.mediaId) return null;
  return parsed;
}

export function appendReturnTo(targetPath, returnTo) {
  return appendReturnToQuery(targetPath, returnTo);
}

export function resolveReturnTo(candidatePath, fallbackPath = "/home") {
  return resolveSafeReturnPath(candidatePath, fallbackPath);
}

export const FeedRouteService = {
  appendReturnTo,
  buildDetailPath,
  buildMediaPath,
  buildMediaPathFromDetailPath,
  deriveScope,
  parseDetailPath,
  parseMediaPath,
  resolveReturnTo,
};

export default FeedRouteService;
