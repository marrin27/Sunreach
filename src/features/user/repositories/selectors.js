import { normalizeUserShape } from "@/contracts/normalizers";
import { buildFallbackUser, hydrateUserEntryWithResolver } from "./hydration";
import { normalizeUserHandle } from "./normalizers";

/**
 * Builds a user from a handle and the identity fields of the entry that
 * references it.
 *
 * There is no local user registry: identity comes from the backend payload
 * carried in `fallbackUser`. Without `allowFallback` there is nothing to
 * resolve and the result is null.
 *
 * @param {string} handle - User handle candidate.
 * @param {Object} [options={}] - Options.
 * @param {boolean} [options.allowFallback=false] - Whether to build a user for the handle.
 * @param {Object} [options.fallbackUser={}] - Identity fields of the referencing entry.
 * @returns {Object|null} Canonical user shape, or null.
 */
export function resolveUserByHandle(handle, options = {}) {
  const { allowFallback = false, fallbackUser = {} } = options;
  const safeFallback = fallbackUser && typeof fallbackUser === "object" ? fallbackUser : {};
  const normalizedHandle = normalizeUserHandle(handle, safeFallback.handle);

  if (!normalizedHandle) {
    return null;
  }

  if (allowFallback) {
    return normalizeUserShape(buildFallbackUser(normalizedHandle, safeFallback));
  }

  return null;
}

/**
 * Hydrates display identity fields for a user-backed entry.
 *
 * @param {Object} [entry={}] - Entry containing a user handle.
 * @returns {Object} Display identity and profile fields resolved from the entry.
 */
export function hydrateUserEntry(entry = {}) {
  return hydrateUserEntryWithResolver(entry, (handle, fallback) =>
    resolveUserByHandle(handle, { allowFallback: true, fallbackUser: fallback })
  );
}

/**
 * Resolves the author of an entry from the identity it carries.
 *
 * Post payloads reference authors by id, but identity fields (handle, display
 * name, avatar) come inline from the backend, so the lookup keys off the
 * `handle` of `fallback`. `authorId` is kept in the signature for call sites
 * that still pass it.
 *
 * @param {string|number|null} [_authorId] - Author id (unused; identity is inline).
 * @param {Object} [fallback={}] - Entry carrying the author identity.
 * @returns {Object|null} User built from the entry, or null for invalid input.
 */
export function getUserByIdOrHandle(_authorId, fallback = {}) {
  const handle = fallback?.handle ?? fallback?.author?.handle ?? fallback?.createdBy?.handle;
  if (handle) {
    return resolveUserByHandle(handle, { allowFallback: true, fallbackUser: fallback });
  }

  return null;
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
