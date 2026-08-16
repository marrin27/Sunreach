import { getForumByRouteId } from "@/features/forums/repositories";
import { normalizeUserHandle } from "@/features/user/repositories";
import FeedRouteService from "@/application/navigation/bridges/feed/feedRouteService";
import { normalizeForumScope } from "@/application/navigation/scopes";
/**
 * Resolves normalized forum scope from supported entity metadata shapes.
 *
 * @param {Object} [entity={}] - Feed entity candidate.
 * @returns {string|null} Forum scope segment or null.
 */
function normalizeEntityForumScope(entity = {}) {
  return (
    normalizeForumScope(entity?.forumId) ??
    normalizeForumScope(entity?.forum?.id) ??
    normalizeForumScope(entity?.forumName) ??
    normalizeForumScope(entity?.forumTitle) ??
    normalizeForumScope(entity?.forum?.title) ??
    normalizeForumScope(entity?.forum?.routeId) ??
    null
  );
}

/**
 * Resolves normalized author handle from a feed entity.
 *
 * @param {Object} [entity={}] - Feed entity candidate.
 * @returns {string|null} Normalized handle or null.
 */
function normalizeEntityHandle(entity = {}) {
  return normalizeUserHandle(entity?.handle ?? entity?.createdBy?.handle ?? null);
}

/**
 * Converts app-router scope context into feed route context.
 *
 * @param {Object|null} scopeContext - Scope context from app-router route params.
 * @returns {Object|null} Feed route context.
 */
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

/**
 * Resolves a scoped route param into profile or forum context.
 *
 * The caller already knows which scope type to expect from the route pattern
 * that matched (`/u/:handle` vs `/f/:forumId`), so this takes an explicit
 * `scopeType` instead of guessing from the segment's content — handle
 * normalization accepts almost any non-empty string, so it can't reliably
 * tell a profile handle apart from a forum slug on its own.
 *
 * @param {string} scopeParam - Scope route segment.
 * @param {"profile"|"forum"} [scopeType="profile"] - Expected scope type for this route.
 * @returns {Object|null} Resolved scope context.
 */
export function resolveScopeContext(scopeParam, scopeType = "profile") {
  if (scopeType === "forum") {
    const normalizedForumScope = normalizeForumScope(scopeParam);
    if (!normalizedForumScope) return null;

    const forum = getForumByRouteId(normalizedForumScope);
    if (!forum) return null;

    return {
      scopeType: "forum",
      scopeSegment: normalizedForumScope,
      forum,
    };
  }

  const normalizedHandle = normalizeUserHandle(scopeParam);
  if (!normalizedHandle) return null;

  return {
    scopeType: "profile",
    scopeSegment: normalizedHandle,
    handle: normalizedHandle,
  };
}

/**
 * Checks whether a feed entity belongs inside a resolved scope.
 *
 * @param {Object|null} scopeContext - Resolved profile/forum scope context.
 * @param {Object} entity - Feed entity candidate.
 * @returns {boolean} True when the entity belongs to the scope.
 */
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

/**
 * Builds a scoped detail path for a feed entity.
 *
 * @param {Object} scopeContext - Resolved profile/forum scope context.
 * @param {string} entityType - Feed entity type.
 * @param {string|number} entityId - Feed entity id.
 * @returns {string|null} Scoped detail route or null.
 */
export function buildScopedEntityDetailPath(scopeContext, entityType, entityId) {
  const routeContext = toRouteContext(scopeContext);
  return FeedRouteService.buildDetailPath({
    entityType,
    entityId,
    routeContext,
  });
}

/**
 * Builds the path used when returning from scoped detail.
 *
 * Returns null when the unified owner-scoped route cannot be built.
 *
 * @param {Object} scopeContext - Resolved profile/forum scope context.
 * @param {string} entityType - Feed entity type.
 * @param {string|number} entityId - Feed entity id.
 * @returns {string|null} Unified detail path.
 */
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
