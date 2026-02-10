// Contrato: selectores de perfiles usados por Profile, Home, Explore, Listas y Notificaciones para resolver handles, hidratar vistas y aplicar fallback coherente.
import { LIMITS } from "../../config/constants";
import { PROFILE_DATASET } from "./profiles.dataset";
import { PROFILE_DIRECTORY } from "./profiles.directory";

export function normalizeProfileHandle(handle, fallbackId) {
  const base = typeof handle === "string" && handle.trim()
    ? handle.trim()
    : typeof fallbackId === "string" && fallbackId.trim()
    ? fallbackId.trim()
    : "";

  if (!base) {
    return "";
  }

  const sanitized = base.startsWith("@") ? base.slice(1) : base;
  const normalized = sanitized.toLowerCase();
  const truncated = normalized.slice(0, Math.max(0, LIMITS.profileHandleMaxLength - 1));
  return `@${truncated}`;
}

const createBaseFallbackProfile = (normalizedHandle, fallbackProfile) => {
  const displayName =
    fallbackProfile.displayName ||
    normalizedHandle.slice(1).replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const initials =
    fallbackProfile.initials ||
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  return {
    id: normalizedHandle.slice(1),
    displayName,
    handle: normalizedHandle,
    initials,
    avatarUrl: fallbackProfile.avatarUrl || null,
    avatarColor: fallbackProfile.avatarColor || "#2563eb",
    coverImage:
      fallbackProfile.coverImage ||
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    coverAlt: fallbackProfile.coverAlt || "Fotografía abstracta utilizada como cabecera del perfil.",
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
    },
    reputation: fallbackProfile.reputation ?? 0,
    highlights: fallbackProfile.highlights || [],
    mutualConnections: fallbackProfile.mutualConnections || [],
    recommendedProfiles: fallbackProfile.recommendedProfiles || [],
    timeline: fallbackProfile.timeline || [],
  };
};

export function getProfileByHandle(handle, fallbackProfile = {}) {
  const normalizedHandle = normalizeProfileHandle(handle, fallbackProfile.handle);
  if (!normalizedHandle) {
    return null;
  }

  const registryEntry = PROFILE_DATASET[normalizedHandle];
  if (registryEntry) {
    if (!registryEntry.avatarUrl && fallbackProfile.avatarUrl) {
      return { ...registryEntry, avatarUrl: fallbackProfile.avatarUrl };
    }
    return registryEntry;
  }

  const directoryEntry = PROFILE_DIRECTORY[normalizedHandle];
  if (directoryEntry) {
    return {
      ...createBaseFallbackProfile(normalizedHandle, directoryEntry),
      ...directoryEntry,
      handle: normalizeProfileHandle(directoryEntry.handle, normalizedHandle) || normalizedHandle,
      id: directoryEntry.id ?? normalizedHandle.slice(1),
      stats: {
        following: directoryEntry.stats?.following ?? 0,
        followers: directoryEntry.stats?.followers ?? 0,
        posts: directoryEntry.stats?.posts ?? 0,
        highlights: directoryEntry.stats?.highlights ?? 0,
      },
    };
  }

  return createBaseFallbackProfile(normalizedHandle, fallbackProfile);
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
