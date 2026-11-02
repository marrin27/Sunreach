/**
 * @file Application route for ExplorePage.
 */
import { useMemo } from "react";
import ExplorePage from "@/interfaces/Explore";
import { ExploreDataProvider } from "@/interfaces/Explore/ExploreDataProvider";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { appendReturnToQuery } from "@/application/routing/query";
import { EXPLORE_PATH } from "@/application/routing/paths";
import { buildTrendPath } from "@/application/routing/viewPaths";

/**
 * Wraps the Explore page with its data provider.
 *
 * Defined at module scope so its component identity stays stable between
 * renders; defining it inside the route component would remount the whole
 * Explore subtree on every render.
 *
 * @param {object} props Props forwarded to `ExplorePage`.
 * @returns {JSX.Element} Explore page inside `ExploreDataProvider`.
 */
function ExplorePageWithProvider(props) {
  return (
    <ExploreDataProvider>
      <ExplorePage {...props} />
    </ExploreDataProvider>
  );
}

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
      component={ExplorePageWithProvider}
      pageKey="explore"
      providerKey={() => pathname}
      scope={{
        routeKey: `explore:${resolvedTab ?? "for-you"}`,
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
