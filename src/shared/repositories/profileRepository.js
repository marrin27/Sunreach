import {
  PROFILE_DATASET,
  getProfileByHandle,
  hasProfileHandle,
  normalizeProfileHandle,
} from "../data/profiles";

export function getAllProfiles() {
  return Object.values(PROFILE_DATASET);
}

export function findProfileByHandle(handle) {
  return getProfileByHandle(handle);
}

export function findProfileById(id) {
  if (!id) return null;

  return getAllProfiles().find((profile) => profile.id === String(id)) ?? null;
}

export function profileExists(handle) {
  return hasProfileHandle(handle);
}

export function createProfileRef(handle) {
  return normalizeProfileHandle(handle);
}
