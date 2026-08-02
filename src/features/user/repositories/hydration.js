/**
 * User hydration helpers for canonical user-backed records.
 *
 * This module sits below selectors so fallback generation, registered-user
 * normalization, and lightweight identity hydration share one user contract
 * without making UI surfaces read mock datasets directly.
 */
import { USER_DATASET } from "../../../mockData/users";
import { normalizeCanonicalHandle } from "../../../mockData/canonical";
import { normalizeUserShape } from "../../../contracts/normalizers";

/**
 * Maps a stable string to a bounded numeric range.
 *
 * Used only to derive deterministic mock user stats when a dataset entry
 * does not provide the value explicitly.
 *
 * @param {string} input - Stable hash input.
 * @param {number} maxExclusive - Exclusive upper bound.
 * @returns {number} Deterministic integer in range.
 */
const hashToRange = (input, maxExclusive) => {
  let hash = 0;

  // This is not security-sensitive; it only makes generated mock stats stable
  // enough that user cards do not change between renders or test runs.
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }

  return maxExclusive === 0 ? 0 : hash % maxExclusive;
};

/**
 * Ensures user stats include the complete user stats contract.
 *
 * `forumMemberships` is derived from the handle only when missing so older
 * user fixtures can remain valid without making the value change on every
 * render or test run.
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
      news: stats.news ?? 0,
      highlights: stats.highlights ?? 0,
      forumMemberships:
        typeof stats.forumMemberships === "number"
          ? stats.forumMemberships
          : hashToRange(user.handle ?? "", 7),
    },
  };
}

/**
 * Builds a complete fallback user for an unknown handle.
 *
 * Fallbacks keep UI flows resilient while preserving the canonical user
 * shape. Registered users should still be resolved from `users.js`.
 *
 * @param {string} normalizedHandle - Normalized user handle.
 * @param {Object} [fallbackUser={}] - Optional fallback fields.
 * @returns {Object} Complete fallback user.
 */
export function buildFallbackUser(normalizedHandle, fallbackUser = {}) {
  // Fallback users are intentionally complete so user UI can render while
  // still making the missing backend registration visible through generic copy.
  const displayName =
    fallbackUser.displayName ||
    normalizedHandle
      .slice(1)
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const initials =
    fallbackUser.initials ||
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  return withForumMemberships({
    id: normalizedHandle.slice(1),
    displayName,
    handle: normalizeCanonicalHandle(normalizedHandle),
    initials,
    avatarUrl: fallbackUser.avatarUrl || null,
    coverImage:
      fallbackUser.coverImage ||
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      fallbackUser.coverAlt ||
      "Fotografía abstracta utilizada como cabecera del perfil.",
    bio:
      fallbackUser.bio ||
      "Perfil en construcción. Añadiremos más información cuando esta cuenta publique su primera actualización.",
    location: fallbackUser.location || "Ubicación no especificada",
    website: fallbackUser.website || null,
    joined: fallbackUser.joined || "Sin fecha de incorporación visible",
    stats: {
      following: fallbackUser.stats?.following ?? 0,
      followers: fallbackUser.stats?.followers ?? 0,
      news: fallbackUser.stats?.news ?? 0,
      highlights: fallbackUser.stats?.highlights ?? 0,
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
 * Resolves and normalizes a registered user by normalized handle.
 *
 * @param {string} normalizedHandle - Normalized user handle.
 * @returns {Object|null} Canonical user or null when not registered.
 */
export function resolveRegisteredUser(normalizedHandle) {
  const registryEntry =
    USER_DATASET[normalizedHandle] ??
    USER_DATASET[normalizeCanonicalHandle(normalizedHandle)] ??
    USER_DATASET[normalizeCanonicalHandle(normalizedHandle.replace(/^@/, ""))];

  return registryEntry ? normalizeUserShape(withForumMemberships(registryEntry)) : null;
}

/**
 * Hydrates user identity fields for an arbitrary user-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing user identity fields.
 * @param {Function} getUserByHandle - User resolver.
 * @returns {Object} Display identity fields for the entry.
 */
export function hydrateUserEntryWithResolver(entry = {}, getUserByHandle) {
  const resolvedUser = getUserByHandle(entry?.handle, entry ?? {});

  if (!resolvedUser) {
    // Keep unknown entries minimally renderable, but do not invent full user
    // metadata here; full fallbacks are created only by explicit user flows.
    return {
      displayName: entry?.displayName ?? "",
      handle: entry?.handle ?? "",
      initials: entry?.initials ?? "",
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
