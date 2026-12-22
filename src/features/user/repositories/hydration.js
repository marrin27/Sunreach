/**
 * User hydration helpers for canonical user-backed records.
 *
 * This module sits below selectors so fallback generation and lightweight
 * identity hydration share one user contract.
 */
import { getInitials } from "@/utils/text";

const DEFAULT_COVER_IMAGE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1e3a8a"/><stop offset="1" stop-color="#0f766e"/></linearGradient></defs><rect width="1200" height="400" fill="url(#g)"/></svg>'
).replace(/\(/g, "%28").replace(/\)/g, "%29")}`;

/**
 * Removes the leading `@` characters from a handle.
 *
 * @param {string} [handle=""] - Handle candidate.
 * @returns {string} Handle without the `@` prefix.
 */
const stripHandlePrefix = (handle = "") => String(handle ?? "").replace(/^@+/, "");

/**
 * Ensures user stats include the complete user stats contract.
 *
 * `forumMemberships` defaults to 0 when the source record does not provide it;
 * it is never invented.
 *
 * @param {Object} [user={}] - Raw user record.
 * @returns {Object} User with complete stats fields.
 */
export function withForumMemberships(user = {}) {
  const stats = user.stats ?? {};

  return {
    ...user,
    stats: {
      following: stats.following ?? 0,
      followers: stats.followers ?? 0,
      posts: stats.posts ?? 0,
      forumMemberships:
        typeof stats.forumMemberships === "number" ? stats.forumMemberships : 0,
    },
  };
}

/**
 * Builds a complete fallback user for an unknown handle.
 *
 * Fallbacks keep UI flows resilient while preserving the canonical user
 * shape. Identity fields come from `fallbackUser` (the backend payload of the
 * entry being rendered); missing text fields stay empty instead of showing
 * invented copy.
 *
 * @param {string} normalizedHandle - Normalized user handle.
 * @param {Object} [fallbackUser={}] - Optional fallback fields.
 * @returns {Object} Complete fallback user.
 */
export function buildFallbackUser(normalizedHandle, fallbackUser = {}) {
  // Fallback users are intentionally complete so user UI can render from the
  // identity carried by the entry itself.
  const normalizedBare = stripHandlePrefix(normalizedHandle);
  const fallbackBare = stripHandlePrefix(fallbackUser.handle);
  const visibleHandle =
    fallbackBare && fallbackBare.toLowerCase() === normalizedBare ? fallbackBare : normalizedBare;

  const displayName =
    fallbackUser.displayName ||
    normalizedBare
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const initials = getInitials(displayName);

  return withForumMemberships({
    id: fallbackUser.id ?? fallbackUser.userId ?? fallbackUser._id ?? normalizedBare,
    displayName,
    handle: visibleHandle,
    initials,
    avatarUrl: fallbackUser.avatarUrl || null,
    coverImage:
      fallbackUser.coverImage ||
      DEFAULT_COVER_IMAGE,
    coverAlt:
      fallbackUser.coverAlt ||
      "Abstract gradient used as profile header.",
    bio: fallbackUser.bio || "",
    location: fallbackUser.location || "",
    website: fallbackUser.website || null,
    joined: fallbackUser.joined || "",
    stats: {
      following: fallbackUser.stats?.following ?? 0,
      followers: fallbackUser.stats?.followers ?? 0,
      posts: fallbackUser.stats?.posts ?? 0,
      forumMemberships: fallbackUser.stats?.forumMemberships,
    },
    reputation: fallbackUser.reputation ?? 0,
    highlights: fallbackUser.highlights || [],
    mutualConnections: fallbackUser.mutualConnections || [],
    recommendedUsers: fallbackUser.recommendedUsers || [],
    timeline: fallbackUser.timeline || [],
  });
}

/**
 * Hydrates user identity fields for an arbitrary user-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing user identity fields.
 * @param {Function} resolveUserByHandle - User resolver.
 * @returns {Object} Display identity fields for the entry.
 */
export function hydrateUserEntryWithResolver(entry = {}, resolveUserByHandle) {
  const resolvedUser = resolveUserByHandle(entry?.handle, entry ?? {});

  if (!resolvedUser) {
    // Keep unknown entries minimally renderable, but do not invent full user
    // metadata here; full fallbacks are created only by explicit user flows.
    return {
      displayName: entry?.displayName ?? "",
      handle: entry?.handle ?? "",
      initials: getInitials(entry?.displayName ?? ""),
      avatarUrl: entry?.avatarUrl ?? null,
      bio: entry?.bio ?? "",
      location: entry?.location ?? "",
      website: entry?.website ?? "",
      joined: entry?.joined ?? "",
    };
  }

  return {
    displayName: resolvedUser.displayName,
    handle: resolvedUser.handle,
    initials: resolvedUser.initials,
    avatarUrl: resolvedUser.avatarUrl ?? entry?.avatarUrl ?? null,
    bio: resolvedUser.bio ?? entry?.bio ?? "",
    location: resolvedUser.location ?? entry?.location ?? "",
    website: resolvedUser.website ?? entry?.website ?? "",
    joined: resolvedUser.joined ?? entry?.joined ?? "",
  };
}
