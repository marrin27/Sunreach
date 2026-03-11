import { useParams } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ExplorePageRoute() {
  const { memory, remember } = usePageMemory("explore", {});
  const params = useParams();
  return (
    <ViewStateScopeProvider value={{ routeKey: "explore", ...memory, onRememberState: remember, trendId: params.trendId ?? null }}>
      <ExplorePage />
    </ViewStateScopeProvider>
  );
}
