import { getForoByRouteId } from "../../../../features/forums/repositories/forum";
import { normalizeProfileHandle } from "../../../../shared/repositories/profile/normalizers";
import { hasProfileHandle } from "../../../../shared/repositories/profile/selectors";
import { buildFeedEntityPath } from "../helpers/feedRouteHelpers";
import FeedRouteService from "../feedRouteService";
import { normalizeForumScope, parseScopeSegment } from "../helpers/scopeContext";
import {
  normalizeReservedScopeSegment,
  resolveReservedScopePath,
  resolveReservedScopeTabPath,
} from "../helpers/reservedRouteScopes";

function normalizeForumScopeSegment(value) {
  return normalizeForumScope(value) ?? normalizeReservedScopeSegment(value);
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
  const parsedScope = parseScopeSegment(scopeParam);
  if (!parsedScope) return null;

  if (parsedScope.scopeType === "handle") {
    const normalizedHandle = normalizeProfileHandle(parsedScope.handle);
    if (!normalizedHandle) {
      return null;
    }

    if (!hasProfileHandle(normalizedHandle)) {
      return null;
    }

    return {
      scopeType: "profile",
      scopeSegment: normalizedHandle,
      handle: normalizedHandle,
    };
  }

  const normalizedForumScope = normalizeForumScopeSegment(parsedScope.scopeSegment);
  if (!normalizedForumScope) return null;

  const forum = getForoByRouteId(normalizedForumScope);
  if (!forum) return null;

  return {
    scopeType: "forum",
    scopeSegment: normalizedForumScope,
    forum,
  };
}

export { resolveReservedScopePath, resolveReservedScopeTabPath };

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
  const scopedEntityPath = buildScopedEntityDetailPath(scopeContext, entityType, entityId);
  if (scopedEntityPath) {
    return scopedEntityPath;
  }

  return FeedRouteService.buildDetailPath({
    entityType,
    entityId,
  });
}
