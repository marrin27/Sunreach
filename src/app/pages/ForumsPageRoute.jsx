import { useLocation ,useParams } from "react-router-dom";
import { ROUTE_PATHS } from "../router/routePaths";
import ForosPage from "../../interfaces/Foros";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ForumsPageRoute() {
  const { tab, forumId } = useParams();
  const { memory, remember } = usePageMemory("forums", {});
  const location = useLocation();
  const shouldReuseForumMemory = location.pathname === ROUTE_PATHS.forums;

  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={{
        routeKey: "forums",
        initialActiveTab: tab ?? memory.activeTab,
        initialActiveForumId: forumId ?? (shouldReuseForumMemory ? memory.activeForumId : null),
        ...memory,
        onRememberState: remember
      }}
    >
      <ForosPage />
    </ViewStateScopeProvider>
  );
}
