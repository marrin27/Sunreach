/**
 * @file Ruta de aplicación para ForumsPage.
 */
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ForosPage from "../../interfaces/Forums";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { getForoByRouteId } from "../../shared/repositories/forum";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";
import { readNavigationContext, resolveSafeReturnPath } from "../../shared/navigation/nextNavigationContract";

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
  const resolvedTab = tab ?? memory.activeTab;
  const resolvedRouteForum = forumId ? getForoByRouteId(forumId) : null;
  const resolvedForumId = resolvedRouteForum?.id ?? forumId ?? memory.activeForumId;
  const resolvedForumTab = forumTab ?? memory.activeForumTab;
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
  const { tab, forumId, forumTab } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname.startsWith("/forums"),
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <ForumsPageRouteView
      pathname={location.pathname}
      search={location.search}
      tab={tab}
      forumId={forumId}
      forumTab={forumTab}
      onNavigatePath={navigate}
    />
  );
}

export function ForumsPageRouteStandalone({ pathname = "/forums", search = "", tab, forumId, forumTab } = {}) {
  return (
    <ForumsPageRouteView
      pathname={pathname}
      search={search}
      tab={tab}
      forumId={forumId}
      forumTab={forumTab}
    />
  );
}

export default function ForumsPageRoute() {
  const { tab, forumId, forumTab } = useParams();
  const location = useLocation();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/forums" && !tab && !forumId && !forumTab,
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <ForumsPageRouteView
      pathname={location.pathname}
      search={location.search}
      tab={tab}
      forumId={forumId}
      forumTab={forumTab}
    />
  );
}
