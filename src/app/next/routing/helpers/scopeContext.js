import { parseRouteTextToken, buildRouteTextToken } from "../../navigation/routeText";
import { normalizeProfileHandle } from "../../../../shared/repositories/profile/normalizers";
import { getForoByRouteOrId } from "../../../../features/forums/repositories/forum";

function toNormalizedText(value) {
  return parseRouteTextToken(String(value ?? "")).trim();
}

function buildForumSlug(value) {
  const token = buildRouteTextToken(value, {
    lowercase: true,
    normalizeDiacritics: true,
    stripInvalidChars: true,
  });

  return token ? token.replace(/\+/g, "-") : null;
}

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

export function normalizeForumScope(value) {
  const resolvedForum = resolveForumFromCandidate(value);
  if (resolvedForum?.routeId) {
    return String(resolvedForum.routeId).toLowerCase();
  }

  const normalizedText = toNormalizedText(value);
  return buildForumSlug(normalizedText);
}

export function normalizeHandleScope(value) {
  return normalizeProfileHandle(value);
}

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

