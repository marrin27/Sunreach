import {
  ROUTE_SECTION_IDS,
  SECTION_PATHS,
} from "./routes.config";
import {
  buildProfilePath,
  buildTrendPath,
  parseDetailRoute,
} from "./detailRoutes.config";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../shared/data/profiles";

export function normalizeAppPath(pathname) {
  return pathname === "/" ? "/home" : pathname;
}

export function getSectionFromPath(pathname) {
  const normalizedPath = normalizeAppPath(pathname);

  if (normalizedPath.startsWith("/explorar")) return ROUTE_SECTION_IDS.EXPLORAR;
  if (normalizedPath.startsWith("/foros")) return ROUTE_SECTION_IDS.FOROS;
  if (normalizedPath.startsWith("/siguiendo")) return ROUTE_SECTION_IDS.SIGUIENDO;
  if (normalizedPath.startsWith("/historial")) return ROUTE_SECTION_IDS.HISTORIAL;
  if (normalizedPath.startsWith("/notificaciones")) return ROUTE_SECTION_IDS.NOTIFICACIONES;
  if (normalizedPath.startsWith("/listas")) return ROUTE_SECTION_IDS.LISTAS;
  if (normalizedPath.startsWith("/perfil")) return ROUTE_SECTION_IDS.PERFIL;

  return ROUTE_SECTION_IDS.HOME;
}

export function getRouteStateFromPath(pathname) {
  const normalizedPath = normalizeAppPath(pathname);
  const detailRoute = parseDetailRoute(normalizedPath);

  if (detailRoute?.type === "trend" && detailRoute.params.trendId) {
    const trendId = detailRoute.params.trendId;
    return {
      sectionId: ROUTE_SECTION_IDS.EXPLORAR,
      routeKey: `trend-${trendId}`,
      params: { trendId },
      path: buildTrendPath(trendId),
    };
  }

  if (detailRoute?.type === "profile" && detailRoute.params.handle) {
    const handle = normalizeProfileHandle(
      detailRoute.params.handle,
      CURRENT_PROFILE_HANDLE,
    );
    const tab = detailRoute.params.tab ?? null;
    return {
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: `profile:${handle}`,
      params: { handle, ...(tab ? { tab } : {}) },
      path: buildProfilePath(handle, tab),
    };
  }

  if (detailRoute?.type === "post" && detailRoute.params.postId) {
    return {
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: "home",
      params: { postId: detailRoute.params.postId },
      path: detailRoute.path,
    };
  }

  if (detailRoute?.type === "opinion" && detailRoute.params.opinionId) {
    return {
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: "foros",
      params: { opinionId: detailRoute.params.opinionId },
      path: detailRoute.path,
    };
  }

  if (detailRoute?.type === "forum" && detailRoute.params.forumId) {
    return {
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: "foros",
      params: { forumId: detailRoute.params.forumId },
      path: detailRoute.path,
    };
  }

  if (detailRoute?.type === "list" && detailRoute.params.listId) {
    return {
      sectionId: ROUTE_SECTION_IDS.LISTAS,
      routeKey: "lists",
      params: { listId: detailRoute.params.listId },
      path: detailRoute.path,
    };
  }

  const sectionId = getSectionFromPath(normalizedPath);

  const routeKeyBySection = {
    [ROUTE_SECTION_IDS.HOME]: "home",
    [ROUTE_SECTION_IDS.EXPLORAR]: "explore",
    [ROUTE_SECTION_IDS.FOROS]: "foros",
    [ROUTE_SECTION_IDS.SIGUIENDO]: "following",
    [ROUTE_SECTION_IDS.HISTORIAL]: "history",
    [ROUTE_SECTION_IDS.NOTIFICACIONES]: "notifications",
    [ROUTE_SECTION_IDS.LISTAS]: "lists",
  };

  return {
    sectionId,
    routeKey: routeKeyBySection[sectionId] ?? "home",
    params: {},
    path: normalizedPath,
  };
}

export function getPathFromSection(sectionId, options = {}) {
  if (sectionId === ROUTE_SECTION_IDS.PERFIL) {
    const handle = normalizeProfileHandle(
      options.profileHandle ?? CURRENT_PROFILE_HANDLE,
      CURRENT_PROFILE_HANDLE,
    );
    return buildProfilePath(handle, options.profileTab ?? null);
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return buildTrendPath(options.trendId);
  }

  return SECTION_PATHS[sectionId] ?? "/home";
}
