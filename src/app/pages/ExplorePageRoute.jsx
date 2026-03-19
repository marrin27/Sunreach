import { useLocation, useNavigate, useParams } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import createScopedPageRoute from "../state/createScopedPageRoute";

function logExploreRouteDebug() {}

function useExploreRouteConfig() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab } = useParams();
  const restoreSnapshot = location.state?.restoreSnapshot;
  const resolvedSnapshot = restoreSnapshot && typeof restoreSnapshot === "object"
    ? restoreSnapshot
    : null;

  return {
    pageKey: "explore",
    readMemory: true,
    memoryOverride: resolvedSnapshot,
    scope: ({ memory }) => {
      const resolvedTab = tab ?? memory.activeTab;

      logExploreRouteDebug("render", {
        tab,
        routeState: location.state ?? null,
        memory,
        restoreSnapshot: resolvedSnapshot,
        resolvedTab,
      });

      return {
        routeKey: `explore:${resolvedTab ?? "para-ti"}`,
        initialActiveTab: resolvedTab,
      };
    },
    children: (
      <ExplorePage
        onOpenTrend={(trendId, stateSnapshot) => {
          logExploreRouteDebug("open-trend", { trendId, stateSnapshot });
          navigate(`/explore/trend/${trendId}`, {
            state: { exploreSnapshot: stateSnapshot ?? null },
          });
        }}
      />
    ),
  };
}

const ExplorePageRoute = createScopedPageRoute({
  displayName: "ExplorePageRoute",
  useRouteConfig: useExploreRouteConfig,
});

export default ExplorePageRoute;
