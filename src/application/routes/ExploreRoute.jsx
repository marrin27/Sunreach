/**
 * @file Application route for ExplorePage.
 */
import { useMemo } from "react";
import ExplorePage from "@/interfaces/Explore";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { appendReturnToQuery } from "@/application/navigation/query";
import { EXPLORE_PATH } from "@/application/navigation/paths";
import { buildTrendPath } from "@/application/navigation/viewPaths";

/**
 * Hydrates Explore memory and tab state into its scoped route.
 *
 * @param {Object} props - Route props.
 * @param {string} props.pathname - Current route pathname.
 * @param {Object|null} [props.routeState] - Optional memory restore payload.
 * @param {string} [props.tab] - Explore tab route id.
 * @param {Function} props.onNavigate - Navigation callback for opening trends.
 * @returns {import("react").ReactElement} Scoped Explore route.
 */
export function ExploreViewRouteView({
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
    <ScopedViewRoute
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

/**
 * Renders Explore outside the Next route host.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} Explore route view.
 */
export function ExploreViewRouteStandalone({ pathname = EXPLORE_PATH, routeState = null, tab, onNavigate } = {}) {
  const navigateFallback = (targetPath) => {
    if (typeof window !== "undefined") {
      window.location.assign(targetPath);
    }
  };

  return (
    <ExploreViewRouteView
      pathname={pathname}
      routeState={routeState}
      tab={tab}
      onNavigate={onNavigate ?? navigateFallback}
    />
  );
}

/**
 * Default Explore route entry.
 *
 * @returns {import("react").ReactElement} Explore route.
 */
export default function ExploreRoute() {
  return <ExploreViewRouteStandalone />;
}
