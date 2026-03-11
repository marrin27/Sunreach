import { useParams } from "react-router-dom";
import ListasPage from "../../interfaces/Listas";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ListsPageRoute() {
  const { listId } = useParams();
  const { memory, remember } = usePageMemory("lists", {});
  return (
    <ViewStateScopeProvider
      value={{
        routeKey: "lists",
        initialActiveListId: listId ?? memory.activeListId,
        ...memory,
        initialSelectedPostId: null,
        onRememberState: remember,
      }}
    >
      <ListasPage />
    </ViewStateScopeProvider>
  );
}
