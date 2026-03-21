// Capa de acceso a dominio para perfiles.
import { LIMITS } from "../constants/constants";
import { CURRENT_PROFILE_HANDLE, PROFILE_DATASET } from "../domain/profiles";
import { normalizeProfileShape } from "./utils/normalizers";

const hashToRange = (input, maxExclusive) => {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return maxExclusive === 0 ? 0 : hash % maxExclusive;
};

export { CURRENT_PROFILE_HANDLE };

export function normalizeProfileHandle(handle, fallbackId) {
  const base = typeof handle === "string" && handle.trim()
    ? handle.trim()
    : typeof fallbackId === "string" && fallbackId.trim()
    ? fallbackId.trim()
    : "";

  if (!base) {
    return null;
  }

  const sanitized = base.startsWith("@") ? base.slice(1) : base;
  const normalized = sanitized.toLowerCase();
  const truncated = normalized.slice(0, Math.max(0, LIMITS.profileHandleMaxLength - 1));
  return `@${truncated}`;
}

function withForumMemberships(profile = {}) {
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

export function getAllProfiles() {
  return Object.values(PROFILE_DATASET).map((profile) =>
    normalizeProfileShape(withForumMemberships(profile))
  );
}

export function getProfileByHandle(handle, fallbackProfile = {}) {
  const safeFallback =
    fallbackProfile && typeof fallbackProfile === "object" ? fallbackProfile : {};

  const normalizedHandle = normalizeProfileHandle(handle, safeFallback.handle);
  if (!normalizedHandle) {
    return null;
  }

  const registryEntry = PROFILE_DATASET[normalizedHandle];
  if (registryEntry) {
    const hydratedRegistryEntry = withForumMemberships(registryEntry);
    if (!hydratedRegistryEntry.avatarUrl && safeFallback.avatarUrl) {
      return normalizeProfileShape({ ...hydratedRegistryEntry, avatarUrl: safeFallback.avatarUrl });
    }
    return normalizeProfileShape(hydratedRegistryEntry);
  }

  const displayName =
    safeFallback.displayName ||
    normalizedHandle.slice(1).replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const initials =
    safeFallback.initials ||
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  return normalizeProfileShape(
    withForumMemberships({
      id: normalizedHandle.slice(1),
      displayName,
      handle: normalizedHandle,
      initials,
      avatarUrl: safeFallback.avatarUrl || null,
      avatarColor: safeFallback.avatarColor || "#2563eb",
      coverImage:
        safeFallback.coverImage ||
        "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
      coverAlt: safeFallback.coverAlt || "Fotografía abstracta utilizada como cabecera del perfil.",
      bio:
        safeFallback.bio ||
        "Perfil en construcción. Añadiremos más información cuando esta cuenta publique su primera actualización.",
      location: safeFallback.location || "Ubicación no especificada",
      website: safeFallback.website || null,
      joined: safeFallback.joined || "Sin fecha de incorporación visible",
      stats: {
        following: safeFallback.stats?.following ?? 0,
        followers: safeFallback.stats?.followers ?? 0,
        posts: safeFallback.stats?.posts ?? 0,
        highlights: safeFallback.stats?.highlights ?? 0,
        forumMemberships: safeFallback.stats?.forumMemberships,
      },
      reputation: safeFallback.reputation ?? 0,
      highlights: safeFallback.highlights || [],
      mutualConnections: safeFallback.mutualConnections || [],
      recommendedProfiles: safeFallback.recommendedProfiles || [],
      timeline: safeFallback.timeline || [],
    })
  );
}

export function hydrateProfileEntry(entry = {}) {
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

export function findProfileByHandle(handle, fallbackProfile) {
  return getProfileByHandle(handle, fallbackProfile);
}

export function findProfileById(id) {
  if (!id) return null;

  return getAllProfiles().find((profile) => profile.id === String(id)) ?? null;
}

export function hasProfileHandle(handle) {
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!normalizedHandle) {
    return false;
  }

  return Object.prototype.hasOwnProperty.call(PROFILE_DATASET, normalizedHandle);
}

export function profileExists(handle) {
  return hasProfileHandle(handle);
}

export function createProfileRef(handle) {
  return normalizeProfileHandle(handle);
}
