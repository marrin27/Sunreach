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

export function getFeedOwnerSlug(feed = {}) {
  if (feed.container?.type === "user") {
    return usersById.get(feed.container.id)?.handleNormalized ?? null;
  }

  if (feed.container?.type === "forum") {
    return forumsById.get(feed.container.id)?.routeSlug ?? null;
  }

  return null;
}

export function getFeedRouteScope(feed = {}) {
  if (feed.container?.type === "user") return "u";
  if (feed.container?.type === "forum") return "f";
  return null;
}

function normalizeUserOwnerSlug(value) {
  const slug = String(value ?? "").trim().replace(/^@+/, "").toLowerCase();
  return slug || null;
}

function resolveBackendEnvelopeRouteParts(feed = {}) {
  const publicId = String(feed.publicId ?? "").trim();
  const feedType = normalizeFeedType(feed.type ?? feed.entityType);
  if (!publicId || !feedType) {
    return null;
  }

  const forumSlug = String(feed.forum?.routeSlug ?? feed.forum?.routeId ?? "").trim();
  if (forumSlug) {
    return {
      scope: "f",
      ownerSlug: forumSlug,
      feedType,
      publicId,
    };
  }

  const ownerSlug = normalizeUserOwnerSlug(
    feed.createdBy?.handleNormalized ??
      feed.createdBy?.handle ??
      feed.author?.handleNormalized ??
      feed.author?.handle ??
      feed.handle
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

export function getFeedRouteParts(feed = {}) {
  const scope = getFeedRouteScope(feed);
  const ownerSlug = getFeedOwnerSlug(feed);
  const feedType = normalizeFeedType(feed.type);
  const publicId = String(feed.publicId ?? "").trim();

  if (!scope || !ownerSlug || !feedType || !publicId) {
    return resolveBackendEnvelopeRouteParts(feed);
  }

  return { scope, ownerSlug, feedType, publicId };
}

export const getPostOwnerSlug = getFeedOwnerSlug;
export const getPostRouteScope = getFeedRouteScope;
export const getPostRouteParts = getFeedRouteParts;
export const normalizePostType = normalizeFeedType;
export const normalizePostRouteScope = normalizeRouteScope;
