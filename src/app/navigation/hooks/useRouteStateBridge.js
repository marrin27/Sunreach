/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo } from "react";
import {
  getRouteStateFromPath,
  normalizeAppPath,
} from "../adapters/sectionRouteAdapter";

export function useRouteStateBridge({
  pathname,
  isAuthenticated,
  activeSection,
  setActiveSection = () => {},
  activeTrendId,
  setActiveTrendId,
  hydrateProfileRoute,
  resetProfileNavigation,
  detailOrigin = null,
}) {
  const currentPath = normalizeAppPath(pathname);
  const routeInfo = useMemo(
    () => getRouteStateFromPath(currentPath, { detailOrigin }),
    [currentPath, detailOrigin]
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    const sectionFromUrl = routeInfo.sectionId;
    setActiveSection(sectionFromUrl);

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.trendId ?? null);
      return;
    }

    setActiveTrendId(null);

    if (routeInfo.routeKey.startsWith("profile:")) {
      hydrateProfileRoute(routeInfo.params.handle);
      return;
    }

    if (activeSection === "Perfil") {
      resetProfileNavigation();
    }
  }, [
    activeSection,
    hydrateProfileRoute,
    isAuthenticated,
    resetProfileNavigation,
    routeInfo,
    setActiveSection,
    setActiveTrendId,
  ]);

  useEffect(() => {
    if (activeSection !== "Explorar" && activeTrendId) {
      setActiveTrendId(null);
    }
  }, [activeSection, activeTrendId, setActiveTrendId]);

  return {
    currentPath,
    routeInfo,
    resolvedActiveSection: routeInfo.sectionId,
  };
}
