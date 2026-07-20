/**
 * Domain access layer for Following data.
 *
 * The UI consumes hydrated user records from this module instead of reading
 * mock datasets directly, keeping Following aligned with the canonical user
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
 * Retrieves users followed by the current user.
 *
 * @returns {Array<Object>} Hydrated user records for the Following view.
 */
export function getFollowingUsers() {
  return FOLLOWING_USERS_DATASET.map((user) => ({
    ...user,
    ...hydrateUserEntry(user),
  }));
}

/**
 * Retrieves followed users from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated followed users.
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
 * Retrieves suggested users for the Following view.
 *
 * @returns {Array<Object>} Hydrated suggested user records.
 */
export function getFollowingSuggestions() {
  return FOLLOWING_SUGGESTIONS_DATASET.map((user) => ({
    ...user,
    ...hydrateUserEntry(user),
  }));
}

/**
 * Retrieves following suggestions from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated suggested users.
 */
export async function listFollowingSuggestions() {
  return getFollowingSuggestions();
}

/**
 * Static hydrated following user snapshot.
 * @type {Array<Object>}
 */
export const FOLLOWING_USERS = getFollowingUsers();

/**
 * Static hydrated following suggestion snapshot.
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS = getFollowingSuggestions();
