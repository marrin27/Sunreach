/**
 * @file Application route for TrendPage.
 */
import TrendDetailPage from "@/interfaces/Explore/TrendDetail";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { readNavigationContext, resolveSafeReturnPath } from "@/application/navigation/query";
import { EXPLORE_PATH } from "@/application/navigation/paths";

function resolveTrendReturnPath(search = "") {
  const navigationContext = readNavigationContext({ search });
  return resolveSafeReturnPath(navigationContext.returnTo, EXPLORE_PATH);
}

export function TrendViewRouteView({ trendId, onCloseTrend } = {}) {
  return (
    <ScopedViewRoute
      component={TrendDetailPage}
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

export default function TrendRoute() {
  return <TrendViewRouteStandalone />;
}
