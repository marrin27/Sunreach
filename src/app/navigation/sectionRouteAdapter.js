import { matchPath } from "react-router-dom";
import { APP_ROUTES, ROUTE_SECTION_IDS, SECTION_PATHS } from "./routes.config";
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

const SECTION_ROOT_ROUTES = APP_ROUTES.filter((route) => route.isSectionRoot);

const ROUTE_KEY_BY_SECTION = SECTION_ROOT_ROUTES.reduce((acc, route) => {
  if (route.routeKey) {
    acc[route.sectionId] = route.routeKey;
  }
  return acc;
}, {});

export function getSectionFromPath(pathname) {
  const normalizedPath = normalizeAppPath(pathname);

  for (const route of APP_ROUTES) {
    if (matchPath({ path: route.path, end: false }, normalizedPath)) {
      return route.sectionId;
    }
  }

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

  return {
    sectionId,
    routeKey: ROUTE_KEY_BY_SECTION[sectionId] ?? "home",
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
