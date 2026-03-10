/** Sincroniza URL con estado global de sección, trend y perfil activo. */
import { useEffect, useMemo, useRef } from "react";
import { resolveFeedDetailOwnership } from "../core/feedDetailOwnership";
import { isFeedDetailPath } from "../core/navigationEngine";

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

  const hydrationIdentity = isFeedDetailRoute
    ? `feed:${feedDetailOwnership.ownerViewKey ?? "unknown"}:${feedDetailOwnership.status}`
    : `route:${routeInfo.routeKey}`;
  const hydratedProfileIdentityRef = useRef(null);
  const resetProfileIdentityRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (isFeedDetailRoute && feedDetailOwnership.status !== "resolved") {
      return;
    }

    if (activeSection !== resolvedSectionFromRoute) {
      setActiveSection(resolvedSectionFromRoute);
    }

    if (routeInfo.routeKey.startsWith("trend-")) {
      const nextTrendId = routeInfo.params.trendId ?? null;
      if (activeTrendId !== nextTrendId) {
        setActiveTrendId(nextTrendId);
      }
      return;
    }

    if (isFeedDetailRoute) {
      const originTrendId = resolveTrendIdFromOriginViewKey(feedDetailOwnership.ownerRouteKey) ?? activeTrendId ?? null;
      if (activeTrendId !== originTrendId) {
        setActiveTrendId(originTrendId);
      }
      if (resolvedSectionFromRoute === "Perfil") {
        const profileHandle = feedDetailOwnership.ownerRouteKey?.replace("profile:", "");
        const profileHydrationIdentity = `${hydrationIdentity}:${profileHandle ?? ""}`;
        if (profileHandle && hydratedProfileIdentityRef.current !== profileHydrationIdentity) {
          hydratedProfileIdentityRef.current = profileHydrationIdentity;
          hydrateProfileRoute(profileHandle);
        }
      }
      return;
    }

    if (activeTrendId !== null) {
      setActiveTrendId(null);
    }

    if (routeInfo.routeKey.startsWith("profile:")) {
      const profileHydrationIdentity = `${hydrationIdentity}:${routeInfo.params.handle ?? ""}`;
      if (hydratedProfileIdentityRef.current !== profileHydrationIdentity) {
        hydratedProfileIdentityRef.current = profileHydrationIdentity;
        hydrateProfileRoute(routeInfo.params.handle);
      }
      return;
    }

    if (activeSection === "Perfil") {
      if (resetProfileIdentityRef.current !== hydrationIdentity) {
        resetProfileIdentityRef.current = hydrationIdentity;
        resetProfileNavigation();
      }
    }
  }, [
    activeSection,
    activeTrendId,
    feedDetailOwnership.status,
    feedDetailOwnership.ownerRouteKey,
    feedDetailOwnership.ownerViewKey,
    hydrateProfileRoute,
    hydrationIdentity,
    isAuthenticated,
    isFeedDetailRoute,
    resetProfileNavigation,
    resolvedSectionFromRoute,
    routeInfo,
    setActiveSection,
    setActiveTrendId,
  ]);

  return {
    currentPath,
    routeInfo,
    resolvedActiveSection: resolvedSectionFromRoute,
  };
}
