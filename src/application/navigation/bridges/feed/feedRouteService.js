/**
 * Post detail route service.
 *
 * This module owns the URL contract for news/opinion detail and media routes.
 * Post adapters call into it instead of composing paths locally, which keeps
 * user-owned and forum-owned post URLs consistent.
 */
import { appendReturnToQuery, resolveSafeReturnPath } from "@/application/routing/query";
import { buildRouteTextToken } from "@/application/routing/textTokens";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { normalizeForumScope } from "@/application/navigation/scopes";
import { hasUserHandle } from "@/features/user/repositories/selectors";
import { getFeedRouteParts, normalizeFeedType, normalizeRouteScope } from "@/features/posts/model/feedRouteParams";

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

function normalizeCanonicalOwnerSlugFromScope(base = {}) {
  if (base?.scopeType === "forum") {
    return {
      scope: "f",
      ownerSlug: base?.forum ? normalizeForumScope(base.forum) : null,
    };
  }

  const normalizedHandle = normalizeHandleSegment(base?.handle);
  if (normalizedHandle) {
    return {
      scope: "u",
      ownerSlug: normalizedHandle.replace(/^@+/, "").toLowerCase(),
    };
  }

  const normalizedForum = base?.forum ? normalizeForumScope(base.forum) : null;
  if (normalizedForum) {
    return {
      scope: "f",
      ownerSlug: normalizedForum,
    };
  }

  return null;
}

function buildCanonicalScopedEntityPath(base = {}, entityType, entityId) {
  const scopeParts = normalizeCanonicalOwnerSlugFromScope(base);
  const feedType = normalizeFeedType(entityType);
  const publicId = normalizeScopedSegment(entityId);

  if (!scopeParts?.scope || !scopeParts?.ownerSlug || !feedType || !publicId) {
    return null;
  }

  return ROUTE_PATHS.feedDetail(scopeParts.scope, scopeParts.ownerSlug, feedType, publicId);
}

function buildCanonicalScopedMediaPath(base = {}, entityType, entityId, mediaId, mediaType = "photo") {
  const scopeParts = normalizeCanonicalOwnerSlugFromScope(base);
  const feedType = normalizeFeedType(entityType);
  const publicId = normalizeScopedSegment(entityId);
  const safeMediaId = normalizeScopedSegment(mediaId);

  if (!scopeParts?.scope || !scopeParts?.ownerSlug || !feedType || !publicId || !safeMediaId) {
    return null;
  }

  return ROUTE_PATHS.feedMedia(
    scopeParts.scope,
    scopeParts.ownerSlug,
    feedType,
    publicId,
    normalizeMediaType(mediaType),
    safeMediaId
  );
}

/**
 * Converts a raw value into a route-safe segment.
 *
 * The shared text-token helper owns escaping and slash removal. This wrapper
 * keeps post-route specific semantics, especially the optional `@` handle prefix.
 *
 * @param {*} value - Raw segment value.
 * @returns {string|null} Route-safe segment or null when empty.
 */
function collapseToRouteSegment(value) {
  // Post routes reuse the shared token contract and only add scope-specific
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
 * Resolves forum scope data from the supported post entity shapes.
 *
 * @param {Object} [entity={}] - Post entity that may include forum metadata.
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
 * @param {Object} [entity={}] - Post entity with author identity fields.
 * @returns {string|null} Existing profile handle or null.
 */
function resolveEntityHandle(entity = {}) {
  const handle = entity?.handle ?? entity?.createdBy?.handle ?? null;
  return hasUserHandle(handle) ? handle : null;
}

/**
 * Resolves the raw author handle without validating it against profiles.
 *
 * Forum-only entities keep this handle as metadata even when routing must use
 * forum scope instead of author scope.
 *
 * @param {Object} [entity={}] - Post entity with author identity fields.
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
 * Derives the route scope for a post entity.
 *
 * Explicit route context wins. Forum-only news always uses forum scope before
 * author handle scope, preserving the forum URL contract for forum-exclusive
 * publications.
 *
 * @param {Object} config - Scope derivation config.
 * @param {string} config.entityType - Post entity type.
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
 * Builds a scoped detail path for supported post entity types.
 *
 * @param {Object} [base={}] - Scope object.
 * @param {string} entityType - Post entity type.
 * @param {string|number} entityId - Post entity id.
 * @returns {string|null} Scoped detail path or null.
 */
/**
 * Builds the canonical detail route for a post entity.
 *
 * New navigation only emits unified `/u|f/{ownerSlug}/{news|opinion}/{publicId}`
 * paths. Older post detail URL shapes are not generated or parsed here.
 *
 * @param {Object} config - Detail path config.
 * @param {string} config.entityType - Post entity type.
 * @param {string|number} config.entityId - Post entity id.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @param {Object|null} [config.entity=null] - Entity used to infer scope.
 * @returns {string|null} Detail route path or null.
 */
export function buildDetailPath({ entityType, entityId, routeContext = null, entity = null } = {}) {
  if (!entityType || !entityId) return null;

  // An explicit routeContext (deep link, forum override, etc.) 
  // always takes precedence, as documented by deriveScope.
  if (routeContext) {
    const explicitScoped = buildCanonicalScopedEntityPath(
      deriveScope({ entityType, entity, routeContext }),
      entityType,
      entityId
    );
    if (explicitScoped) return explicitScoped;
  }

  const unified = buildUnifiedEntityPath(entity);
  if (unified) return unified;

  const scope = deriveScope({ entityType, entity, routeContext });
  return buildCanonicalScopedEntityPath(scope, entityType, entityId);
}

/**
 * Builds a scoped media route for supported post entity types.
 *
 * @param {Object} [base={}] - Scope object.
 * @param {string} entityType - Post entity type.
 * @param {string|number} entityId - Post entity id.
 * @param {string|number} mediaId - Media id to open.
 * @param {string} [mediaType="photo"] - Media route type.
 * @returns {string|null} Scoped media path or null.
 */
/**
 * Builds the canonical media route for a post entity.
 *
 * When `basePath` is provided, the media path is appended from that detail route
 * so existing scope is preserved exactly.
 *
 * @param {Object} config - Media path config.
 * @param {string} config.entityType - Post entity type.
 * @param {string|number} config.entityId - Post entity id.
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
  return buildCanonicalScopedMediaPath(scope, entityType, entityId, mediaId, mediaType);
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

  return null;
}

/**
 * Parses a detail or media detail pathname into route parameters.
 *
 * Supports only the unified `/u|f/{ownerSlug}/{news|opinion}/{publicId}` detail
 * and media routes.
 *
 * @param {string} [pathname=""] - Pathname with optional query string.
 * @returns {Object|null} Parsed route type and params, or null when not a post detail path.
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

  return null;
}

/**
 * Parses a post media route.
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
 * Resolves a safe return route for post navigation.
 *
 * @param {string} candidatePath - Return path candidate.
 * @param {string} [fallbackPath="/home"] - Fallback route.
 * @returns {string} Safe return route.
 */
export function resolveReturnTo(candidatePath, fallbackPath = "/home") {
  return resolveSafeReturnPath(candidatePath, fallbackPath);
}

/**
 * Service object for post detail, media, scope, and return-route operations.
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
