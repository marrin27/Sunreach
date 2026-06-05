/**
 * @file Application route for ListsPage.
 */
import ListsPage from "@/interfaces/Lists";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { LISTS_PATH } from "@/application/navigation/paths";

export function ListsViewRouteView({ pathname, listId, onNavigatePath } = {}) {
  return (
    <ScopedViewRoute
      component={ListsPage}
      pageKey="lists"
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

export function ListsViewRouteStandalone({ pathname = LISTS_PATH, listId, onNavigatePath } = {}) {
  return (
    <ListsViewRouteView
      pathname={pathname}
      listId={listId}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function ListsRoute() {
  return <ListsViewRouteStandalone />;
}
