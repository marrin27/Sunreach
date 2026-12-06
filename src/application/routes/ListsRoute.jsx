/**
 * @file Application route for ListsPage.
 */
import ListsPage from "@/interfaces/Lists";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { LISTS_PATH } from "@/application/routing/paths";

/**
 * Renders Lists inside a page-memory scope.
 *
 * @param {Object} props Route props.
 * @returns {import("react").ReactElement} Scoped Lists route.
 */
export function ListsViewRouteView({ pathname, listId, onNavigatePath } = {}) {
  return (
    <ScopedViewRoute
      component={ListsPage}
      pageKey={listId ? `lists:${listId}` : "lists"}
      providerKey={() => pathname}
      scope={{
        routeKey: "lists",
        initialActiveListId: listId,
        initialSelectedNewsId: null,
      }}
      getPageProps={() => ({
        onNavigatePath,
      })}
    />
  );
}

/**
 * Renders Lists outside the route host with default route values.
 *
 * @param {Object} [props={}] Standalone route props.
 * @returns {import("react").ReactElement} Lists route view.
 */
export function ListsViewRouteStandalone({ pathname = LISTS_PATH, listId, onNavigatePath } = {}) {
  return (
    <ListsViewRouteView
      pathname={pathname}
      listId={listId}
      onNavigatePath={onNavigatePath}
    />
  );
}

