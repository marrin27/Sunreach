const POST_TYPES = new Set(["news", "opinion"]);
const ROUTE_SCOPES = new Set(["u", "f"]);

/**
 * Exported frontend helper for normalizePostType.
 * @returns {*} Module-specific result.
 */
export function normalizePostType(value) {
  const postType = String(value ?? "").trim().toLowerCase();
  return POST_TYPES.has(postType) ? postType : null;
}

/**
 * Exported frontend helper for normalizeRouteScope.
 * @returns {*} Module-specific result.
 */
export function normalizeRouteScope(value) {
  const scope = String(value ?? "").trim().toLowerCase();
  return ROUTE_SCOPES.has(scope) ? scope : null;
}

/**
 * Exported frontend helper for getPostOwnerSlug.
 * @returns {*} Module-specific result.
 */
export function getPostOwnerSlug(post = {}) {
  if (post.container?.type === "user") {
    return normalizeUserOwnerSlug(
      post.createdBy?.handleNormalized ??
        post.createdBy?.handle ??
        post.author?.handleNormalized ??
        post.author?.handle ??
        post.handle
    );
  }

  if (post.container?.type === "forum") {
    return String(post.forum?.routeSlug ?? post.forum?.routeId ?? "").trim() || null;
  }

  return null;
}

/**
 * Exported frontend helper for getPostRouteScope.
 * @returns {*} Module-specific result.
 */
export function getPostRouteScope(post = {}) {
  if (post.container?.type === "user") return "u";
  if (post.container?.type === "forum") return "f";
  return null;
}

function normalizeUserOwnerSlug(value) {
  const slug = String(value ?? "").trim().replace(/^@+/, "").toLowerCase();
  return slug || null;
}

function resolveBackendEnvelopeRouteParts(post = {}) {
  const publicId = String(post.publicId ?? "").trim();
  const postType = normalizePostType(post.type ?? post.entityType);
  if (!publicId || !postType) {
    return null;
  }

  const forumSlug = String(post.forum?.routeSlug ?? post.forum?.routeId ?? "").trim();
  if (forumSlug) {
    return {
      scope: "f",
      ownerSlug: forumSlug,
      postType,
      publicId,
    };
  }

  const ownerSlug = normalizeUserOwnerSlug(
    post.createdBy?.handleNormalized ??
      post.createdBy?.handle ??
      post.author?.handleNormalized ??
      post.author?.handle ??
      post.handle
  );

  if (!ownerSlug) {
    return null;
  }

  return {
    scope: "u",
    ownerSlug,
    postType,
    publicId,
  };
}

/**
 * Exported frontend helper for getPostRouteParts.
 * @returns {*} Module-specific result.
 */
export function getPostRouteParts(post = {}) {
  const scope = getPostRouteScope(post);
  const ownerSlug = getPostOwnerSlug(post);
  const postType = normalizePostType(post.type);
  const publicId = String(post.publicId ?? "").trim();

  if (!scope || !ownerSlug || !postType || !publicId) {
    return resolveBackendEnvelopeRouteParts(post);
  }

  return { scope, ownerSlug, postType, publicId };
}

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const normalizePostRouteScope = normalizeRouteScope;
