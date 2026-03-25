/**
 * @file Ruta de aplicación para ForumsPage.
 */
import { useParams } from "react-router-dom";
import ForosPage from "../../interfaces/Forums";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { getForoByRouteId } from "../../shared/repositories/forum";

function logForosRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][foros-route] " + step, payload);
}

export default function ForumsPageRoute() {
  const { tab, forumId, forumTab } = useParams();
  const { memory } = usePageMemory("forums", {});
  const resolvedTab = tab ?? memory.activeTab;
  const resolvedRouteForum = forumId ? getForoByRouteId(forumId) : null;
  const resolvedForumId = resolvedRouteForum?.id ?? forumId ?? memory.activeForumId;
  const resolvedForumTab = forumTab ?? memory.activeForumTab;
  const routeKey = resolvedForumId
    ? `forums:detail:${resolvedForumId}:${resolvedForumTab ?? "opiniones"}`
    : `forums:overview:${resolvedTab ?? "inicio"}`;

  logForosRouteDebug("render", { tab, forumId, forumTab, resolvedTab, resolvedForumId, resolvedForumTab, routeKey });

  return (
    <DynamicScopedPageRoute
      pageKey="forums"
      scope={{
        routeKey,
        initialActiveTab: resolvedTab,
        initialActiveForumId: resolvedForumId,
        initialActiveForumTab: resolvedForumTab,
      }}
      render={() => <ForosPage />}
    />
  );
}
