/**
 * @file Helper de navegación de aplicación: openFeedEntity.
 */
import { buildFeedEntityPath, buildFeedMediaViewerPath } from "./feedRouteHelpers";
import { buildPathWithQuery } from "../../shared/navigation/nextNavigationContract";
import { resolveFeedRouteContext } from "../../shared/navigation/feedRouteContext";

function logOpenFeedEntityDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][open-feed-entity] " + step, payload);
}

function isMediaRoute(pathname = "", search = "") {
  return pathname.includes("/video/") || pathname.includes("/photo/") || search.includes("media=");
}

export default function openFeedEntity({
  navigate,
  location,
  type,
  id,
  entity = null,
  origin,
  routeContext = null,
  mediaId = null,
  mediaType = "photo",
}) {
  const resolvedRouteContext = resolveFeedRouteContext({
    entityType: type,
    entity,
    routeContext,
  });
  const basePath = buildFeedEntityPath(type, id, resolvedRouteContext);
  if (!basePath) return;

  const targetPath = mediaId ? buildFeedMediaViewerPath(basePath, mediaId, mediaType) : basePath;

  const currentPath = `${location.pathname}${location.search ?? ""}`;
  const nonMediaReturnTo = isMediaRoute(location.pathname, location.search ?? "")
    ? location.state?.nonMediaReturnTo ?? location.state?.returnTo ?? null
    : currentPath;

  const nextState = {
    origin: origin ?? null,
    returnTo: currentPath,
    nonMediaReturnTo,
    feedEntity: entity ?? null,
  };

  const targetPathWithQuery = buildPathWithQuery(targetPath, {
    returnTo: currentPath,
    nonMediaReturnTo: nonMediaReturnTo ?? currentPath,
  });

  logOpenFeedEntityDebug("navigate", {
    type,
    id,
    routeContext,
    resolvedRouteContext,
    targetPath: targetPathWithQuery,
    nextState,
  });

  navigate(targetPathWithQuery, {
    state: nextState,
  });
}
