// Capa de acceso a dominio para perfiles.
import * as profilesData from "../domain/profiles";

export const CURRENT_PROFILE_HANDLE = profilesData.CURRENT_PROFILE_HANDLE;
export const hydrateProfileEntry = profilesData.hydrateProfileEntry;
export const normalizeProfileHandle = profilesData.normalizeProfileHandle;

export function getAllProfiles() {
  return Object.values(profilesData.PROFILE_DATASET);
}

export function getProfileByHandle(handle, fallbackProfile) {
  return profilesData.getProfileByHandle(handle, fallbackProfile);
}

export function findProfileByHandle(handle, fallbackProfile) {
  return getProfileByHandle(handle, fallbackProfile);
}

export function findProfileById(id) {
  if (!id) return null;

  return getAllProfiles().find((profile) => profile.id === String(id)) ?? null;
}

export function hasProfileHandle(handle) {
  return profilesData.hasProfileHandle(handle);
}

export function profileExists(handle) {
  return hasProfileHandle(handle);
}

export function createProfileRef(handle) {
  return normalizeProfileHandle(handle);
}
