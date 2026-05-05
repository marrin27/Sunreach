import { PROFILE_LIMITS } from "./profileLimits";

/**
 * Profile data transformation and normalization utilities.
 * 
 * Ensures profile properties (handles, IDs, etc.) conform to application requirements:
 * - Standardized format (lowercase, @ prefix)
 * - Length constraints applied
 * - Fallback resolution when primary value is invalid
 * 
 * Used throughout the application to ensure consistent profile references.
 */

/**
 * Normalizes a user profile handle to standard format.
 * 
 * Applies transformations:
 * 1. Accepts handle with or without @ prefix
 * 2. Converts to lowercase
 * 3. Applies length constraints
 * 4. Returns with @ prefix
 * 5. Falls back to fallbackId if handle is invalid
 * 
 * @param {string} [handle] - User handle to normalize
 * @param {string} [fallbackId] - Fallback ID if handle is invalid
 * @returns {string|null} Normalized handle with @ prefix, or null if both invalid
 * @example
 * normalizeProfileHandle('@Username') // => '@username'
 * normalizeProfileHandle('Username') // => '@username'
 * normalizeProfileHandle('', 'user123') // => '@user123'
 * normalizeProfileHandle(null, null) // => null
 */
export function normalizeProfileHandle(handle, fallbackId) {
  const base =
    typeof handle === "string" && handle.trim()
      ? handle.trim()
      : typeof fallbackId === "string" && fallbackId.trim()
        ? fallbackId.trim()
        : "";

  if (!base) {
    return null;
  }

  const sanitized = base.startsWith("@") ? base.slice(1) : base;
  const normalized = sanitized.toLowerCase();
  const truncated = normalized.slice(0, Math.max(0, PROFILE_LIMITS.handleMaxLength - 1));
  return `@${truncated}`;
}
