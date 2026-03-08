/** Adapta pathnames a estado de ruta/sección y construye rutas por sección o detalle. */
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../../shared/data/profiles";
import {
  ROUTE_IDS,
  ROUTE_SECTION_IDS,
} from "../config/routes.config";
import {
  buildPath,
  getSectionRootPath,
  parsePath,
  resolveRouteState,
} from "../core/navigationEngine";

function splitPathAndSearch(pathname) {
  const [path = "/", ...searchParts] = String(pathname ?? "").split("?");
  const search = searchParts.length ? `?${searchParts.join("?")}` : "";
  return {
    path: path || "/",
    search,
  };
}

export function normalizeAppPath(pathname) {
  const { path, search } = splitPathAndSearch(pathname);
  const normalizedPath = path === "/" ? "/home" : path;
  return `${normalizedPath}${search}`;
}

export function getSectionFromPath(pathname) {
  return parsePath(normalizeAppPath(pathname))?.sectionId ?? ROUTE_SECTION_IDS.HOME;
}

export function getRouteStateFromPath(pathname, options = {}) {
  const state = resolveRouteState(normalizeAppPath(pathname), {
    detailOrigin: options?.detailOrigin,
  });

  if (!state) return null;

  const { routeId: _routeId, ...legacyState } = state;
  return legacyState;
}

export function getPathFromSection(sectionId, options = {}) {
  if (sectionId === ROUTE_SECTION_IDS.PERFIL) {
    const profileHandle = normalizeProfileHandle(options.profileHandle, CURRENT_PROFILE_HANDLE);
    if (options.profileTab) {
      return buildPath(ROUTE_IDS.PERFIL_TAB, {
        handle: profileHandle,
        tab: options.profileTab,
      });
    }

    return buildPath(ROUTE_IDS.PERFIL, { handle: profileHandle });
  }

  if (sectionId === ROUTE_SECTION_IDS.FOROS && options.tab) {
    return buildPath(ROUTE_IDS.FOROS_TAB, { tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.HISTORIAL && options.tab) {
    return buildPath(ROUTE_IDS.HISTORIAL_TAB, { tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.NOTIFICACIONES && options.tab) {
    return buildPath(ROUTE_IDS.NOTIFICACIONES_TAB, { tab: options.tab });
  }

  if (sectionId === ROUTE_SECTION_IDS.EXPLORAR && options.trendId) {
    return buildPath(ROUTE_IDS.TREND_DETAIL, { trendId: options.trendId });
  }

  if (sectionId === ROUTE_SECTION_IDS.LISTAS && options.listId) {
    return buildPath(ROUTE_IDS.LIST_DETAIL, { listId: options.listId });
  }

  return getSectionRootPath(sectionId);
}
