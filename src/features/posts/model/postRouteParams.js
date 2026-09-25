import usersCollection from "@collections/users.json";
import forumsCollection from "@collections/forums.json";

const FEED_TYPES = new Set(["news", "opinion"]);
const ROUTE_SCOPES = new Set(["u", "f"]);

const usersById = new Map(usersCollection.map((profile) => [profile._id, profile]));
const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));

export function normalizeFeedType(value) {
  const feedType = String(value ?? "").trim().toLowerCase();
  return FEED_TYPES.has(feedType) ? feedType : null;
}

export function normalizeRouteScope(value) {
  const scope = String(value ?? "").trim().toLowerCase();
  return ROUTE_SCOPES.has(scope) ? scope : null;
}

export function getFeedOwnerSlug(post = {}) {
  if (post.container?.type === "user") {
    return usersById.get(post.container.id)?.handleNormalized ?? null;
  }

  if (post.container?.type === "forum") {
    return forumsById.get(post.container.id)?.routeSlug ?? null;
  }

  return null;
}

export function getFeedRouteScope(post = {}) {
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
  const feedType = normalizeFeedType(post.type ?? post.entityType);
  if (!publicId || !feedType) {
    return null;
  }

  const forumSlug = String(post.forum?.routeSlug ?? post.forum?.routeId ?? "").trim();
  if (forumSlug) {
    return {
      scope: "f",
      ownerSlug: forumSlug,
      feedType,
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
    feedType,
    publicId,
  };
}

export function getFeedRouteParts(post = {}) {
  const scope = getFeedRouteScope(post);
  const ownerSlug = getFeedOwnerSlug(post);
  const feedType = normalizeFeedType(post.type);
  const publicId = String(post.publicId ?? "").trim();

  if (!scope || !ownerSlug || !feedType || !publicId) {
    return resolveBackendEnvelopeRouteParts(post);
  }

  return { scope, ownerSlug, feedType, publicId };
}

export const getPostOwnerSlug = getFeedOwnerSlug;
export const getPostRouteScope = getFeedRouteScope;
export const getPostRouteParts = getFeedRouteParts;
export const normalizePostType = normalizeFeedType;
export const normalizePostRouteScope = normalizeRouteScope;
