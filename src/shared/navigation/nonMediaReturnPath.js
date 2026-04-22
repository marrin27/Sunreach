import { buildFeedEntityPath, parseDetailRoute } from "../routing/helpers/feedRouteHelpers";
import { buildPathWithQuery, resolveSafeReturnPath } from "./nextNavigationContract";
import { logFeedDebug } from "./feedDebug";

function resolveRouteContextFromScope(scope) {
  if (!scope) return null;
  const decodedScope = decodeURIComponent(String(scope));
  if (!decodedScope) return null;
  if (decodedScope.startsWith("@")) {
    return { handle: decodedScope, scopeType: "handle" };
  }
  return { forum: decodedScope, scopeType: "forum" };
}

function resolveEntityIdFromRoute(parsedRoute, fallbackEntityId) {
  return (
    parsedRoute?.params?.newsId ??
    parsedRoute?.params?.opinionId ??
    fallbackEntityId ??
    null
  );
}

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

  const parsedRoute = parseDetailRoute(safeCandidatePath);
  const hasMediaSegment =
    safeCandidatePath.includes("/photo/") || safeCandidatePath.includes("/video/");
  const hasMediaQuery = safeCandidatePath.includes("?media=");

  if (hasMediaSegment) {
    const routeEntityType = parsedRoute?.type ?? entityType;
    const routeEntityId = resolveEntityIdFromRoute(parsedRoute, entityId);
    const scopedRouteContext =
      resolveRouteContextFromScope(parsedRoute?.params?.scope) ?? routeContext;
    const detailPath = buildFeedEntityPath(
      routeEntityType,
      routeEntityId,
      scopedRouteContext
    );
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
