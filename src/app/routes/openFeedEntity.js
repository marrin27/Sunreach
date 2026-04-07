/**
 * @file Helper de navegación de aplicación: openFeedEntity.
 */
import { buildFeedEntityPath, buildFeedMediaViewerPath } from "./feedRouteHelpers";
import { buildPathWithQuery } from "../../shared/navigation/nextNavigationContract";

function logOpenFeedEntityDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][open-feed-entity] " + step, payload);
}

function isMediaRoute(pathname = "", search = "") {
  return pathname.includes("/video/") || pathname.includes("/photo/") || search.includes("media=");
}

/**
 * Resuelve el contexto de scope (handle/forum) para un feed.
 *
 * Regla de decisión (en orden de precedencia):
 * 1. Si hay routeContext explícito, usarlo (ej: navegación imperativa con contexto)
 * 2. Si el feed es forumOnly → SIEMPRE usar forum como scope (aunque hay handle)
 * 3. Si hay handle → usar handle como scope
 * 4. Si solo hay forum → usar forum como scope
 * 5. Si ninguno → no hay scope
 *
 * Objetivo: Evitar que feeds exclusivos de foro usen handle de autor,
 * lo que causaría rutas incorrectas tipo /@juan/news/123 en lugar de /mi-foro/news/123
 */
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

  if (handle) {
    return {
      handle,
      forum,
      scopeType: "handle",
    };
  }

  if (forum) {
    return {
      handle,
      forum,
      scopeType: "forum",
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
