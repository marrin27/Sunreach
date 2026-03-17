import { useLocation, useNavigate, useParams } from "react-router-dom";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

const TREND_ROUTE_DEBUG_PREFIX = "[viewport-debug][trend-route]";

function logTrendRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${TREND_ROUTE_DEBUG_PREFIX} ${step}`, payload);
}

const TREND_ROUTE_DEBUG_PREFIX = "[viewport-debug][trend-route]";

function logTrendRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${TREND_ROUTE_DEBUG_PREFIX} ${step}`, payload);
}

export default function TrendPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { trendId } = useParams();
  const { memory, remember } = usePageMemory(`trend:${trendId}`, {});

  const handleCloseTrend = () => {
    const restoreSnapshot = location.state?.exploreSnapshot ?? null;
    logTrendRouteDebug("close-trend", { trendId, restoreSnapshot, routeState: location.state ?? null });

    navigate("/explore", {
      state: {
        restoreSnapshot,
      },
    });
  };

  logTrendRouteDebug("render", { trendId, routeState: location.state ?? null, memory });

  return (
    <ViewStateScopeProvider value={buildViewStateScopeValue({ routeKey: `trend:${trendId}`, memory, onRememberState: remember })}>
      <TrendDetailPage trendId={trendId} onCloseTrend={handleCloseTrend} />
    </ViewStateScopeProvider>
  );
}
