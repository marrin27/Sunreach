import { PROFILE_DATASET } from "../../mockData/profiles";
import { normalizeProfileShape } from "../shared/normalizers";

/**
 * Maps a stable string to a bounded numeric range.
 *
 * Used only to derive deterministic mock profile stats when a dataset entry
 * does not provide the value explicitly.
 *
 * @param {string} input - Stable hash input.
 * @param {number} maxExclusive - Exclusive upper bound.
 * @returns {number} Deterministic integer in range.
 */
const hashToRange = (input, maxExclusive) => {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }

  return maxExclusive === 0 ? 0 : hash % maxExclusive;
};

/**
 * Ensures profile stats include a deterministic forum membership count.
 *
 * @param {Object} [profile={}] - Raw profile record.
 * @returns {Object} Profile with complete stats fields.
 */
export function withForumMemberships(profile = {}) {
  const stats = profile.stats ?? {};

  return {
    ...profile,
    stats: {
      following: stats.following ?? 0,
      followers: stats.followers ?? 0,
      news: stats.news ?? 0,
      highlights: stats.highlights ?? 0,
      forumMemberships:
        typeof stats.forumMemberships === "number"
          ? stats.forumMemberships
          : hashToRange(profile.handle ?? "", 7),
    },
  };
}

/**
 * Builds a complete fallback profile for an unknown handle.
 *
 * Fallbacks keep UI flows resilient while preserving the canonical profile
 * shape. Registered profiles should still be resolved from `profiles.js`.
 *
 * @param {string} normalizedHandle - Normalized profile handle.
 * @param {Object} [fallbackProfile={}] - Optional fallback fields.
 * @returns {Object} Complete fallback profile.
 */
export function buildFallbackProfile(normalizedHandle, fallbackProfile = {}) {
  const displayName =
    fallbackProfile.displayName ||
    normalizedHandle
      .slice(1)
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  const initials =
    fallbackProfile.initials ||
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
    handle: normalizedHandle,
    initials,
    avatarUrl: fallbackProfile.avatarUrl || null,
    avatarColor: fallbackProfile.avatarColor || "#2563eb",
    coverImage:
      fallbackProfile.coverImage ||
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      fallbackProfile.coverAlt ||
      "Fotografía abstracta utilizada como cabecera del perfil.",
    bio:
      fallbackProfile.bio ||
      "Perfil en construcción. Añadiremos más información cuando esta cuenta publique su primera actualización.",
    location: fallbackProfile.location || "Ubicación no especificada",
    website: fallbackProfile.website || null,
    joined: fallbackProfile.joined || "Sin fecha de incorporación visible",
    stats: {
      following: fallbackProfile.stats?.following ?? 0,
      followers: fallbackProfile.stats?.followers ?? 0,
      news: fallbackProfile.stats?.news ?? 0,
      highlights: fallbackProfile.stats?.highlights ?? 0,
      forumMemberships: fallbackProfile.stats?.forumMemberships,
    },
    reputation: fallbackProfile.reputation ?? 0,
    highlights: fallbackProfile.highlights || [],
    mutualConnections: fallbackProfile.mutualConnections || [],
    recommendedProfiles: fallbackProfile.recommendedProfiles || [],
    timeline: fallbackProfile.timeline || [],
  });
}

/**
 * Resolves and normalizes a registered profile by normalized handle.
 *
 * @param {string} normalizedHandle - Normalized profile handle.
 * @returns {Object|null} Canonical profile or null when not registered.
 */
export function resolveRegisteredProfile(normalizedHandle) {
  const registryEntry = PROFILE_DATASET[normalizedHandle];
  return registryEntry ? normalizeProfileShape(withForumMemberships(registryEntry)) : null;
}

/**
 * Hydrates profile identity fields for an arbitrary profile-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing profile identity fields.
 * @param {Function} getProfileByHandle - Profile resolver.
 * @returns {Object} Display identity fields for the entry.
 */
export function hydrateProfileEntryWithResolver(entry = {}, getProfileByHandle) {
  const resolvedProfile = getProfileByHandle(entry?.handle, entry ?? {});

  if (!resolvedProfile) {
    return {
      displayName: entry?.displayName ?? "",
      handle: entry?.handle ?? "",
      initials: entry?.initials ?? "",
      avatarUrl: entry?.avatarUrl ?? null,
    };
  }

  return {
    displayName: resolvedProfile.displayName,
    handle: resolvedProfile.handle,
    initials: resolvedProfile.initials,
    avatarUrl: resolvedProfile.avatarUrl ?? entry?.avatarUrl ?? null,
  };
}
