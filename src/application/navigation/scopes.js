import { parseRouteTextToken, buildRouteTextToken } from "@/application/routing/textTokens";
import { normalizeUserHandle } from "@/features/user/repositories/normalizers";
import { getForumByRouteOrId } from "@/features/forums/repositories";

/**
 * Decodes a route text token into normalized display text.
 *
 * @param {*} value - Route token candidate.
 * @returns {string} Decoded and trimmed text.
 */
function toNormalizedText(value) {
  return parseRouteTextToken(String(value ?? "")).trim();
}

/**
 * Builds a forum slug compatible with forum route ids.
 *
 * @param {*} value - Forum title/id candidate.
 * @returns {string|null} Forum slug or null.
 */
function buildForumSlug(value) {
  const token = buildRouteTextToken(value, {
    lowercase: true,
    normalizeDiacritics: true,
    stripInvalidChars: true,
  });

  return token ? token.replace(/\+/g, "-") : null;
}

/**
 * Normalizes a forum route scope.
 *
 * Accepts ONLY forum ID or routeSlug.
 * No text-based guessing - callers must pass canonical forum identifier.
 *
 * @param {*} value - Forum scope candidate (forum ID or routeSlug).
 * @returns {string|null} Normalized forum scope segment.
 */
export function normalizeForumScope(value) {
  if (!value) return null;

  const candidate = String(value).trim().toLowerCase();
  if (!candidate) return null;

  const resolvedForum = getForumByRouteOrId(candidate);
  if (resolvedForum?.routeId) {
    return String(resolvedForum.routeId).toLowerCase();
  }

  return buildForumSlug(candidate);
}

/**
 * Normalizes a profile handle route scope.
 *
 * @param {*} value - Handle scope candidate.
 * @returns {string|null} Normalized profile handle or null.
 */
export function normalizeHandleScope(value) {
  return normalizeUserHandle(value);
}