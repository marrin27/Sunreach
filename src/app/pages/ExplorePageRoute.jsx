/**
 * @file Ruta de aplicación para ExplorePage.
 */
import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ExplorePage from "../../interfaces/Explore";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";

function logExploreRouteDebug() {}

export default function ExplorePageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab } = useParams();
  const { memory } = usePageMemory("explore", {});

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
    <ScopedPageRoute
      component={ExplorePage}
      pageKey="explore"
      providerKey={() => location.pathname}
      scope={{
        routeKey: `explore:${resolvedTab ?? "para-ti"}`,
        initialActiveTab: resolvedTab,
      }}
      getPageProps={() => ({
        onOpenTrend: (trendId, stateSnapshot) => {
          logExploreRouteDebug("open-trend", { trendId, stateSnapshot });
          navigate(`/explore/trend/${trendId}`, {
            state: { exploreSnapshot: stateSnapshot ?? null },
          });
        },
      })}
    />
  );
}
