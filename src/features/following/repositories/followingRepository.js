/**
 * Domain access layer for Following data.
 *
 * The UI consumes hydrated profile records from this module instead of reading
 * mock datasets directly, keeping Following aligned with the canonical profile
 * repository.
 */
import {
  FOLLOWING_USERS_DATASET,
  FOLLOWING_SUGGESTIONS_DATASET,
} from "../../../mockData/following";
import http, { isMockApiMode } from "../../../api/httpClient";
import { hydrateUserEntry } from "../../../repositories/user/selectors";
import { normalizeUserShape } from "../../../repositories/shared/normalizers";

/**
 * Retrieves profiles followed by the current user.
 *
 * @returns {Array<Object>} Hydrated profile records for the Following view.
 */
export function getFollowingUsers() {
  return FOLLOWING_USERS_DATASET.map((profile) => ({
    ...profile,
    ...hydrateUserEntry(profile),
  }));
}

/**
 * Retrieves followed profiles from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated followed profiles.
 */
export async function listFollowingUsers() {
  if (isMockApiMode()) {
    return getFollowingUsers();
  }

  const payload = await http.get("/users");
  if (!Array.isArray(payload?.items)) {
    throw new Error("La respuesta de usuarios seguidos no es valida");
  }

  return payload.items.map(normalizeUserShape);
}

/**
 * Retrieves suggested profiles for the Following view.
 *
 * @returns {Array<Object>} Hydrated suggested profile records.
 */
export function getFollowingSuggestions() {
  return FOLLOWING_SUGGESTIONS_DATASET.map((profile) => ({
    ...profile,
    ...hydrateUserEntry(profile),
  }));
}

/**
 * Retrieves following suggestions from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated suggested profiles.
 */
export async function listFollowingSuggestions() {
  return getFollowingSuggestions();
}

/**
 * Static hydrated following profile snapshot.
 * @type {Array<Object>}
 */
export const FOLLOWING_USERS = getFollowingUsers();

/**
 * Static hydrated following suggestion snapshot.
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS = getFollowingSuggestions();
