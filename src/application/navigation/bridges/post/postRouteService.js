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
import { sanitizeRouteSegment } from "@/application/navigation/originViewPaths";
import {
  normalizePostType,
  normalizeRouteScope,
} from "@/features/posts/model/postRouteParams";
import { dbg } from "@/utils/debugPost404";

/**
 * Normalizes media route type values to the supported route tokens.
 *
 * @param {*} value - Media type candidate.
 * @returns {string} `video` when explicitly requested, otherwise `photo`.
 */
function normalizeMediaType(value) {
  return String(value).toLowerCase() === "video" ? "video" : "photo";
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
 * Derives the route scope for a post entity.
 *
 * Data-free: scope resolution uses only explicitly passed data
 * (routeContext or entity.container). No repository or cache lookups.
 *
 * Explicit routeContext wins. If entity has container info, use it directly.
 * No fallback guessing - callers must provide complete context.
 *
 * @param {Object} config - Scope derivation config.
 * @param {string} config.entityType - Post entity type.
 * @param {Object|null} [config.entity=null] - Entity with container info.
 * @param {Object|null} [config.routeContext=null] - Explicit scope override.
 * @returns {Object|null} Scope with handle/forum and `scopeType`, or null.
 */
export function deriveScope({ entityType, entity = null, routeContext = null } = {}) {
  if (routeContext) {
    if (routeContext.scopeType === "forum") {
      const forum = routeContext.forum ?? null;
      if (!forum) return null;
      return {
        forum: sanitizeRouteSegment(forum),
        handle: routeContext.handle ?? null,
        scopeType: "forum",
        ownerSlug: sanitizeRouteSegment(forum),
      };
    }
    if (routeContext.scopeType === "handle") {
      const handle = normalizeHandleSegment(routeContext.handle);
      if (!handle) return null;
      return {
        handle,
        forum: routeContext.forum ?? null,
        scopeType: "handle",
        ownerSlug: handle.replace(/^@/, ""),
      };
    }
    return null;
  }

  if (entityType !== "news" && entityType !== "opinion") {
    return null;
  }

  if (entity?.container) {
    if (entity.container.type === "forum") {
      const forumRoute =
        entity.forum?.routeId ||
        entity.forum?.routeSlug ||
        entity.forum?.slug ||
        entity.forumRouteId ||
        entity.forumRouteSlug ||
        entity.container.routeId ||
        null;
      const forumTitle = entity.forum?.title || entity.forumTitle || entity.forumName || null;
      const forumId = entity.forumId ?? entity.forum?.id ?? entity.container.id ?? null;
      const forumSlug = forumRoute
        ? String(forumRoute).trim().toLowerCase()
        : forumTitle
          ? buildRouteTextToken(String(forumTitle), {
              lowercase: true,
              normalizeDiacritics: true,
              stripInvalidChars: true,
            }).replace(/\+/g, "-")
        : forumId
          ? buildRouteTextToken(String(forumId), {
              lowercase: true,
              normalizeDiacritics: true,
              stripInvalidChars: true,
            }).replace(/\+/g, "-")
          : null;
      if (!forumSlug) return null;
      return {
        forum: forumSlug,
        handle: entity.handle ?? entity.createdBy?.handle ?? null,
        scopeType: "forum",
        ownerSlug: forumSlug,
      };
    }
    if (entity.container.type === "user") {
      const ownerSlug = entity.container.routeId;
      const handle = normalizeHandleSegment(ownerSlug ?? entity.handle ?? entity.createdBy?.handle);
      if (!handle) return null;
      return {
        handle,
        forum: null,
        scopeType: "handle",
        ownerSlug: handle.replace(/^@/, ""),
      };
    }
  }

  return null;
}

/**
 * Builds the canonical detail route for a post entity.
 *
 * Requires either:
 * - routeContext (explicit scope from caller), OR
 * - entity with container info (for O(1) scope derivation)
 *
 * @param {Object} config - Detail path config.
 * @param {string} config.entityType - Post entity type.
 * @param {string|number} config.entityId - Post entity id.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @param {Object|null} [config.entity=null] - Entity with container info.
 * @param {string|null} [config.commentId=null] - Optional comment id for deep-linking.
 * @returns {string|null} Detail route path or null.
 */
export function buildDetailPath({ entityType, entityId, routeContext = null, entity = null, commentId = null } = {}) {
  if (!entityType || !entityId) {
    dbg("buildDetailPath", {
      entityType: entityType ?? null,
      entityId: entityId ?? null,
      containerType: entity?.container?.type ?? null,
      entityHandle: entity?.handle ?? null,
      scope: null,
      path: null,
      reason: "missing-type-or-id",
    });
    return null;
  }

  const scope = deriveScope({ entityType, entity, routeContext });
  if (!scope?.scopeType || !scope?.ownerSlug) {
    dbg("buildDetailPath", {
      entityType,
      entityId,
      containerType: entity?.container?.type ?? null,
      entityHandle: entity?.handle ?? null,
      scope,
      path: null,
      reason: "scope-unavailable",
    });
    return null;
  }

  const postType = normalizePostType(entityType);
  const publicId = normalizeScopedSegment(entityId);

  if (!postType || !publicId) {
    dbg("buildDetailPath", {
      entityType,
      entityId,
      containerType: entity?.container?.type ?? null,
      entityHandle: entity?.handle ?? null,
      scope,
      path: null,
      reason: "invalid-post-route-segment",
    });
    return null;
  }

  const path = ROUTE_PATHS.postDetail(scope.scopeType === "forum" ? "f" : "u", scope.ownerSlug, postType, publicId);
  dbg("buildDetailPath", {
    entityType,
    entityId,
    containerType: entity?.container?.type ?? null,
    entityHandle: entity?.handle ?? null,
    scope,
    path,
  });
  return commentId ? `${path}?comment=${commentId}` : path;
}

/**
 * Builds the canonical media route for a post entity.
 *
 * Requires either:
 * - basePath (existing detail path to extend), OR
 * - entity with container info + routeContext
 *
 * @param {Object} config - Media path config.
 * @param {string} config.entityType - Post entity type.
 * @param {string|number} config.entityId - Post entity id.
 * @param {string|number} config.mediaId - Media id to open.
 * @param {string} [config.mediaType="photo"] - Media route type.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @param {Object|null} [config.entity=null] - Entity with container info.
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

  const scope = deriveScope({ entityType, entity, routeContext });
  if (!scope?.scopeType || !scope?.ownerSlug) {
    return null;
  }

  const postType = normalizePostType(entityType);
  const publicId = normalizeScopedSegment(entityId);
  const safeMediaId = normalizeScopedSegment(mediaId);
  const normalizedMediaType = normalizeMediaType(mediaType);

  if (!postType || !publicId || !safeMediaId) {
    return null;
  }

  return ROUTE_PATHS.postMedia(
    scope.scopeType === "forum" ? "f" : "u",
    scope.ownerSlug,
    postType,
    publicId,
    normalizedMediaType,
    safeMediaId
  );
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
    const [, scope, ownerSlug, postType, publicId] = unifiedMatch;
    if (!normalizeRouteScope(scope) || !normalizePostType(postType)) return null;
    return ROUTE_PATHS.postMedia(
      scope,
      ownerSlug,
      postType,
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
  const commentId = new URLSearchParams(query).get("comment");

  const unifiedMediaMatch = path.match(/^\/(u|f)\/([^/]+)\/(news|opinion)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (unifiedMediaMatch) {
    const [, scope, ownerSlug, type, publicId, mediaType, scopedMediaId] = unifiedMediaMatch;
    if (!normalizeRouteScope(scope) || !normalizePostType(type)) return null;
    const params =
      type === "opinion"
        ? { opinionId: publicId, publicId, ownerSlug, mediaId: scopedMediaId, mediaType, scope, commentId }
        : { newsId: publicId, publicId, ownerSlug, mediaId: scopedMediaId, mediaType, scope, commentId };
    return { type, params };
  }

  const unifiedDetailMatch = path.match(/^\/(u|f)\/([^/]+)\/(news|opinion)\/([^/?#]+)$/);
  if (unifiedDetailMatch) {
    const [, scope, ownerSlug, type, publicId] = unifiedDetailMatch;
    if (!normalizeRouteScope(scope) || !normalizePostType(type)) return null;
    const params =
      type === "opinion"
        ? { opinionId: publicId, publicId, ownerSlug, mediaId, scope, commentId }
        : { newsId: publicId, publicId, ownerSlug, mediaId, scope, commentId };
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
export const PostRouteService = {
  appendReturnTo,
  buildDetailPath,
  buildMediaPath,
  buildMediaPathFromDetailPath,
  deriveScope,
  parseDetailPath,
  parseMediaPath,
  resolveReturnTo,
};

export default PostRouteService;