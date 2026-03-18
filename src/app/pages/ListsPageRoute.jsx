import { useLocation, useParams } from "react-router-dom";
import ListasPage from "../../interfaces/Listas";
import PageViewStateScope from "../state/PageViewStateScope";

export default function ListsPageRoute() {
  const location = useLocation();
  const { listId } = useParams();
  return (
    <PageViewStateScope
      pageKey="lists"
      providerKey={location.pathname}
      scope={{
        routeKey: "lists",
        initialActiveListId: listId,
        initialSelectedPostId: null,
      }}
    >
      <ListasPage />
    </PageViewStateScope>
  );
}
