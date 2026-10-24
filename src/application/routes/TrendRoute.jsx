/**
 * @file Application route for TrendPage.
 */
import TrendDetailPage from "@/interfaces/Explore/TrendDetail";
import { ExploreDataProvider } from "@/interfaces/Explore/ExploreDataProvider";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { readNavigationContext, resolveSafeReturnPath } from "@/application/routing/query";
import { EXPLORE_PATH } from "@/application/routing/paths";

function resolveTrendReturnPath(search = "") {
  const navigationContext = readNavigationContext({ search });
  return resolveSafeReturnPath(navigationContext.returnTo, EXPLORE_PATH);
}

export function TrendViewRouteView({ trendId, onCloseTrend } = {}) {
  const TrendDetailPageWithProvider = (props) => (
    <ExploreDataProvider>
      <TrendDetailPage {...props} />
    </ExploreDataProvider>
  );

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

