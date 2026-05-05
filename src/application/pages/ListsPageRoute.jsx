/**
 * @file Ruta de aplicación para ListsPage.
 */
import ListsPage from "@/interfaces/Lists";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import { LISTS_PATH } from "@/application/routing/routePaths";

export function ListsPageRouteView({ pathname, listId, onNavigatePath } = {}) {
  return (
    <ScopedPageRoute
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

export function ListsPageRouteStandalone({ pathname = LISTS_PATH, listId, onNavigatePath } = {}) {
  return (
    <ListsPageRouteView
      pathname={pathname}
      listId={listId}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function ListsPageRoute() {
  return <ListsPageRouteStandalone />;
}
