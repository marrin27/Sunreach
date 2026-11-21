import { getForumByRouteId } from "@/features/forums/repositories";
import { normalizeUserHandle } from "@/features/user/repositories";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { normalizeForumScope } from "@/application/navigation/scopes";

/**
 * Resolves normalized forum scope from entity's container.
 *
 * Entity must have container.forum with id or routeId.
 * Also checks entity.forumId, entity.forum?.routeId, entity.forum?.id for backward compat.
 * No fallback chain - single property lookup.
 *
 * @param {Object} [entity={}] - Post entity with container info.
 * @returns {string|null} Forum scope segment or null.
 */
function normalizeEntityForumScope(entity = {}) {
  if (entity?.container?.type === "forum" && entity.container.id) {
    return normalizeForumScope(entity.container.id);
  }
  // Also check direct forumId properties for backward compatibility
  const forumId = entity?.forumId ?? entity?.forum?.routeId ?? entity?.forum?.id;
  if (forumId) {
    return normalizeForumScope(forumId);
  }
  return null;
}

/**
 * Resolves normalized author handle from a post entity.
 *
 * @param {Object} [entity={}] - Post entity candidate.
 * @returns {string|null} Normalized handle or null.
 */
function normalizeEntityHandle(entity = {}) {
  return normalizeUserHandle(entity?.handle ?? entity?.createdBy?.handle ?? null);
}

/**
 * Converts app-router scope context into post route context.
 *
 * @param {Object|null} scopeContext - Scope context from app-router route params.
 * @returns {Object|null} Post route context.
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
 * `scopeType` instead of guessing from the segment's content.
 *
 * @param {string} scopeParam - Scope route segment.
 * @param {"profile"|"forum"} [scopeType="profile"] - Expected scope type for this route.
 * @returns {Object|null} Resolved scope context.
 */
export function resolveScopeContext(scopeParam, scopeType = "profile") {
  if (scopeType === "forum") {
    const normalizedForumScope = normalizeForumScope(scopeParam);
    if (!normalizedForumScope) return null;

    // Cold navigation (direct link) happens before any forum was loaded, so an
    // unresolved forum keeps the route slug and the Forums page loads it from
    // `GET /forums/{idOrSlug}`.
    const forum =
      getForumByRouteId(normalizedForumScope) ?? {
        id: normalizedForumScope,
        routeId: normalizedForumScope,
      };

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
 * Checks whether a post entity belongs inside a resolved scope.
 *
 * @param {Object|null} scopeContext - Resolved profile/forum scope context.
 * @param {Object} entity - Post entity candidate.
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
 * Builds a scoped detail path for a post entity.
 *
 * @param {Object} scopeContext - Resolved profile/forum scope context.
 * @param {string} entityType - Post entity type.
 * @param {string|number} entityId - Post entity id.
 * @returns {string|null} Scoped detail route or null.
 */
export function buildScopedEntityDetailPath(scopeContext, entityType, entityId) {
  const routeContext = toRouteContext(scopeContext);
  return PostRouteService.buildDetailPath({
    entityType,
    entityId,
    routeContext,
  });
}

/**
 * Builds the path used when returning from scoped detail.
 *
 * Scoped routes always return to scoped list view.
 * No non-scoped fallback - caller must handle missing path.
 *
 * @param {Object} scopeContext - Resolved profile/forum scope context.
 * @param {string} entityType - Post entity type.
 * @param {string|number} entityId - Post entity id.
 * @returns {string|null} Unified detail path or null if scope cannot be built.
 */
export function buildScopedDetailBackPath(scopeContext, entityType, entityId) {
  return buildScopedEntityDetailPath(scopeContext, entityType, entityId);
}