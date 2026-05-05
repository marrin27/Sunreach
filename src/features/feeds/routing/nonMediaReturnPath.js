import FeedRouteService from "@/features/feeds/routing/feedRouteService";
import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/routing/nextNavigationContract";
import { logFeedDebug } from "./feedDebug";
import { parseScopeSegment } from "@/application/routing/scopeContext";

function resolveRouteContextFromScope(scope) {
  const parsedScope = parseScopeSegment(scope);
  if (!parsedScope) return null;
  if (parsedScope.scopeType === "handle") {
    return { handle: parsedScope.handle, scopeType: "handle" };
  }
  return { forum: parsedScope.scopeSegment, scopeType: "forum" };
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
