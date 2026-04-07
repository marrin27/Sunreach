/**
 * @file Ruta de aplicación para HistoryPage.
 */
import { useLocation, useNavigate, useParams } from "react-router-dom";
import HistorialPage from "../../interfaces/History";
import ScopedPageRoute from "../state/createScopedPageRoute";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function HistoryPageRouteView({ pathname, tab, onNavigatePath } = {}) {
  return (
    <ScopedPageRoute
      component={HistorialPage}
      pageKey="history"
      providerKey={() => pathname}
      scope={{
        routeKey: "history",
        initialActiveTab: tab,
      }}
      getPageProps={() => ({
        onNavigatePath,
      })}
    />
  );
}

export function HistoryPageRouteStandalone({ pathname = "/history", tab, onNavigatePath } = {}) {
  return (
    <HistoryPageRouteView
      pathname={pathname}
      tab={tab}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function HistoryPageRoute() {
  const { tab } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/history" || (location.pathname.startsWith("/history/tabs/") && Boolean(tab)),
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <HistoryPageRouteView
      pathname={location.pathname}
      tab={tab}
      onNavigatePath={navigate}
    />
  );
}
