import usersCollection from "@collections/users.json";
import forumsCollection from "@collections/forums.json";

const POST_TYPES = new Set(["news", "opinion"]);
const ROUTE_SCOPES = new Set(["u", "f"]);

const usersById = new Map(usersCollection.map((profile) => [profile._id, profile]));
const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));

export function normalizePostType(value) {
  const postType = String(value ?? "").trim().toLowerCase();
  return POST_TYPES.has(postType) ? postType : null;
}

export function normalizeRouteScope(value) {
  const scope = String(value ?? "").trim().toLowerCase();
  return ROUTE_SCOPES.has(scope) ? scope : null;
}

export function getPostOwnerSlug(post = {}) {
  if (post.container?.type === "user") {
    return usersById.get(post.container.id)?.handleNormalized ?? null;
  }

  if (post.container?.type === "forum") {
    return forumsById.get(post.container.id)?.routeSlug ?? null;
  }

  return null;
}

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

export const normalizePostRouteScope = normalizeRouteScope;

// Backward-compatible aliases.
export const normalizePostType = normalizePostType;
export const getPostOwnerSlug = getPostOwnerSlug;
export const getPostRouteScope = getPostRouteScope;
export const getPostRouteParts = getPostRouteParts;
