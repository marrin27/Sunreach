/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo } from "react";
import {
  getRouteStateFromPath,
  normalizeAppPath,
} from "../adapters/sectionRouteAdapter";

export function useRouteStateBridge({
  pathname,
  isAuthenticated,
  activeTrendId,
  setActiveTrendId,
  hydrateProfileRoute,
  resetProfileNavigation,
}) {
  const currentPath = normalizeAppPath(pathname);
  const routeInfo = useMemo(() => getRouteStateFromPath(currentPath), [currentPath]);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.trendId ?? null);
      return;
    }

    setActiveTrendId(null);

    if (routeInfo.routeKey.startsWith("profile:")) {
      hydrateProfileRoute(routeInfo.params.handle);
      return;
    }

    resetProfileNavigation();
  }, [
    hydrateProfileRoute,
    isAuthenticated,
    resetProfileNavigation,
    routeInfo,
    setActiveTrendId,
  ]);

  useEffect(() => {
    if (routeInfo.sectionId !== "Explorar" && activeTrendId) {
      setActiveTrendId(null);
    }
  }, [routeInfo.sectionId, activeTrendId, setActiveTrendId]);

  return {
    currentPath,
    routeInfo,
    resolvedActiveSection: routeInfo.sectionId,
  };
}
