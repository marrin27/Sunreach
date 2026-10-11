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
 * Resolves a user by handle with explicit fallback control.
 *
 * Registered users win. Unknown handles return null unless `allowFallback` is true.
 *
 * @param {string} handle - User handle candidate.
 * @param {Object} [options={}] - Options.
 * @param {boolean} [options.allowFallback=false] - Whether to return a fallback user for unknown handles.
 * @param {Object} [options.fallbackUser={}] - Fallback fields for unknown handles (used when allowFallback=true).
 * @returns {Object|null} Canonical user, fallback user (if allowed), or null.
 */
export function resolveUserByHandle(handle, options = {}) {
  const { allowFallback = false, fallbackUser = {} } = options;
  const safeFallback = fallbackUser && typeof fallbackUser === "object" ? fallbackUser : {};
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

  if (allowFallback) {
    return normalizeUserShape(buildFallbackUser(normalizedHandle, safeFallback));
  }

  return null;
}

/**
 * @deprecated Use resolveUserByHandle(handle, { allowFallback: true, fallbackUser }) instead.
 */
export function getUserByHandle(handle, fallbackUser = {}) {
  return resolveUserByHandle(handle, { allowFallback: true, fallbackUser });
}

/**
 * Hydrates display identity fields for a user-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing a user handle.
 * @returns {Object} Display identity and profile fields resolved from the canonical user dataset.
 */
export function hydrateUserEntry(entry = {}) {
  return hydrateUserEntryWithResolver(entry, (handle, fallback) =>
    resolveUserByHandle(handle, { allowFallback: true, fallbackUser: fallback })
  );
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
    return resolveUserByHandle(handle, { allowFallback: true, fallbackUser: fallback });
  }

  return null;
}

/**
 * @deprecated Use resolveUserByHandle instead.
 */
export function findUserByHandle(handle, fallbackUser) {
  return resolveUserByHandle(handle, { allowFallback: true, fallbackUser });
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
 * @deprecated Use hasUserHandle instead.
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