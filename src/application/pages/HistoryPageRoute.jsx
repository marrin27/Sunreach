/**
 * @file Ruta de aplicación para HistoryPage.
 */
import HistoryPage from "@/interfaces/History";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import { HISTORY_PATH } from "@/application/routing/routePaths";

function parseHistoryRouteState(pathname = "") {
  const [, queryString = ""] = String(pathname ?? "").split("?");
  const params = new URLSearchParams(queryString);

  return {
    initialSelectedNewsId: params.get("newsId") ?? null,
    initialConversationMode: params.get("conversation") ?? null,
    initialSelectedCommentId: params.get("commentId") ?? null,
  };
}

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

export function HistoryPageRouteStandalone({ pathname = HISTORY_PATH, tab, onNavigatePath } = {}) {
  return (
    <HistoryPageRouteView
      pathname={pathname}
      tab={tab}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function HistoryPageRoute() {
  return <HistoryPageRouteStandalone />;
}
