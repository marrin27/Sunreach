import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

const EXPLORE_ROUTE_DEBUG_PREFIX = "[viewport-debug][explore-route]";

function logExploreRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${EXPLORE_ROUTE_DEBUG_PREFIX} ${step}`, payload);
}

export default function ExplorePageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab } = useParams();
  const { memory, remember } = usePageMemory("explore", {});

  const restoreSnapshot = useMemo(() => {
    const snapshot = location.state?.restoreSnapshot;
    if (!snapshot || typeof snapshot !== "object") {
      return null;
    }

    return snapshot;
  }, [location.state]);

  const resolvedMemory = restoreSnapshot ? { ...memory, ...restoreSnapshot } : memory;
  const resolvedTab = tab ?? resolvedMemory.activeTab;

  logExploreRouteDebug("render", {
    tab,
    routeState: location.state ?? null,
    memory,
    restoreSnapshot,
    resolvedMemory,
    resolvedTab,
  });

  return (
    <ViewStateScopeProvider
      value={buildViewStateScopeValue({
        routeKey: `explore:${resolvedTab ?? "para-ti"}`,
        memory: resolvedMemory,
        initialActiveTab: resolvedTab,
        onRememberState: remember,
      })}
    >
      <ExplorePage
        onOpenTrend={(trendId, stateSnapshot) => {
          logExploreRouteDebug("open-trend", { trendId, stateSnapshot });
          navigate(`/explore/trend/${trendId}`, {
            state: { exploreSnapshot: stateSnapshot ?? null },
          });
        }}
      />
    </ViewStateScopeProvider>
  );
}
