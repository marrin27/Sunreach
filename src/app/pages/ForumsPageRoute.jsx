/**
 * @file Ruta de aplicación para ForumsPage.
 */
import { useLocation, useParams } from "react-router-dom";
import ForosPage from "../../interfaces/Forums";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { getForoByRouteId } from "../../shared/repositories/forum";

export default function ForumsPageRoute() {
  const { tab, forumId, forumTab } = useParams();
  const location = useLocation();
  const { memory } = usePageMemory("forums", {});
  const resolvedTab = tab ?? memory.activeTab;
  const resolvedRouteForum = forumId ? getForoByRouteId(forumId) : null;
  const resolvedForumId = resolvedRouteForum?.id ?? forumId ?? memory.activeForumId;
  const resolvedForumTab = forumTab ?? memory.activeForumTab;
  const searchParams = new URLSearchParams(location.search);
  const routeTopic = searchParams.get("topic") ?? undefined;
  const resolvedTopic = routeTopic ?? memory.activeTopicFilter;
  const routeKey = resolvedForumId
    ? `forums:detail:${resolvedForumId}:${resolvedForumTab ?? "opiniones"}`
    : `forums:overview:${resolvedTab ?? "inicio"}:${resolvedTopic ?? "para-ti"}`;

  return (
    <DynamicScopedPageRoute
      pageKey="forums"
      scope={{
        routeKey,
        initialActiveTab: resolvedTab,
        initialActiveForumId: resolvedForumId,
        initialActiveForumTab: resolvedForumTab,
        initialActiveTopicFilter: resolvedTopic,
      }}
      render={() => <ForosPage />}
    />
  );
}
