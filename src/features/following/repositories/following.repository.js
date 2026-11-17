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
 } from "./following.mock";
import http, { isMockApiMode } from "@/api/httpClient";
import { hydrateUserEntry } from "../../user/repositories/selectors";
import { normalizeUserShape } from "@/contracts/normalizers";

const FOLLOWING_SUGGESTIONS_LIMIT = 10;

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
  if (isMockApiMode("following")) {
    return getFollowingUsers();
  }

  const payload = await http.get("/users");
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid followed users response");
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
 * In real mode it calls `GET /users/discover`, which excludes the current
 * user and the users already followed.
 *
 * @returns {Promise<Array<Object>>} Suggested users.
 */
export async function listFollowingSuggestions() {
  if (isMockApiMode("following")) {
    return getFollowingSuggestions();
  }

  const payload = await http.get(`/users/discover?limit=${FOLLOWING_SUGGESTIONS_LIMIT}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid user suggestions response");
  }

  return payload.items.map(normalizeUserShape);
}
