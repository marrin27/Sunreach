import { PROFILE_DATASET } from "./dataset";
import { normalizeProfileShape } from "../../repositories/utils/normalizers";

const hashToRange = (input, maxExclusive) => {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }

  return maxExclusive === 0 ? 0 : hash % maxExclusive;
};

export function withForumMemberships(profile = {}) {
  const stats = profile.stats ?? {};

  return {
    ...profile,
    stats: {
      following: stats.following ?? 0,
      followers: stats.followers ?? 0,
      posts: stats.posts ?? 0,
      highlights: stats.highlights ?? 0,
      forumMemberships:
        typeof stats.forumMemberships === "number"
          ? stats.forumMemberships
          : hashToRange(profile.handle ?? "", 7),
    },
  };
}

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
      posts: fallbackProfile.stats?.posts ?? 0,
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

export function resolveRegisteredProfile(normalizedHandle) {
  const registryEntry = PROFILE_DATASET[normalizedHandle];
  return registryEntry ? normalizeProfileShape(withForumMemberships(registryEntry)) : null;
}
