/**
 * @file Ruta de aplicación para ForumsPage.
 */
import ForosPage from "../../../../interfaces/Forums";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import usePageMemory from "../../../../shared/state/usePageMemory";
import { getForoByRouteOrId } from "../../../../features/forums/repositories/forum";
import { readNavigationContext, resolveSafeReturnPath } from "../../navigation/nextNavigationContract";
import { normalizeForumsTab } from "../../navigation/forumsTabs";
import { normalizeForumDetailTab } from "../../../../interfaces/Forums/logic/forumsLogic.helpers.js";

function logForosRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][foros-route] " + step, payload);
}

function resolveForumsRouteContract(pathname = "/forums", search = "") {
  const currentPath = `${pathname}${search ?? ""}`;
  const navigationContext = readNavigationContext({ search });
  const detailReturnPath = resolveSafeReturnPath(navigationContext.returnTo, "/forums");
  return {
    currentPathForReturn: currentPath,
    detailReturnPath,
  };
}

export function ForumsPageRouteView({ pathname, search = "", tab, forumId, forumTab, onNavigatePath }) {
  const { memory } = usePageMemory("forums", {});
  const resolvedTab = normalizeForumsTab(tab ?? memory.activeTab);
  const resolvedRouteForum = forumId ? getForoByRouteOrId(forumId) : null;
  const resolvedForumId = forumId ? resolvedRouteForum?.id ?? null : memory.activeForumId;
  const resolvedForumTab = normalizeForumDetailTab(forumTab ?? memory.activeForumTab);
  const searchParams = new URLSearchParams(search);
  const routeTopic = searchParams.get("topic") ?? undefined;
  const resolvedTopic = routeTopic ?? memory.activeTopicFilter;
  const routeKey = resolvedForumId
    ? `forums:detail:${resolvedForumId}:${resolvedForumTab ?? "opiniones"}`
    : `forums:overview:${resolvedTab ?? "inicio"}:${resolvedTopic ?? "para-ti"}`;
  const routeContract = resolveForumsRouteContract(pathname, search);

  logForosRouteDebug("render", { tab, forumId, forumTab, resolvedTab, resolvedForumId, resolvedForumTab, resolvedTopic, routeKey });

  return (
    <DynamicScopedPageRoute
      pageKey="forums"
      providerKey={pathname}
      scope={{
        routeKey,
        initialActiveTab: resolvedTab,
        initialActiveForumId: resolvedForumId,
        initialActiveForumTab: resolvedForumTab,
        initialActiveTopicFilter: resolvedTopic,
      }}
      render={() => (
        <ForosPage
          onNavigatePath={onNavigatePath}
          currentPathForReturn={routeContract.currentPathForReturn}
          detailReturnPath={routeContract.detailReturnPath}
        />
      )}
    />
  );
}

export function ForumsPageRouteStandalone({ pathname = "/forums", search = "", tab, forumId, forumTab, onNavigatePath } = {}) {
  return (
    <ForumsPageRouteView
      pathname={pathname}
      search={search}
      tab={tab}
      forumId={forumId}
      forumTab={forumTab}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function ForumsPageRoute() {
  return <ForumsPageRouteStandalone />;
}
