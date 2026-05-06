import { PROFILE_DATASET } from "../../mockData/profiles";
import { normalizeProfileShape } from "../shared/normalizers";
import {
  buildFallbackProfile,
  hydrateProfileEntryWithResolver,
  resolveRegisteredProfile,
  withForumMemberships,
} from "./hydration";
import { normalizeProfileHandle } from "./normalizers";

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

  const registryEntry = resolveRegisteredProfile(normalizedHandle);
  if (registryEntry) {
    if (!registryEntry.avatarUrl && safeFallback.avatarUrl) {
      return normalizeProfileShape({ ...registryEntry, avatarUrl: safeFallback.avatarUrl });
    }

    return registryEntry;
  }

  return normalizeProfileShape(buildFallbackProfile(normalizedHandle, safeFallback));
}

export function hydrateProfileEntry(entry = {}) {
  return hydrateProfileEntryWithResolver(entry, getProfileByHandle);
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
