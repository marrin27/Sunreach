/**
 * @file Ruta de aplicación para TrendPage.
 */
import TrendDetailPage from "@/interfaces/Explore/TrendDetail";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import { readNavigationContext, resolveSafeReturnPath } from "@/application/navigation/query";
import { EXPLORE_PATH } from "@/application/navigation/paths";

function resolveTrendReturnPath(search = "") {
  const navigationContext = readNavigationContext({ search });
  return resolveSafeReturnPath(navigationContext.returnTo, EXPLORE_PATH);
}

export function TrendPageRouteView({ trendId, onCloseTrend } = {}) {
  return (
    <ScopedPageRoute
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

export function TrendPageRouteStandalone({ trendId, search = "", onNavigatePath } = {}) {
  const handleCloseTrend = () => {
    onNavigatePath?.(resolveTrendReturnPath(search));
  };

  return (
    <TrendPageRouteView
      trendId={trendId}
      onCloseTrend={handleCloseTrend}
    />
  );
}

export default function TrendPageRoute() {
  return <TrendPageRouteStandalone />;
}
