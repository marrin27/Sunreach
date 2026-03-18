import { useLocation, useNavigate, useParams } from "react-router-dom";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import PageViewStateScope from "../state/PageViewStateScope";

function logTrendRouteDebug() {}

export default function TrendPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { trendId } = useParams();

  const handleCloseTrend = () => {
    const restoreSnapshot = location.state?.exploreSnapshot ?? null;
    logTrendRouteDebug("close-trend", { trendId, restoreSnapshot, routeState: location.state ?? null });

    navigate("/explore", {
      state: {
        restoreSnapshot,
      },
    });
  };

  logTrendRouteDebug("render", { trendId, routeState: location.state ?? null });

  return (
    <PageViewStateScope pageKey={`trend:${trendId}`} scope={{ routeKey: `trend:${trendId}` }}>
      <TrendDetailPage trendId={trendId} onCloseTrend={handleCloseTrend} />
    </PageViewStateScope>
  );
}
