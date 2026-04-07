/**
 * @file Ruta de aplicación para TrendPage.
 */
import { useLocation, useNavigate, useParams } from "react-router-dom";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import ScopedPageRoute from "../state/createScopedPageRoute";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";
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
  const navigate = useNavigate();
  const location = useLocation();
  const { trendId } = useParams();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname.startsWith("/explore/trend/") && Boolean(trendId),
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <TrendPageRouteView
      trendId={trendId}
      onCloseTrend={() => navigate(resolveTrendReturnPath(location.search))}
    />
  );
}
