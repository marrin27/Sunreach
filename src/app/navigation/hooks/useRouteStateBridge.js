/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo } from "react";
import { resolveFeedDetailOwnership } from "../core/feedDetailOwnership";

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
  activeProfileHandle = null,
}) {
  const currentPath = navigationFacade.normalizePath(pathname);
  const routeInfo = useMemo(
    () => navigationFacade.getRouteState(currentPath, { detailOrigin }),
    [currentPath, detailOrigin, navigationFacade]
  );

  const isFeedDetailRoute = isFeedDetailPath(routeInfo.path);

  const feedDetailOwnership = useMemo(
    () =>
      resolveFeedDetailOwnership({
        routeInfo,
        detailOrigin,
        activeSection,
        activeTrendId,
        activeProfileHandle,
      }),
    [activeProfileHandle, activeSection, activeTrendId, detailOrigin, routeInfo]
  );

  const resolvedSectionFromRoute =
    isFeedDetailRoute && feedDetailOwnership.ownerSection
      ? feedDetailOwnership.ownerSection
      : routeInfo.sectionId;

  useEffect(() => {
    if (!isAuthenticated) return;

    setActiveSection(resolvedSectionFromRoute);

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.trendId ?? null);
      return;
    }

    if (isFeedDetailRoute) {
      const originTrendId = resolveTrendIdFromOriginViewKey(feedDetailOwnership.ownerRouteKey) ?? activeTrendId ?? null;
      setActiveTrendId(originTrendId);
      if (resolvedSectionFromRoute === "Perfil") {
        const profileHandle = feedDetailOwnership.ownerRouteKey?.replace("profile:", "");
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
    feedDetailOwnership.ownerRouteKey,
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
