/**
 * @file Ruta de aplicación para ListsPage.
 */
import { useLocation, useParams } from "react-router-dom";
import ListasPage from "../../interfaces/Listas";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function ListsPageRoute() {
  const location = useLocation();
  const { listId } = useParams();

  return (
    <ScopedPageRoute
      component={ListasPage}
      pageKey="lists"
      providerKey={() => location.pathname}
      scope={{
        routeKey: "lists",
        initialActiveListId: listId,
        initialSelectedPostId: null,
      }}
    />
  );
}
