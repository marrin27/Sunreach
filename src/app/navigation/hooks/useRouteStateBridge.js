/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo } from "react";

function resolveSectionFromOriginViewKey(originViewKey, fallbackSection) {
  if (typeof originViewKey !== "string" || !originViewKey.trim()) {
    return fallbackSection;
  }

  if (originViewKey === "home") return "Inicio";
  if (originViewKey === "foros") return "Foros";
  if (originViewKey === "lists") return "Listas";
  if (originViewKey === "history") return "Historial";
  if (originViewKey === "notifications") return "Notificaciones";
  if (originViewKey === "following") return "Siguiendo";
  if (originViewKey === "explore" || originViewKey === "explore-search") return "Explorar";
  if (originViewKey.startsWith("trend-")) return "Explorar";
  if (originViewKey.startsWith("profile:")) return "Perfil";

  return fallbackSection;
}

function resolveTrendIdFromOriginViewKey(originViewKey) {
  if (typeof originViewKey !== "string") return null;
  if (!originViewKey.startsWith("trend-")) return null;
  const trendId = originViewKey.replace("trend-", "").trim();
  return trendId || null;
}

export function useRouteStateBridge({
  navigationFacade,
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
  const currentPath = navigationFacade.normalizePath(pathname);
  const routeInfo = useMemo(
    () => navigationFacade.getRouteState(currentPath, { detailOrigin }),
    [currentPath, detailOrigin, navigationFacade]
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    const detailOriginViewKey = routeInfo.detailOrigin?.originViewKey ?? null;
    const isFeedDetailRoute =
      typeof routeInfo.path === "string" &&
      (routeInfo.path.startsWith("/post/") ||
        routeInfo.path.startsWith("/opinion/") ||
        routeInfo.path.startsWith("/news/"));

    const sectionFromUrl = isFeedDetailRoute
      ? resolveSectionFromOriginViewKey(detailOriginViewKey, routeInfo.sectionId)
      : routeInfo.sectionId;

    setActiveSection(sectionFromUrl);

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.trendId ?? null);
      return;
    }

    if (isFeedDetailRoute) {
      const originTrendId = resolveTrendIdFromOriginViewKey(detailOriginViewKey);
      setActiveTrendId(originTrendId);
      if (sectionFromUrl === "Perfil") {
        hydrateProfileRoute(routeInfo.detailOrigin?.originViewKey?.replace("profile:", ""));
        return;
      }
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
