import FeedRouteService from "@/features/feeds/routing/feedRouteService";
import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/navigation/query";
import { logFeedDebug } from "./feedDebug";
import { parseScopeSegment } from "@/application/navigation/scopes";

/**
 * Converts a parsed scope segment into feed route context.
 *
 * @param {string} scope - Scoped route segment.
 * @returns {Object|null} Handle/forum route context, or null.
 */
function resolveRouteContextFromScope(scope) {
  const parsedScope = parseScopeSegment(scope);
  if (!parsedScope) return null;
  if (parsedScope.scopeType === "handle") {
    return { handle: parsedScope.handle, scopeType: "handle" };
  }
  return { forum: parsedScope.scopeSegment, scopeType: "forum" };
}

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
 * Media viewers may be opened from path-based media routes or legacy `?media=`
 * query routes. This helper strips media state while preserving scoped detail
 * context and rejecting unsafe return paths.
 *
 * @param {Object} config - Return path config.
 * @param {string} config.candidatePath - Return path candidate.
 * @param {string} [config.fallbackPath=""] - Fallback route.
 * @param {string} [config.entityType="news"] - Feed entity type.
 * @param {string|number|null} [config.entityId=null] - Feed entity id.
 * @param {Object|null} [config.routeContext=null] - Explicit route context.
 * @returns {string} Safe non-media return path.
 */
export function sanitizeNonMediaReturnPath({
  candidatePath,
  fallbackPath = "",
  entityType = "news",
  entityId = null,
  routeContext = null,
} = {}) {
  logFeedDebug("non-media-return", "input", {
    candidatePath,
    fallbackPath,
    entityType,
    entityId,
    routeContext,
  });
  const safeCandidatePath = resolveSafeReturnPath(candidatePath, "");
  if (!safeCandidatePath) {
    const fallback = resolveSafeReturnPath("", fallbackPath);
    logFeedDebug("non-media-return", "fallback-invalid-candidate", {
      candidatePath,
      fallback,
    });
    return fallback;
  }

  const parsedRoute = FeedRouteService.parseDetailPath(safeCandidatePath);
  const hasMediaSegment =
    safeCandidatePath.includes("/photo/") || safeCandidatePath.includes("/video/");
  const hasMediaQuery = safeCandidatePath.includes("?media=");

  if (hasMediaSegment) {
    const routeEntityType = parsedRoute?.type ?? entityType;
    const routeEntityId = resolveEntityIdFromRoute(parsedRoute, entityId);
    const scopedRouteContext =
      resolveRouteContextFromScope(parsedRoute?.params?.scope) ?? routeContext;
    const detailPath = FeedRouteService.buildDetailPath({
      entityType: routeEntityType,
      entityId: routeEntityId,
      routeContext: scopedRouteContext,
    });
    const resolvedPath = resolveSafeReturnPath(detailPath, fallbackPath);
    logFeedDebug("non-media-return", "resolved-from-media-segment", {
      safeCandidatePath,
      resolvedPath,
      routeEntityType,
      routeEntityId,
      scopedRouteContext,
    });
    return resolvedPath;
  }

  if (hasMediaQuery) {
    const cleanedPath = buildPathWithQuery(safeCandidatePath, {
      media: null,
      returnTo: null,
      nonMediaReturnTo: null,
    });
    logFeedDebug("non-media-return", "resolved-from-media-query", {
      safeCandidatePath,
      cleanedPath,
    });
    return cleanedPath;
  }

  logFeedDebug("non-media-return", "resolved-as-safe-candidate", {
    safeCandidatePath,
  });
  return safeCandidatePath;
}
