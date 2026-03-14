import { useLocation ,useParams } from "react-router-dom";
import ForosPage from "../../interfaces/Foros";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ForumsPageRoute() {
  const { tab, forumId } = useParams();
  const { memory, remember } = usePageMemory("forums", {});
  const location = useLocation();
  const resolvedTab = tab ?? memory.activeTab;
  const resolvedForumId = forumId ?? memory.activeForumId;

  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={{
        routeKey: "forums",
        ...memory,
        initialActiveTab: resolvedTab,
        initialActiveForumId: resolvedForumId,
        onRememberState: remember
      }}
    >
      <ForosPage />
    </ViewStateScopeProvider>
  );
}
