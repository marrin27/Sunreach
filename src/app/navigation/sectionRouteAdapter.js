import { matchPath } from "react-router-dom";
import {
  APP_ROUTES,
  ROUTE_SECTION_IDS,
  SECTION_PATHS,
} from "./routes.config";
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../shared/data/profiles";

export function resolveRouteFromPath(pathname) {
  const normalizedPath = pathname === "/" ? "/home" : pathname;

  const trendMatch = matchPath("/explorar/trend/:id", normalizedPath);
  if (trendMatch?.params?.id) {
    return {
      sectionId: ROUTE_SECTION_IDS.EXPLORAR,
      path: normalizedPath,
      routeKey: `trend-${trendMatch.params.id}`,
      viewId: `trend-${trendMatch.params.id}`,
      params: { id: trendMatch.params.id },
    };
  }

  const profileMatch = matchPath("/perfil/:handle", normalizedPath);
  if (profileMatch?.params?.handle) {
    const handle = normalizeProfileHandle(
      profileMatch.params.handle,
      CURRENT_PROFILE_HANDLE
    );
    return {
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      path: `/perfil/${handle}`,
      routeKey: `profile:${handle}`,
      viewId: `profile:${handle}`,
      params: { handle },
    };
  }

  const staticMatch = APP_ROUTES.find((route) => route.path === normalizedPath);
  if (staticMatch) {
    return {
      sectionId: staticMatch.sectionId,
      path: staticMatch.path,
      routeKey: staticMatch.viewId,
      viewId: staticMatch.viewId,
      params: {},
    };
  }

  return {
    sectionId: ROUTE_SECTION_IDS.HOME,
    path: "/home",
    routeKey: "home",
    viewId: "home",
    params: {},
  };
}

export function getPathFromSection(sectionId, options = {}) {
  if (sectionId === ROUTE_SECTION_IDS.PERFIL) {
    const handle = normalizeProfileHandle(
      options.profileHandle ?? CURRENT_PROFILE_HANDLE,
      CURRENT_PROFILE_HANDLE
    );
    return `/perfil/${handle}`;
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return `/explorar/trend/${options.trendId}`;
  }

  return SECTION_PATHS[sectionId] ?? "/home";
}

export function sectionFromRoute(routeInfo) {
  return routeInfo?.sectionId ?? ROUTE_SECTION_IDS.HOME;
}
