/**
 * @file Ruta de aplicación para ListsPage.
 */
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ListasPage from "../../interfaces/Lists";
import ScopedPageRoute from "../state/createScopedPageRoute";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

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

export function ListsPageRouteStandalone({ pathname = "/lists", listId, onNavigatePath } = {}) {
  return (
    <ListsPageRouteView
      pathname={pathname}
      listId={listId}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function ListsPageRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const { listId } = useParams();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/lists" || (location.pathname.startsWith("/lists/") && Boolean(listId)),
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <ListsPageRouteView
      pathname={location.pathname}
      listId={listId}
      onNavigatePath={navigate}
    />
  );
}
