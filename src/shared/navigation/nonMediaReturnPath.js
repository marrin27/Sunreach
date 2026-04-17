import { buildFeedEntityPath, parseDetailRoute } from "../../app/routes/feedRouteHelpers";
import { buildPathWithQuery, resolveSafeReturnPath } from "./nextNavigationContract";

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
  const safeCandidatePath = resolveSafeReturnPath(candidatePath, "");
  if (!safeCandidatePath) {
    return resolveSafeReturnPath("", fallbackPath);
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
    return resolveSafeReturnPath(detailPath, fallbackPath);
  }

  if (hasMediaQuery) {
    return buildPathWithQuery(safeCandidatePath, {
      media: null,
      returnTo: null,
      nonMediaReturnTo: null,
    });
  }

  return safeCandidatePath;
}

