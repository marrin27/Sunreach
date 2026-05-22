import { PROFILE_DATASET } from "../../mockData/profiles";
import { normalizeProfileShape } from "../shared/normalizers";
import {
  buildFallbackProfile,
  hydrateProfileEntryWithResolver,
  resolveRegisteredProfile,
  withForumMemberships,
} from "./hydration";
import { normalizeProfileHandle } from "./normalizers";
import { isArrayPayload, isObjectPayload, resolveApiOrMock } from "../shared/apiRepository";
import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedEnvelopeItemToNews } from "@/features/feeds/repositories/feedEnvelopeAdapter";

/**
 * Retrieves every registered profile in canonical shape.
 *
 * @returns {Array<Object>} Normalized profiles from the profile dataset.
 */
export function getAllProfiles() {
  return Object.values(PROFILE_DATASET).map((profile) =>
    normalizeProfileShape(withForumMemberships(profile))
  );
}

/**
 * Retrieves all profiles from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Normalized profile records.
 */
export function listAllProfiles() {
  return resolveApiOrMock({
    path: "/profiles",
    mockResolver: getAllProfiles,
    validate: isArrayPayload,
    fallbackLabel: "profiles",
  });
}

/**
 * Resolves a profile by handle with an optional fallback profile.
 *
 * Registered profiles win. Unknown handles receive a complete fallback profile
 * so UI code can still render profile-backed entities safely.
 *
 * @param {string} handle - Profile handle candidate.
 * @param {Object} [fallbackProfile={}] - Fallback fields for unknown handles.
 * @returns {Object|null} Canonical or fallback profile, or null for invalid handles.
 */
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

/**
 * Retrieves one profile by handle from the backend or mock repository.
 *
 * @param {string} handle Profile handle candidate.
 * @param {Object} [fallbackProfile={}] Fallback profile fields.
 * @returns {Promise<Object|null>} Profile record or null.
 */
export function fetchProfileByHandle(handle, fallbackProfile = {}) {
  const normalizedHandle = normalizeProfileHandle(handle, fallbackProfile.handle);
  if (!normalizedHandle) {
    return Promise.resolve(null);
  }

  return resolveApiOrMock({
    path: `/profiles/${encodeURIComponent(normalizedHandle)}`,
    mockResolver: () => getProfileByHandle(normalizedHandle, fallbackProfile),
    validate: (payload) => payload === null || isObjectPayload(payload),
    fallbackLabel: "profile",
  });
}

/**
 * Retrieves a backend user profile with the first news page for Profile.
 *
 * @param {string} userId Backend user identifier.
 * @param {Object} [fallbackProfile={}] Mock-mode profile fallback.
 * @returns {Promise<Object|null>} Profile record with `timeline` recent news.
 */
export async function fetchUserProfileById(userId, fallbackProfile = {}) {
  const safeUserId = String(userId ?? "").trim();
  if (!safeUserId) {
    return null;
  }

  if (isMockApiMode()) {
    return getProfileByHandle(fallbackProfile?.handle, fallbackProfile);
  }

  const payload = await http.get(`/users/${encodeURIComponent(safeUserId)}`);
  if (!isObjectPayload(payload) || !isObjectPayload(payload.user)) {
    throw new Error("La respuesta de user profile no es valida");
  }

  return normalizeProfileShape({
    ...payload.user,
    timeline: Array.isArray(payload.recentNews)
      ? payload.recentNews.map(adaptFeedEnvelopeItemToNews)
      : [],
    hasMoreNews: payload.hasMoreNews === true,
    recentNewsLimit: Number(payload.recentNewsLimit ?? 0),
  });
}

/**
 * Hydrates display identity fields for a profile-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing a profile handle.
 * @returns {Object} Display name, handle, initials, and avatar fields.
 */
export function hydrateProfileEntry(entry = {}) {
  return hydrateProfileEntryWithResolver(entry, getProfileByHandle);
}

/**
 * Alias for profile lookup by handle.
 *
 * @param {string} handle - Profile handle candidate.
 * @param {Object} fallbackProfile - Fallback profile fields.
 * @returns {Object|null} Canonical or fallback profile.
 */
export function findProfileByHandle(handle, fallbackProfile) {
  return getProfileByHandle(handle, fallbackProfile);
}

/**
 * Finds a registered profile by canonical id.
 *
 * @param {string|number} id - Profile id candidate.
 * @returns {Object|null} Matching profile or null.
 */
export function findProfileById(id) {
  if (!id) return null;
  return getAllProfiles().find((profile) => profile.id === String(id)) ?? null;
}

/**
 * Checks whether a handle exists in the registered profile dataset.
 *
 * @param {string} handle - Profile handle candidate.
 * @returns {boolean} True when the handle is registered.
 */
export function hasProfileHandle(handle) {
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!normalizedHandle) {
    return false;
  }

  return Object.prototype.hasOwnProperty.call(PROFILE_DATASET, normalizedHandle);
}

/**
 * Alias for registered profile existence checks.
 *
 * @param {string} handle - Profile handle candidate.
 * @returns {boolean} True when the handle is registered.
 */
export function profileExists(handle) {
  return hasProfileHandle(handle);
}

/**
 * Creates a normalized profile reference handle.
 *
 * @param {string} handle - Profile handle candidate.
 * @returns {string|null} Normalized handle or null.
 */
export function createProfileRef(handle) {
  return normalizeProfileHandle(handle);
}
