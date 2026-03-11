import { useNavigate, useParams } from "react-router-dom";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function TrendPageRoute() {
  const navigate = useNavigate();
  const { trendId } = useParams();
  const { memory, remember } = usePageMemory(`trend:${trendId}`, {});
  return (
    <ViewStateScopeProvider value={{ routeKey: `trend:${trendId}`, ...memory, onRememberState: remember }}>
      <TrendDetailPage trendId={trendId} onCloseTrend={() => navigate("/explore")} />
    </ViewStateScopeProvider>
  );
}
