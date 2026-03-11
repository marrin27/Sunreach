import { useParams,useLocation } from "react-router-dom";
import ListasPage from "../../interfaces/Listas";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ListsPageRoute() {
  const location = useLocation();
  const { listId, ownerHandle } = useParams();
  const { memory, remember } = usePageMemory("lists", {});
  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={{
        routeKey: "lists",
        initialActiveListId: listId ?? memory.activeListId,
        routeOwnerHandle: ownerHandle ?? memory.routeOwnerHandle ?? null,
        ...memory,
        initialSelectedPostId: null,
        onRememberState: remember,
      }}
    >
      <ListasPage />
    </ViewStateScopeProvider>
  );
}
