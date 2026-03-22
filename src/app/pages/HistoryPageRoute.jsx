/**
 * @file Ruta de aplicación para HistoryPage.
 */
import { useLocation, useParams } from "react-router-dom";
import HistorialPage from "../../interfaces/Historial";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function HistoryPageRoute() {
  const { tab } = useParams();
  const location = useLocation();

  return (
    <ScopedPageRoute
      component={HistorialPage}
      pageKey="history"
      providerKey={() => location.pathname}
      scope={{
        routeKey: "history",
        initialActiveTab: tab,
      }}
    />
  );
}
