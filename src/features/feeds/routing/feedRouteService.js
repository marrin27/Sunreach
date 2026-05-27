/**
 * Feed detail route service.
 *
 * This module owns the URL contract for news/opinion detail and media routes.
 * Feed adapters call into it instead of composing paths locally, which keeps
 * profile-scoped, forum-scoped, and legacy unscoped routes compatible.
 */
import { appendReturnToQuery, resolveSafeReturnPath } from "@/application/navigation/query";
import { buildRouteTextToken } from "@/application/navigation/textTokens";
import { ROUTE_PATHS } from "@/application/navigation/paths";
import { normalizeForumScope, parseScopeSegment } from "@/application/navigation/scopes";
import { hasProfileHandle } from "@/repositories/profile/selectors";
import { getFeedRouteParts, normalizeFeedType, normalizeRouteScope } from "@/features/feeds/repositories/feedDocumentRepository";

/**
 * Normalizes media route type values to the supported route tokens.
 *
 * @param {*} value - Media type candidate.
 * @returns {string} `video` when explicitly requested, otherwise `photo`.
 */
function normalizeMediaType(value) {
  return String(value).toLowerCase() === "video" ? "video" : "photo";
}

function buildUnifiedEntityPath(entity = null) {
  const routeParts = getFeedRouteParts(entity ?? {});
  if (!routeParts) return null;

  return ROUTE_PATHS.feedDetail(
    routeParts.scope,
    routeParts.ownerSlug,
    routeParts.feedType,
    normalizeScopedSegment(routeParts.publicId)
  );
}

function buildUnifiedMediaPath(entity = null, mediaId, mediaType = "photo") {
  const routeParts = getFeedRouteParts(entity ?? {});
  if (!routeParts || !mediaId) return null;

  return ROUTE_PATHS.feedMedia(
    routeParts.scope,
    routeParts.ownerSlug,
    routeParts.feedType,
    normalizeScopedSegment(routeParts.publicId),
    normalizeMediaType(mediaType),
    normalizeScopedSegment(mediaId)
  );
}

/**
 * Converts a raw value into a route-safe segment.
 *
 * The shared text-token helper owns escaping and slash removal. This wrapper
 * keeps feed-route specific semantics, especially the optional `@` handle prefix.
 *
 * @param {*} value - Raw segment value.
 * @returns {string|null} Route-safe segment or null when empty.
 */
function collapseToRouteSegment(value) {
  // Feed routes reuse the shared token contract and only add scope-specific
  // handling around it; changing these options changes generated URLs.
  const normalizedValue = buildRouteTextToken(value, {
    lowercase: false,
    normalizeDiacritics: false,
    preserveSlash: false,
  });

  if (!normalizedValue) {
    return null;
  }

  // Handles are the only scope segment allowed to keep an `@` prefix.
  return normalizedValue.replace(/^%40/g, "@");
}

/**
 * Normalizes entity ids and other scoped route segments.
 *
 * @param {*} value - Segment candidate.
 * @param {Object} [options={}] - Normalization options.
 * @param {boolean} [options.lowercase] - Whether to lowercase the result.
 * @returns {string|null} Normalized segment or null.
 */
function normalizeScopedSegment(value, options = {}) {
  if (!value) return null;
  const normalized = collapseToRouteSegment(value);
  if (!normalized) return null;
  return options.lowercase ? normalized.toLowerCase() : normalized;
}

/**
 * Normalizes a profile handle into a scoped route segment.
 *
 * @param {*} value - Handle candidate with or without `@`.
 * @returns {string|null} Normalized handle segment including `@`.
 */
function normalizeHandleSegment(value) {
  if (!value) return null;
  const raw = String(value ?? "").replace(/^@+/, "").trim();
  if (!raw) return null;
  const normalized = collapseToRouteSegment(raw);
  if (!normalized) return null;
  return `@${normalized}`;
}

/**
 * Resolves forum scope data from the supported feed entity shapes.
 *
 * @param {Object} [entity={}] - Feed entity that may include forum metadata.
 * @returns {string|null} Forum id, route id, or title candidate.
 */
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

/**
 * Resolves a canonical profile handle from an entity when it exists.
 *
 * @param {Object} [entity={}] - Feed entity with author identity fields.
 * @returns {string|null} Existing profile handle or null.
 */
function resolveEntityHandle(entity = {}) {
  const handle = entity?.handle ?? entity?.createdBy?.handle ?? null;
  return hasProfileHandle(handle) ? handle : null;
}

/**
 * Resolves the raw author handle without validating it against profiles.
 *
 * Forum-only entities keep this handle as metadata even when routing must use
 * forum scope instead of author scope.
 *
 * @param {Object} [entity={}] - Feed entity with author identity fields.
 * @returns {string|null} Raw handle candidate.
 */
