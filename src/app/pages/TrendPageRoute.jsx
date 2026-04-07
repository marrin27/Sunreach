/**
 * @file Ruta de aplicación para TrendPage.
 */
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import ScopedPageRoute from "../state/createScopedPageRoute";
import { readNavigationContext, resolveSafeReturnPath } from "../../shared/navigation/nextNavigationContract";

function resolveTrendReturnPath(search = "") {
  const navigationContext = readNavigationContext({ search });
  return resolveSafeReturnPath(navigationContext.returnTo, "/explore");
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
