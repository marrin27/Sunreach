import { useNavigate } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ExplorePageRoute() {
  const navigate = useNavigate();
  const { memory, remember } = usePageMemory("explore", {});
  return (
    <ViewStateScopeProvider value={{ routeKey: "explore", ...memory, onRememberState: remember }}>
      <ExplorePage onOpenTrend={(trendId) => navigate(`/explore/trend/${trendId}`)} />
    </ViewStateScopeProvider>
  );
}