function resolveRawEntityHandle(entity = {}) {
  return entity?.handle ?? entity?.createdBy?.handle ?? null;
}

/**
 * Normalizes an explicit route context into the scope contract.
 *
 * @param {Object|null} [routeContext=null] - Explicit route context.
 * @returns {Object|null} Scope object or null.
 */
function normalizeExplicitScope(routeContext = null) {
  if (!routeContext) return null;

  return {
    handle: routeContext.handle ?? null,
    forum: routeContext.forum ?? null,
    scopeType: routeContext.scopeType ?? null,
  };
}

/**
 * Derives the route scope for a feed entity.
 *
 * Explicit route context wins. Forum-only news always uses forum scope before
 * author handle scope, preserving the forum URL contract for forum-exclusive
 * publications.
 *
 * @param {Object} config - Scope derivation config.
 * @param {string} config.entityType - Feed entity type.
 * @param {Object|null} [config.entity=null] - Entity used to infer scope.
 * @param {Object|null} [config.routeContext=null] - Explicit scope override.
 * @returns {Object|null} Scope with handle/forum and `scopeType`, or null.
 */
export function deriveScope({ entityType, entity = null, routeContext = null } = {}) {
  // Caller-provided context represents the current route/deep link, so it wins
  // over inferred entity data that may have been projected for another surface.
  const explicitScope = normalizeExplicitScope(routeContext);
  if (explicitScope) return explicitScope;

  if (entityType !== "news" && entityType !== "opinion") {
    return null;
  }

  const forum = resolveEntityForum(entity ?? {});
  const handle = resolveEntityHandle(entity ?? {});

  // Forum-only publications must keep forum URLs even when they expose author
  // metadata; otherwise back/close flows would jump to a profile-scoped detail.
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

/**
 * Builds the URL scope segment from a derived scope object.
 *
 * @param {Object} [base={}] - Scope object containing handle/forum/scopeType.
 * @returns {string|null} Route segment for scoped detail and media paths.
 */
function resolveScopeSegment(base = {}) {
  const normalizedHandle = normalizeHandleSegment(base?.handle);
  const normalizedForum = base?.forum ? normalizeForumScope(base.forum) : null;

  // `scopeType` controls precedence, not availability. A forum-scoped entity may
  // still carry author metadata, but the route segment must remain forum-first.
  if (base?.scopeType === "forum") {
    return normalizedForum ?? normalizedHandle;
  }

  return normalizedHandle ?? normalizedForum;
}

/**
 * Builds a scoped detail path for supported feed entity types.
 *
 * @param {Object} [base={}] - Scope object.
 * @param {string} entityType - Feed entity type.
 * @param {string|number} entityId - Feed entity id.
 * @returns {string|null} Scoped detail path or null.
 */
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

/**
 * Builds the canonical detail route for a feed entity.
 *
 * Scoped routes are preferred when a handle or forum scope can be derived. The
 * unscoped `/news/:id` and `/opinion/:id` routes remain as fallback contracts.
 *
 * @param {Object} config - Detail path config.
 * @param {string} config.entityType - Feed entity type.
 * @param {string|number} config.entityId - Feed entity id.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @param {Object|null} [config.entity=null] - Entity used to infer scope.
 * @returns {string|null} Detail route path or null.
 */
export function buildDetailPath({ entityType, entityId, routeContext = null, entity = null } = {}) {
  if (!entityType || !entityId) return null;

  const unified = buildUnifiedEntityPath(entity);
  if (unified) return unified;

  const scope = deriveScope({ entityType, entity, routeContext });
  const scoped = buildScopedEntityPath(scope, entityType, entityId);
  if (scoped) return scoped;

  // Unscoped routes are kept as a compatibility fallback for surfaces that only
  // know the entity id, such as older saved route state or direct mock fixtures.
  if (entityType === "news") {
    return ROUTE_PATHS.newsDetail(normalizeScopedSegment(entityId));
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.opinionDetail(normalizeScopedSegment(entityId));
  }

  return null;
}

/**
 * Builds a scoped media route for supported feed entity types.
 *
 * @param {Object} [base={}] - Scope object.
 * @param {string} entityType - Feed entity type.
 * @param {string|number} entityId - Feed entity id.
 * @param {string|number} mediaId - Media id to open.
 * @param {string} [mediaType="photo"] - Media route type.
 * @returns {string|null} Scoped media path or null.
 */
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

/**
 * Builds the canonical media route for a feed entity.
 *
 * When `basePath` is provided, the media path is appended from that detail route
 * so existing scope is preserved exactly.
 *
 * @param {Object} config - Media path config.
 * @param {string} config.entityType - Feed entity type.
 * @param {string|number} config.entityId - Feed entity id.
 * @param {string|number} config.mediaId - Media id to open.
 * @param {string} [config.mediaType="photo"] - Media route type.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @param {Object|null} [config.entity=null] - Entity used to infer scope.
 * @param {string|null} [config.basePath=null] - Existing detail path to extend.
 * @returns {string|null} Media route path or null.
 */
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

  const unified = buildUnifiedMediaPath(entity, mediaId, mediaType);
  if (unified) return unified;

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

/**
 * Builds a media route from an existing detail path.
 *
 * @param {string} basePath - Existing detail route.
 * @param {string|number} mediaId - Media id to open.
 * @param {string} [mediaType="photo"] - Media route type.
 * @returns {string} Media route path.
 */
export function buildMediaPathFromDetailPath(basePath, mediaId, mediaType = "photo") {
  const path = basePath || ROUTE_PATHS.home;
  if (!mediaId) return path;

  const normalizedMediaType = normalizeMediaType(mediaType);

  const unifiedMatch = String(path).match(/^\/(u|f)\/([^/]+)\/(news|opinion)\/([^/?#]+)/);
  if (unifiedMatch) {
    const [, scope, ownerSlug, feedType, publicId] = unifiedMatch;
    return ROUTE_PATHS.feedMedia(
      scope,
      ownerSlug,
      feedType,
      publicId,
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  // Re-parse existing detail paths instead of appending blindly so scoped URLs
  // keep their canonical forum/profile normalization.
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

/**
 * Parses a detail or media detail pathname into route parameters.
 *
 * Supports scoped and unscoped news/opinion routes, including legacy query media
 * ids and path-based `photo`/`video` media ids.
 *
 * @param {string} [pathname=""] - Pathname with optional query string.
 * @returns {Object|null} Parsed route type and params, or null when not a feed detail path.
 */
export function parseDetailPath(pathname = "") {
  const [path, query = ""] = String(pathname).split("?");
  const mediaId = new URLSearchParams(query).get("media");

  const unifiedMediaMatch = path.match(/^\/(u|f)\/([^/]+)\/(news|opinion)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (unifiedMediaMatch) {
    const [, scope, ownerSlug, type, publicId, mediaType, scopedMediaId] = unifiedMediaMatch;
    if (!normalizeRouteScope(scope) || !normalizeFeedType(type)) return null;
    const params =
      type === "opinion"
        ? { opinionId: publicId, publicId, ownerSlug, mediaId: scopedMediaId, mediaType, scope }
        : { newsId: publicId, publicId, ownerSlug, mediaId: scopedMediaId, mediaType, scope };
    return { type, params };
  }

  const unifiedDetailMatch = path.match(/^\/(u|f)\/([^/]+)\/(news|opinion)\/([^/?#]+)$/);
  if (unifiedDetailMatch) {
    const [, scope, ownerSlug, type, publicId] = unifiedDetailMatch;
    if (!normalizeRouteScope(scope) || !normalizeFeedType(type)) return null;
    const params =
      type === "opinion"
        ? { opinionId: publicId, publicId, ownerSlug, mediaId, scope }
        : { newsId: publicId, publicId, ownerSlug, mediaId, scope };
    return { type, params };
  }

  // Match media routes before detail routes; the detail pattern is a prefix of
  // media paths and would otherwise hide path-based photo/video ids.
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

  // Query `?media=` is the legacy media contract. It is parsed only after
  // path-based media routes so canonical `/photo/:mediaId` paths win.
  const type = match[1];
  const id = match[2];
  const params =
    type === "opinion"
      ? { opinionId: id, mediaId }
      : { newsId: id, mediaId };
  return { type, params };
}

/**
 * Parses a feed media route.
 *
 * @param {string} [pathname=""] - Pathname with optional query string.
 * @returns {Object|null} Parsed route when media id exists, otherwise null.
 */
export function parseMediaPath(pathname = "") {
  const parsed = parseDetailPath(pathname);
  if (!parsed?.params?.mediaId) return null;
  return parsed;
}

/**
 * Appends a safe return path query parameter to a target route.
 *
 * @param {string} targetPath - Route being opened.
 * @param {string} returnTo - Return path candidate.
 * @returns {string} Route with return query state.
 */
export function appendReturnTo(targetPath, returnTo) {
  return appendReturnToQuery(targetPath, returnTo);
}

/**
 * Resolves a safe return route for feed navigation.
 *
 * @param {string} candidatePath - Return path candidate.
 * @param {string} [fallbackPath="/home"] - Fallback route.
 * @returns {string} Safe return route.
 */
export function resolveReturnTo(candidatePath, fallbackPath = "/home") {
  return resolveSafeReturnPath(candidatePath, fallbackPath);
}

/**
 * Service object for feed detail, media, scope, and return-route operations.
 */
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
