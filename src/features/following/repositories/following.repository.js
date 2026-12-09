/**
 * Domain access layer for Following data.
 *
 * Followed users and suggestions come from the backend.
 */
import http from "@/api/httpClient";
import { normalizeUserShape } from "@/contracts/normalizers";
import { PAGE_LIMITS } from "@/config/pagination.config";

const FOLLOWING_SUGGESTIONS_LIMIT = PAGE_LIMITS.followingSuggestions;

/**
 * Retrieves the users followed by the current user from the backend.
 *
 * @returns {Promise<Array<Object>>} Followed users.
 */
export async function listFollowingUsers() {
  const payload = await http.get("/users");
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid followed users response");
  }

  return payload.items.map(normalizeUserShape);
}

/**
 * Retrieves the followed users with only the fields an avatar bar needs
 * (`GET /users/following`: id, handle, displayName and avatarUrl).
 *
 * @returns {Promise<Array<Object>>} Compact followed users.
 */
export async function listFollowingUserSummaries() {
  const payload = await http.get("/users/following");
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid followed users summary response");
  }

  return payload.items.map(normalizeUserShape);
}

/**
 * Retrieves following suggestions from the backend.
 *
 * It calls `GET /users/discover`, which excludes the current user and the users
 * already followed.
 *
 * @returns {Promise<Array<Object>>} Suggested users.
 */
export async function listFollowingSuggestions() {
  const payload = await http.get(`/users/discover?limit=${FOLLOWING_SUGGESTIONS_LIMIT}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid user suggestions response");
  }

  return payload.items.map(normalizeUserShape);
}
