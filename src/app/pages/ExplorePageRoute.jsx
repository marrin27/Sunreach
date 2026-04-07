/**
 * @file Ruta de aplicación para ExplorePage.
 */
import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

function logExploreRouteDebug() {}

export function ExplorePageRouteView({
  pathname,
  routeState,
  tab,
  onNavigate,
}) {
  const { memory } = usePageMemory("explore", {});

  const restoreSnapshot = useMemo(() => {
    const snapshot = routeState?.restoreSnapshot;
    if (!snapshot || typeof snapshot !== "object") {
      return null;
    }

    return snapshot;
  }, [routeState]);

  const resolvedMemory = restoreSnapshot ? { ...memory, ...restoreSnapshot } : memory;
  const resolvedTab = tab ?? resolvedMemory.activeTab;

  logExploreRouteDebug("render", {
    tab,
    routeState: routeState ?? null,
    memory,
    restoreSnapshot,
    resolvedMemory,
    resolvedTab,
  });

  return (
    <ScopedPageRoute
      component={ExplorePage}
      pageKey="explore"
      providerKey={() => pathname}
      scope={{
        routeKey: `explore:${resolvedTab ?? "para-ti"}`,
        initialActiveTab: resolvedTab,
      }}
      getPageProps={() => ({
        onOpenTrend: (trendId, stateSnapshot) => {
          logExploreRouteDebug("open-trend", { trendId, stateSnapshot });
          onNavigate(`/explore/trend/${trendId}`, {
            state: { exploreSnapshot: stateSnapshot ?? null },
          });
        },
      })}
    />
  );
}

export function ExplorePageRouteStandalone({ pathname = "/explore", routeState = null, tab, onNavigate } = {}) {
  const navigateFallback = (targetPath) => {
    if (typeof window !== "undefined") {
      window.location.assign(targetPath);
    }
  };

  return (
    <ExplorePageRouteView
      pathname={pathname}
      routeState={routeState}
      tab={tab}
      onNavigate={onNavigate ?? navigateFallback}
    />
  );
}

export default function ExplorePageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab } = useParams();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/explore" && !tab,
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <ExplorePageRouteView
      pathname={location.pathname}
      routeState={location.state}
      tab={tab}
      onNavigate={navigate}
    />
  );
}
