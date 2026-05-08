import { parseRouteTextToken, buildRouteTextToken } from "@/application/navigation/textTokens";
import { normalizeProfileHandle } from "@/repositories/profile/normalizers";
import { getForoByRouteOrId } from "@/features/forums/repositories";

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
 * Resolves a forum from raw, decoded, or slugified route candidates.
 *
 * @param {*} value - Forum route candidate.
 * @returns {Object|null} Matching forum or null.
 */
function resolveForumFromCandidate(value) {
  const raw = String(value ?? "").trim();
  const normalizedText = toNormalizedText(value);
  const slugCandidate = buildForumSlug(normalizedText || raw);
  const candidateList = [raw, normalizedText, slugCandidate].filter(Boolean);

  for (const candidate of candidateList) {
    const resolvedForum = getForoByRouteOrId(candidate);
    if (resolvedForum) return resolvedForum;
  }

  return null;
}

/**
 * Normalizes a forum route scope.
 *
 * Registered forums resolve to their canonical `routeId`; otherwise the value is
 * slugified so direct route input can still become a stable forum segment.
 *
 * @param {*} value - Forum scope candidate.
 * @returns {string|null} Normalized forum scope segment.
 */
export function normalizeForumScope(value) {
  const resolvedForum = resolveForumFromCandidate(value);
  if (resolvedForum?.routeId) {
    return String(resolvedForum.routeId).toLowerCase();
  }

  const normalizedText = toNormalizedText(value);
  return buildForumSlug(normalizedText);
}

/**
 * Normalizes a profile handle route scope.
 *
 * @param {*} value - Handle scope candidate.
 * @returns {string|null} Normalized profile handle or null.
 */
export function normalizeHandleScope(value) {
  return normalizeProfileHandle(value);
}

/**
 * Parses a scoped route segment into handle or forum scope context.
 *
 * @param {string} scopeParam - Scope route segment.
 * @returns {Object|null} Parsed scope context or null.
 */
export function parseScopeSegment(scopeParam) {
  const decodedScope = toNormalizedText(scopeParam);
  if (!decodedScope) return null;

  if (decodedScope.startsWith("@")) {
    const handle = normalizeHandleScope(decodedScope);
    if (!handle) return null;
    return {
      scopeType: "handle",
      scopeSegment: handle,
      handle,
    };
  }

  const forum = resolveForumFromCandidate(decodedScope);
  const forumScope = normalizeForumScope(decodedScope);
  if (!forumScope) return null;

  return {
    scopeType: "forum",
    scopeSegment: forumScope,
    forum,
  };
}

