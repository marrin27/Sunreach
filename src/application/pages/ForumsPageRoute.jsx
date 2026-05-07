/**
 * @file Ruta de aplicación para ForumsPage.
 */
import ForumsPage from "@/interfaces/Forums";
import DynamicScopedPageRoute from "@/application/state/createDynamicScopedPageRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { getForoByRouteOrId } from "@/features/forums/repositories";
import { readNavigationContext, resolveSafeReturnPath } from "@/application/navigation/query";
import { normalizeForumDetailTab, normalizeForumsTab } from "@/application/navigation/tabs/forumsTabs";
import { FORUMS_PATH } from "@/application/navigation/paths";

/**
 * Writes route-hydration diagnostics during development.
 *
 * @param {string} step - Lifecycle step being logged.
 * @param {Object} payload - Debug payload with route and scope values.
 * @returns {void}
 */
function logForumsRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forums-route] " + step, payload);
}

/**
 * Builds the navigation contract passed into the Forums interface.
 *
 * Forum detail screens need both the current path for nested return links and a
 * sanitized detail return path from the route query. Keeping that logic here
 * prevents the interface from parsing application-level query contracts.
 *
 * @param {string} [pathname=FORUMS_PATH] - Current route pathname.
 * @param {string} [search=""] - Current query string.
 * @returns {{currentPathForReturn: string, detailReturnPath: string}} Route navigation contract.
 */
function resolveForumsRouteContract(pathname = FORUMS_PATH, search = "") {
  const currentPath = `${pathname}${search ?? ""}`;
  const navigationContext = readNavigationContext({ search });
  const detailReturnPath = resolveSafeReturnPath(navigationContext.returnTo, FORUMS_PATH);
  return {
    currentPathForReturn: currentPath,
    detailReturnPath,
  };
}

/**
 * Hydrates Forums route state into the scoped page provider.
 *
 * @param {Object} props - Route props.
 * @param {string} props.pathname - Current route pathname.
 * @param {string} [props.search=""] - Query string used for topic and return-path state.
 * @param {string} [props.tab] - Forums overview tab route id.
 * @param {string} [props.forumId] - Forum route id for detail views.
 * @param {string} [props.forumTab] - Forum detail tab route id.
 * @param {Function} [props.onNavigatePath] - Navigation callback for route consumers.
 * @returns {import("react").ReactElement} Scoped Forums route.
 */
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

  logForumsRouteDebug("render", { tab, forumId, forumTab, resolvedTab, resolvedForumId, resolvedForumTab, resolvedTopic, routeKey });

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
        <ForumsPage
          onNavigatePath={onNavigatePath}
          currentPathForReturn={routeContract.currentPathForReturn}
          detailReturnPath={routeContract.detailReturnPath}
        />
      )}
    />
  );
}

/**
 * Renders Forums outside the Next route host with default route values.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} Forums route view.
 */
export function ForumsPageRouteStandalone({ pathname = FORUMS_PATH, search = "", tab, forumId, forumTab, onNavigatePath } = {}) {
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

/**
 * Default Forums route entry.
 *
 * @returns {import("react").ReactElement} Forums route.
 */
export default function ForumsPageRoute() {
  return <ForumsPageRouteStandalone />;
}
