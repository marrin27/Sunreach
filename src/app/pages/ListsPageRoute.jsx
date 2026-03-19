import { useLocation, useParams } from "react-router-dom";
import ListasPage from "../../interfaces/Listas";
import { createScopedPageRoute } from "../state/createScopedPageRoute";

export default function ListsPageRoute() {
  const location = useLocation();
  const { listId } = useParams();

  const ListsRoute = createScopedPageRoute({
    component: ListasPage,
    pageKey: "lists",
    providerKey: () => location.pathname,
    scope: {
      routeKey: "lists",
      initialActiveListId: listId,
      initialSelectedPostId: null,
    },
  });

  return <ListsRoute />;
}
