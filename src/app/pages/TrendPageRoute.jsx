import { useLocation, useNavigate, useParams } from "react-router-dom";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function TrendPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { trendId } = useParams();
  const { memory, remember } = usePageMemory(`trend:${trendId}`, {});

  const handleCloseTrend = () => {
    navigate("/explore", {
      state: {
        restoreSnapshot: location.state?.exploreSnapshot ?? null,
      },
    });
  };

  return (
    <ViewStateScopeProvider value={{ routeKey: `trend:${trendId}`, ...memory, onRememberState: remember }}>
      <TrendDetailPage trendId={trendId} onCloseTrend={handleCloseTrend} />
    </ViewStateScopeProvider>
  );
}
