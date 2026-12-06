/**
 * @file Application route for TrendPage.
 */
import TrendDetailPage from "@/interfaces/Explore/TrendDetail";
import { ExploreDataProvider } from "@/interfaces/Explore/ExploreDataProvider";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { readNavigationContext, resolveSafeReturnPath } from "@/application/routing/query";
import { EXPLORE_PATH } from "@/application/routing/paths";

/**
 * Wraps the Trend detail page with its data provider.
 *
 * Defined at module scope so its component identity stays stable between
 * renders; defining it inside the route component would remount the whole
 * TrendDetail subtree on every render.
 *
 * @param {object} props Props forwarded to `TrendDetailPage`.
 * @returns {JSX.Element} Trend detail page inside `ExploreDataProvider`.
 */
function TrendDetailPageWithProvider(props) {
  return (
    <ExploreDataProvider>
      <TrendDetailPage {...props} />
    </ExploreDataProvider>
  );
}

function resolveTrendReturnPath(search = "") {
  const navigationContext = readNavigationContext({ search });
  return resolveSafeReturnPath(navigationContext.returnTo, EXPLORE_PATH);
}

export function TrendViewRouteView({ trendId, onCloseTrend } = {}) {
  return (
    <ScopedViewRoute
      component={TrendDetailPageWithProvider}
      pageKey={`trend:${trendId}`}
      scope={{ routeKey: `trend:${trendId}` }}
      getPageProps={() => ({
        trendId,
        onCloseTrend,
      })}
    />
  );
}

/**
 * Exported frontend helper for TrendViewRouteStandalone.
 * @returns {*} Module-specific result.
 */
export function TrendViewRouteStandalone({ trendId, search = "", onNavigatePath } = {}) {
  const handleCloseTrend = () => {
    onNavigatePath?.(resolveTrendReturnPath(search));
  };

  return (
    <TrendViewRouteView
      trendId={trendId}
      onCloseTrend={handleCloseTrend}
    />
  );
}

