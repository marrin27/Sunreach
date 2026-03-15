import { useParams } from "react-router-dom";
import ForosPage from "../../interfaces/Foros";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ForumsPageRoute() {
  const { tab, forumId, forumTab } = useParams();
  const { memory, remember } = usePageMemory("forums", {});
  const resolvedTab = tab ?? memory.activeTab;
  const resolvedForumId = forumId ?? memory.activeForumId;
  const resolvedForumTab = forumTab ?? memory.activeForumTab;
  const routeKey = resolvedForumId
    ? `forums:detail:${resolvedForumId}:${resolvedForumTab ?? "opiniones"}`
    : `forums:overview:${resolvedTab ?? "inicio"}`;

  return (
    <ViewStateScopeProvider
      value={{
        routeKey,
        ...memory,
        initialActiveTab: resolvedTab,
        initialActiveForumId: resolvedForumId,
        initialActiveForumTab: resolvedForumTab,
        onRememberState: remember,
      }}
    >
      <ForosPage />
    </ViewStateScopeProvider>
  );
}
