import { useNavigate, useParams } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ExplorePageRoute() {
  const navigate = useNavigate();
  const { tab } = useParams();
  const { memory, remember } = usePageMemory("explore", {});
  const resolvedTab = tab ?? memory.activeTab;

  return (
    <ViewStateScopeProvider
      value={{ routeKey: `explore:${resolvedTab ?? "para-ti"}`, ...memory, initialActiveTab: resolvedTab, onRememberState: remember }}
    >
      <ExplorePage onOpenTrend={(trendId) => navigate(`/explore/trend/${trendId}`)} />
    </ViewStateScopeProvider>
  );
}
