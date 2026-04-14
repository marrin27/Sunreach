import { buildRouteTextToken } from "../../shared/navigation/routeText";
import { buildProfilePath } from "../routes/viewRouteHelpers";
import { getForoByRouteId } from "../../shared/repositories/forum";
import { normalizeProfileHandle } from "../../shared/repositories/profile/normalizers";
import { hasProfileHandle } from "../../shared/repositories/profile/selectors";
import { buildFeedEntityPath } from "../routes/feedRouteHelpers";

function normalizeForumScopeSegment(value) {
  const normalized = buildRouteTextToken(value, {
    lowercase: false,
    normalizeDiacritics: false,
    preserveSlash: false,
  });

  return normalized ? normalized.toLowerCase() : null;
}

function normalizeEntityForumScope(entity = {}) {
  return (
    normalizeForumScopeSegment(entity?.forumId) ??
    normalizeForumScopeSegment(entity?.forum?.id) ??
    normalizeForumScopeSegment(entity?.forumName) ??
    normalizeForumScopeSegment(entity?.forumTitle) ??
    normalizeForumScopeSegment(entity?.forum?.title) ??
    normalizeForumScopeSegment(entity?.forum?.routeId) ??
    null
  );
}

function normalizeEntityHandle(entity = {}) {
  return normalizeProfileHandle(entity?.handle ?? entity?.createdBy?.handle ?? null);
}

function toRouteContext(scopeContext) {
  if (!scopeContext) return null;

  if (scopeContext.scopeType === "profile") {
    return {
      scopeType: "handle",
      handle: scopeContext.handle,
    };
  }

  if (scopeContext.scopeType === "forum") {
    return {
      scopeType: "forum",
      forum: scopeContext.scopeSegment,
    };
  }

  return null;
}

export function resolveScopeContext(scopeParam) {
  const decodedScope = decodeURIComponent(scopeParam ?? "").trim();
  if (!decodedScope) return null;

  if (decodedScope.startsWith("@")) {
    const normalizedHandle = normalizeProfileHandle(decodedScope);
    if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
      return null;
    }

    return {
      scopeType: "profile",
      scopeSegment: normalizedHandle,
      handle: normalizedHandle,
    };
  }

  const normalizedForumScope = normalizeForumScopeSegment(decodedScope);
  if (!normalizedForumScope) return null;

  const forum = getForoByRouteId(normalizedForumScope);
  if (!forum) return null;

  return {
    scopeType: "forum",
    scopeSegment: normalizedForumScope,
    forum,
  };
}

export function isEntityInsideScope(scopeContext, entity) {
  if (!scopeContext || !entity) return false;

  if (scopeContext.scopeType === "profile") {
    return normalizeEntityHandle(entity) === scopeContext.handle;
  }

  if (scopeContext.scopeType === "forum") {
    return normalizeEntityForumScope(entity) === scopeContext.scopeSegment;
  }

  return false;
}

export function buildScopedEntityDetailPath(scopeContext, entityType, entityId) {
  const routeContext = toRouteContext(scopeContext);
  return buildFeedEntityPath(entityType, entityId, routeContext);
}

export function buildScopedDetailBackPath(scopeContext, entityType, entityId) {
  if (scopeContext?.scopeType === "profile") {
    return buildProfilePath(scopeContext.handle);
  }

  if (scopeContext?.scopeType === "forum") {
    return `/forums/${scopeContext.scopeSegment}`;
  }

  return entityType === "opinion"
    ? `/opinion/${encodeURIComponent(entityId)}`
    : `/news/${encodeURIComponent(entityId)}`;
}
