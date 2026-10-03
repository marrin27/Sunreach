import { USER_DATASET } from "./user.mock";
import { normalizeUserShape } from "@/contracts/normalizers";
import {
  buildFallbackUser,
  hydrateUserEntryWithResolver,
  resolveRegisteredUser,
  withForumMemberships,
} from "./hydration";
import { normalizeUserHandle } from "./normalizers";

/**
 * Retrieves every registered user in canonical shape.
 *
 * @returns {Array<Object>} Normalized users from the user dataset.
 */
export function getAllUsers() {
  return Object.values(USER_DATASET).map((user) =>
    normalizeUserShape(withForumMemberships(user))
  );
}

/**
 * Resolves a user by handle with an optional fallback user.
 *
 * Registered users win. Unknown handles receive a complete fallback user
 * so UI code can still render user-backed entities safely.
 *
 * @param {string} handle - User handle candidate.
 * @param {Object} [fallbackUser={}] - Fallback fields for unknown handles.
 * @returns {Object|null} Canonical or fallback user, or null for invalid handles.
 */
export function getUserByHandle(handle, fallbackUser = {}) {
  const safeFallback =
    fallbackUser && typeof fallbackUser === "object" ? fallbackUser : {};
  const normalizedHandle = normalizeUserHandle(handle, safeFallback.handle);

  if (!normalizedHandle) {
    return null;
  }

  const registryEntry = resolveRegisteredUser(normalizedHandle);
  if (registryEntry) {
    if (!registryEntry.avatarUrl && safeFallback.avatarUrl) {
      return normalizeUserShape({ ...registryEntry, avatarUrl: safeFallback.avatarUrl });
    }

    return registryEntry;
  }

  return normalizeUserShape(buildFallbackUser(normalizedHandle, safeFallback));
}

/**
 * Hydrates display identity fields for a user-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing a user handle.
 * @returns {Object} Display identity and profile fields resolved from the canonical user dataset.
 */
export function hydrateUserEntry(entry = {}) {
  return hydrateUserEntryWithResolver(entry, getUserByHandle);
}

/**
 * Resolves a user by canonical id, falling back to handle when no id is
 * present. Post documents reference authors by `authorId`, so this is the
 * single entry point both the post card and the post detail panel use to
 * resolve author identity — it never keys off `handle` alone.
 *
 * @param {string|number|null} [authorId] - Canonical user id.
 * @param {Object} [fallback={}] - Fallback fields when no id is present.
 * @returns {Object|null} Canonical or fallback user, or null for invalid input.
 */
export function getUserByIdOrHandle(authorId, fallback = {}) {
  if (authorId) {
    const byId = findUserById(authorId);
    if (byId) return byId;
  }

  const handle = fallback?.handle ?? fallback?.author?.handle ?? fallback?.createdBy?.handle;
  if (handle) {
    return getUserByHandle(handle, fallback);
  }

  return null;
}

/**
 * Alias for user lookup by handle.
 *
 * @param {string} handle - User handle candidate.
 * @param {Object} fallbackUser - Fallback user fields.
 * @returns {Object|null} Canonical or fallback user.
 */
export function findUserByHandle(handle, fallbackUser) {
  return getUserByHandle(handle, fallbackUser);
}

/**
 * Finds a registered user by canonical id.
 *
 * @param {string|number} id - User id candidate.
 * @returns {Object|null} Matching user or null.
 */
export function findUserById(id) {
  if (!id) return null;
  return getAllUsers().find((user) => user.id === String(id)) ?? null;
}

/**
 * Checks whether a handle exists in the registered user dataset.
 *
 * @param {string} handle - User handle candidate.
 * @returns {boolean} True when the handle is registered.
 */
export function hasUserHandle(handle) {
  const normalizedHandle = normalizeUserHandle(handle);
  if (!normalizedHandle) {
    return false;
  }

  return (
    Object.prototype.hasOwnProperty.call(USER_DATASET, normalizedHandle) ||
    Object.prototype.hasOwnProperty.call(USER_DATASET, normalizedHandle.replace(/^@/, ""))
  );
}

/**
 * Alias for registered user existence checks.
 *
 * @param {string} handle - User handle candidate.
 * @returns {boolean} True when the handle is registered.
 */
export function userExists(handle) {
  return hasUserHandle(handle);
}

/**
 * Creates a normalized user reference handle.
 *
 * @param {string} handle - User handle candidate.
 * @returns {string|null} Normalized handle or null.
 */
export function createUserRef(handle) {
  return normalizeUserHandle(handle);
}
