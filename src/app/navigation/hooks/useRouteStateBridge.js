/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo } from "react";
import {
  isFeedDetailPath,
  resolveFeedEntitySelection,
} from "../core/feedDetailRouter";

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

  const feedSelection = useMemo(
    () =>
      resolveFeedEntitySelection(routeInfo, {
        detailOrigin,
        fallbackSection: isSupportedSection(activeSection) ? activeSection : "Inicio",
      }),
    [activeSection, detailOrigin, routeInfo]
  );

  const detailOriginViewKey = feedSelection?.origin?.ownerViewKey ?? null;
  const isFeedDetailRoute = isFeedDetailPath(routeInfo.path);

  const resolvedSectionFromRoute = useMemo(() => {
    if (feedSelection?.origin?.ownerSection) {
      return feedSelection.origin.ownerSection;
    }

    return routeInfo.sectionId;
  }, [feedSelection?.origin?.ownerSection, routeInfo.sectionId]);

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
        const profileHandle = detailOriginViewKey?.replace("profile:", "");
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
    feedSelection,
  };
}
