/**
 * @file Route adapter for History and its embedded feed-detail state.
 */
import HistoryPage from "@/interfaces/History";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import { HISTORY_PATH } from "@/application/navigation/paths";

/**
 * Extracts feed-detail state encoded in the History route query.
 *
 * History can deep-link directly into a news detail or comment thread. The route
 * adapter keeps that query parsing out of the interface so `HistoryPage` only
 * receives scoped initial state.
 *
 * @param {string} [pathname=""] - History path that may include a query string.
 * @returns {{initialSelectedNewsId: string|null, initialConversationMode: string|null, initialSelectedCommentId: string|null}} Initial detail state.
 */
function parseHistoryRouteState(pathname = "") {
  const [, queryString = ""] = String(pathname ?? "").split("?");
  const params = new URLSearchParams(queryString);

  return {
    initialSelectedNewsId: params.get("newsId") ?? null,
    initialConversationMode: params.get("conversation") ?? null,
    initialSelectedCommentId: params.get("commentId") ?? null,
  };
}

/**
 * Hydrates History route params into a scoped page route.
 *
 * @param {Object} [props={}] - Route props.
 * @param {string} [props.pathname] - Current History path.
 * @param {string} [props.tab] - History tab route id.
 * @param {Function} [props.onNavigatePath] - Navigation callback.
 * @returns {import("react").ReactElement} Scoped History route.
 */
export function HistoryPageRouteView({ pathname, tab, onNavigatePath } = {}) {
  const routeState = parseHistoryRouteState(pathname);

  return (
    <ScopedPageRoute
      component={HistoryPage}
      pageKey="history"
      providerKey={() => pathname}
      scope={{
        routeKey: pathname ?? "history",
        initialActiveTab: tab,
        initialSelectedNewsId: routeState.initialSelectedNewsId,
        initialConversationMode: routeState.initialConversationMode,
        initialSelectedCommentId: routeState.initialSelectedCommentId,
      }}
      getPageProps={() => ({
        onNavigatePath,
      })}
    />
  );
}

/**
 * Renders History outside the Next route host with default path values.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} History route view.
 */
export function HistoryPageRouteStandalone({ pathname = HISTORY_PATH, tab, onNavigatePath } = {}) {
  return (
    <HistoryPageRouteView
      pathname={pathname}
      tab={tab}
      onNavigatePath={onNavigatePath}
    />
  );
}

/**
 * Default History route entry.
 *
 * @returns {import("react").ReactElement} History route.
 */
export default function HistoryPageRoute() {
  return <HistoryPageRouteStandalone />;
}
