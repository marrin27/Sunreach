import { useLocation ,useParams } from "react-router-dom";
import ForosPage from "../../interfaces/Foros";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ForumsPageRoute() {
  const { tab, forumId } = useParams();
  const { memory, remember } = usePageMemory("forums", {});
  const location = useLocation();
  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={{
        routeKey: "forums",
        initialActiveTab: tab ?? memory.activeTab,
        initialActiveForumId: forumId ?? memory.activeForumId,
        ...memory,
        onRememberState: remember
      }}
    >
      <ForosPage />
    </ViewStateScopeProvider>
  );
}
