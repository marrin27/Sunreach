/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo } from "react";

function isSupportedSection(section) {
  return (
    section === "Inicio" ||
    section === "Foros" ||
    section === "Listas" ||
    section === "Historial" ||
    section === "Notificaciones" ||
    section === "Siguiendo" ||
    section === "Explorar" ||
    section === "Perfil"
  );
}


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

function resolveFeedDetailSection({
  originViewKey,
  fallbackSection,
  activeSection,
}) {
  const sectionFromOrigin = resolveSectionFromOriginViewKey(originViewKey, null);
  if (sectionFromOrigin) {
    return sectionFromOrigin;
  }

  return isSupportedSection(activeSection) ? activeSection : fallbackSection;
}


function resolveTrendIdFromOriginViewKey(originViewKey) {
  if (typeof originViewKey !== "string") return null;
  if (!originViewKey.startsWith("trend-")) return null;
  const trendId = originViewKey.replace("trend-", "").trim();
  return trendId || null;
}

function isFeedDetailPath(path) {
  if (typeof path !== "string") return false;
  return path.startsWith("/post/") || path.startsWith("/opinion/") || path.startsWith("/news/");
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

  const detailOriginViewKey = routeInfo.detailOrigin?.originViewKey ?? null;
  const isFeedDetailRoute = isFeedDetailPath(routeInfo.path);

  const resolvedSectionFromRoute = useMemo(
    () =>
      isFeedDetailRoute
        ? resolveFeedDetailSection({
            originViewKey: detailOriginViewKey,
            fallbackSection: "Inicio",
            activeSection,
          }): routeInfo.sectionId,
    [activeSection, detailOriginViewKey, isFeedDetailRoute, routeInfo.sectionId]
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    setActiveSection(resolvedSectionFromRoute);

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.trendId ?? null);
      return;
    }

    if (isFeedDetailRoute) {
      const originTrendId = resolveTrendIdFromOriginViewKey(detailOriginViewKey) ?? activeTrendId ?? null;
      setActiveTrendId(originTrendId);
      if (resolvedSectionFromRoute === "Perfil") {
        const profileHandle = routeInfo.detailOrigin?.originViewKey?.replace("profile:", "");
        if (profileHandle) {
          hydrateProfileRoute(profileHandle);
        }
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
    activeTrendId,
    detailOriginViewKey,
    hydrateProfileRoute,
    isAuthenticated,
    isFeedDetailRoute,
    resetProfileNavigation,
    resolvedSectionFromRoute,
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
    resolvedActiveSection: resolvedSectionFromRoute,
  };
}
