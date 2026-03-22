/**
 * @file Helper de navegación de aplicación: openFeedEntity.
 */
import { buildFeedEntityPath, buildFeedMediaViewerPath } from "../routes/feedRouteHelpers";

function logOpenFeedEntityDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][open-feed-entity] " + step, payload);
}

function isMediaRoute(pathname = "", search = "") {
  return pathname.includes("/video/") || pathname.includes("/photo/") || search.includes("media=");
}

function deriveRouteContext(type, entity = null, routeContext = null) {
  if (routeContext) return routeContext;

  if (type !== "news" && type !== "opinion") {
    return null;
  }

  const forum = entity?.forumName ?? entity?.forumTitle ?? entity?.forum?.title ?? null;
  const isForumScoped = Boolean(entity?.forumOnly);
  const handle = entity?.handle ?? entity?.createdBy?.handle ?? null;

  if (isForumScoped && forum) {
    return {
      forum,
      handle,
      scopeType: "forum",
    };
  }

  if (handle || forum) {
    return {
      handle,
      forum,
      scopeType: handle ? "handle" : "forum",
    };
  }

  return null;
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
  const resolvedRouteContext = deriveRouteContext(type, entity, routeContext);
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

  logOpenFeedEntityDebug("navigate", {
    type,
    id,
    routeContext,
    resolvedRouteContext,
    targetPath,
    nextState,
  });

  navigate(targetPath, {
    state: nextState,
  });
}
