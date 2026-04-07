/**
 * @file Ruta de aplicación para HistoryPage.
 */
import HistorialPage from "../../interfaces/History";
import ScopedPageRoute from "../state/createScopedPageRoute";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function HistoryPageRouteView({ pathname, tab, onNavigatePath } = {}) {
export function HistoryPageRouteView({ pathname, tab, onNavigatePath } = {}) {
  return (
    <ScopedPageRoute
      component={HistorialPage}
      pageKey="history"
      providerKey={() => pathname}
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
  return <HistoryPageRouteStandalone />;
}
