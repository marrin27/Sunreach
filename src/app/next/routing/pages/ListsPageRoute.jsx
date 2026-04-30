/**
 * @file Ruta de aplicación para ListsPage.
 */
import ListasPage from "../../../../interfaces/Lists";
import ScopedPageRoute from "../state/createScopedPageRoute";
import { LISTS_PATH } from "../helpers/routePaths";

export function ListsPageRouteView({ pathname, listId, onNavigatePath } = {}) {
  return (
    <ScopedPageRoute
      component={ListasPage}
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
