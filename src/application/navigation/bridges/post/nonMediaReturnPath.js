import PostRouteService from "./postRouteService";
import {
  buildPathWithQuery,
  resolveSafeReturnPath,
} from "@/application/routing/query";
import { isMediaPath, isLegacyMediaQuery } from "@/application/routing/contracts/routeContracts";

/**
 * Resolves the entity id from a parsed post route.
 *
 * @param {Object|null} parsedRoute - Parsed detail route.
 * @param {string|number|null} fallbackEntityId - Fallback entity id.
 * @returns {string|number|null} Resolved route entity id.
 */
function resolveEntityIdFromRoute(parsedRoute, fallbackEntityId) {
  return (
    parsedRoute?.params?.newsId ??
    parsedRoute?.params?.opinionId ??
    fallbackEntityId ??
    null
  );
}

/**
 * Sanitizes a return path so media routes close back to non-media detail routes.
 *
 * Media viewers are opened from unified path-based media routes. This helper
 * strips media state while preserving the unified detail context and rejecting
 * unsafe return paths.
 *
 * @param {Object} config - Return path config.
 * @param {string} config.candidatePath - Return path candidate.
 * @param {string|null} [config.secondaryCandidatePath=null] - Fallback candidate tried when
 *   candidatePath is missing or unsafe, before falling back to fallbackPath.
 * @param {string} [config.fallbackPath=""] - Fallback route.
 * @param {string} [config.entityType="news"] - Post entity type.
 * @param {string|number|null} [config.entityId=null] - Post entity id.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @returns {string} Safe non-media return path.
 */
export function sanitizeNonMediaReturnPath({
  candidatePath,
  secondaryCandidatePath = null,
  fallbackPath = "",
  entityType = "news",
  entityId = null,
  routeContext = null,
} = {}) {
  const safeCandidatePath = resolveSafeReturnPath(candidatePath, "");
  if (!safeCandidatePath) {
    if (secondaryCandidatePath) {
      return sanitizeNonMediaReturnPath({
        candidatePath: secondaryCandidatePath,
        fallbackPath,
        entityType,
        entityId,
        routeContext,
      });
    }
    return resolveSafeReturnPath("", fallbackPath);
  }

  const parsedRoute = PostRouteService.parseDetailPath(safeCandidatePath);
  const hasMediaSegment = isMediaPath(safeCandidatePath);
  const hasMediaQuery = isLegacyMediaQuery(safeCandidatePath);

  if (hasMediaSegment) {
    const routeEntityType = parsedRoute?.type ?? entityType;
    const routeEntityId = resolveEntityIdFromRoute(parsedRoute, entityId);
    const detailPath =
      parsedRoute?.params?.scope && parsedRoute?.params?.ownerSlug && parsedRoute?.params?.publicId
        ? `/${parsedRoute.params.scope}/${parsedRoute.params.ownerSlug}/${routeEntityType}/${parsedRoute.params.publicId}`
        : PostRouteService.buildDetailPath({
            entityType: routeEntityType,
            entityId: routeEntityId,
            routeContext,
          });
    const resolvedPath = resolveSafeReturnPath(detailPath, fallbackPath);
    return resolvedPath;
  }

  if (hasMediaQuery) {
    const cleanedPath = buildPathWithQuery(safeCandidatePath, {
      media: null,
      returnTo: null,
      nonMediaReturnTo: null,
    });
    return cleanedPath;
  }

  return safeCandidatePath;
}
