/**
 * @file Ruta de aplicación para ExplorePage.
 */
import { useMemo } from "react";
import ExplorePage from "@/interfaces/Explore";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { appendReturnToQuery } from "@/application/routing/nextNavigationContract";
import { EXPLORE_PATH } from "@/application/routing/routePaths";
import { buildTrendPath } from "@/application/routing/viewRouteHelpers";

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
        onOpenTrend: (trendId) => {
          const returnTo = pathname || EXPLORE_PATH;
          const targetPath = appendReturnToQuery(buildTrendPath(trendId), returnTo);
          onNavigate(targetPath);
        },
      })}
    />
  );
}

export function ExplorePageRouteStandalone({ pathname = EXPLORE_PATH, routeState = null, tab, onNavigate } = {}) {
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
  return <ExplorePageRouteStandalone />;
}
