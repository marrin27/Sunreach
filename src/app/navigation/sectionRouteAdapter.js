import { matchPath } from "react-router-dom";
import {
  ROUTE_SECTION_IDS,
  SECTION_PATHS,
} from "./routes.config";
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

  const trendMatch = matchPath("/explorar/trend/:trendId", normalizedPath);
  if (trendMatch?.params?.trendId) {
    const trendId = trendMatch.params.trendId;
    return {
      sectionId: ROUTE_SECTION_IDS.EXPLORAR,
      routeKey: `trend-${trendId}`,
      params: { trendId },
      path: normalizedPath,
    };
  }

  const profileMatch = matchPath("/perfil/:handle", normalizedPath);
  if (profileMatch?.params?.handle) {
    const handle = normalizeProfileHandle(
      profileMatch.params.handle,
      CURRENT_PROFILE_HANDLE,
    );
    return {
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: `profile:${handle}`,
      params: { handle },
      path: `/perfil/${handle}`,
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
    return `/perfil/${handle}`;
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return `/explorar/trend/${options.trendId}`;
  }

  return SECTION_PATHS[sectionId] ?? "/home";
}
