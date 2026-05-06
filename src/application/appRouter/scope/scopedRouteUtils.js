import { getForoByRouteId } from "@/features/forums/repositories";
import { normalizeProfileHandle } from "@/repositories/profile/normalizers";
import { hasProfileHandle } from "@/repositories/profile/selectors";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";
import { normalizeForumScope, parseScopeSegment } from "@/application/navigation/scopes";
import {
  normalizeReservedScopeSegment,
  resolveReservedScopePath,
  resolveReservedScopeTabPath,
} from "@/application/navigation/reservedScopes";

/**
 * Normalizes a forum scope segment with reserved-scope fallback.
 *
 * @param {*} value - Scope candidate.
 * @returns {string|null} Forum or reserved scope segment.
 */
function normalizeForumScopeSegment(value) {
  return normalizeForumScope(value) ?? normalizeReservedScopeSegment(value);
}

/**
 * Resolves normalized forum scope from supported entity metadata shapes.
 *
 * @param {Object} [entity={}] - Feed entity candidate.
 * @returns {string|null} Forum scope segment or null.
 */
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

/**
 * Resolves normalized author handle from a feed entity.
 *
 * @param {Object} [entity={}] - Feed entity candidate.
 * @returns {string|null} Normalized handle or null.
 */
function normalizeEntityHandle(entity = {}) {
  return normalizeProfileHandle(entity?.handle ?? entity?.createdBy?.handle ?? null);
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
 * Profile scopes must reference registered handles. Forum scopes must resolve to
 * existing forums, preventing scoped catch-all routes from stealing reserved app
 * paths or invalid entities.
 *
 * @param {string} scopeParam - Scope route segment.
 * @returns {Object|null} Resolved scope context.
 */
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
 * Falls back to an unscoped detail path when a scoped route cannot be built.
 *
 * @param {Object} scopeContext - Resolved profile/forum scope context.
 * @param {string} entityType - Feed entity type.
 * @param {string|number} entityId - Feed entity id.
 * @returns {string|null} Scoped or unscoped detail path.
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
