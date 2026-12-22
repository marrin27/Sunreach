/**
 * @file Application route for ForumsPage.
 */
import ForumsPage from "@/interfaces/Forums";
import DynamicScopedViewRoute from "@/application/state/DynamicScopedViewRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { getForumByRouteOrId } from "@/features/forums/repositories";
import { readNavigationContext, resolveSafeReturnPath } from "@/application/routing/query";
import { normalizeForumDetailTab, normalizeForumsTab } from "@/application/routing/tabs/forumsTabs";
import { FORUMS_PATH } from "@/application/routing/paths";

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
export function ForumsViewRouteView({ pathname, search = "", tab, forumId, forumTab, onNavigatePath }) {
  const { memory } = usePageMemory("forums", {});
  const resolvedTab = normalizeForumsTab(tab ?? memory.activeTab);
  const resolvedRouteForum = forumId ? getForumByRouteOrId(forumId) : null;
  // The URL is the single source of truth for the open forum: rehydrating it from
  // memory would reopen a forum on overview routes.
  // A cold direct link has no cached forum yet: the route slug stands in until
  // the Forums page loads the forum from the backend.
  const resolvedForumId = resolvedRouteForum?.id ?? (forumId ? String(forumId) : null);
  const resolvedForumTab = normalizeForumDetailTab(forumTab ?? memory.activeForumTab);
  const searchParams = new URLSearchParams(search);
  const routeTopic = searchParams.get("topic") ?? undefined;
  const resolvedTopic = routeTopic ?? memory.activeTopicFilter;
  const routeKey = resolvedForumId
    ? `forums:detail:${resolvedForumId}:${resolvedForumTab ?? "opinions"}`
    : `forums:overview:${resolvedTab ?? "Home"}:${resolvedTopic ?? "for-you"}`;
  const routeContract = resolveForumsRouteContract(pathname, search);

  return (
    <DynamicScopedViewRoute
      pageKey={resolvedRouteForum ? routeKey : "forums"}
      // The tab is not part of the key: switching tabs inside a forum must not
      // remount the whole Forums interface, only change the shown timeline.
      providerKey={resolvedForumId ? `forums:detail:${resolvedForumId}` : pathname}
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
export function ForumsViewRouteStandalone({ pathname = FORUMS_PATH, search = "", tab, forumId, forumTab, onNavigatePath } = {}) {
  return (
    <ForumsViewRouteView
      pathname={pathname}
      search={search}
      tab={tab}
      forumId={forumId}
      forumTab={forumTab}
      onNavigatePath={onNavigatePath}
    />
  );
}
