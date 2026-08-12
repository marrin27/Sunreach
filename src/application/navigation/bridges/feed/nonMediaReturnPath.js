import FeedRouteService from "./feedRouteService";
import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/routing/query";

/**
 * Resolves the entity id from a parsed feed route.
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
 * @param {string} [config.entityType="news"] - Feed entity type.
 * @param {string|number|null} [config.entityId=null] - Feed entity id.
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

  const parsedRoute = FeedRouteService.parseDetailPath(safeCandidatePath);
  const hasMediaSegment =
    safeCandidatePath.includes("/photo/") || safeCandidatePath.includes("/video/");
  const hasMediaQuery = safeCandidatePath.includes("?media=");

  if (hasMediaSegment) {
    const routeEntityType = parsedRoute?.type ?? entityType;
    const routeEntityId = resolveEntityIdFromRoute(parsedRoute, entityId);
    const detailPath =
      parsedRoute?.params?.scope && parsedRoute?.params?.ownerSlug && parsedRoute?.params?.publicId
        ? `/${parsedRoute.params.scope}/${parsedRoute.params.ownerSlug}/${routeEntityType}/${parsedRoute.params.publicId}`
        : FeedRouteService.buildDetailPath({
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
