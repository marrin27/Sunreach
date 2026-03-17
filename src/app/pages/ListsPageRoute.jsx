import { useLocation, useParams } from "react-router-dom";
import ListasPage from "../../interfaces/Listas";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

export default function ListsPageRoute() {
  const location = useLocation();
  const { listId } = useParams();
  const { memory, remember } = usePageMemory("lists", {});
  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={buildViewStateScopeValue({
        routeKey: "lists",
        memory,
        initialActiveListId: listId ?? memory.activeListId,
        initialSelectedPostId: null,
        onRememberState: remember,
      })}
    >
      <ListasPage />
    </ViewStateScopeProvider>
  );
}
