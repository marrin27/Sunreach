import { useLocation, useParams } from "react-router-dom";
import HistorialPage from "../../interfaces/Historial";
import { createScopedPageRoute } from "../state/createScopedPageRoute";

export default function HistoryPageRoute() {
  const { tab } = useParams();
  const location = useLocation();

  const HistoryRoute = createScopedPageRoute({
    component: HistorialPage,
    pageKey: "history",
    providerKey: () => location.pathname,
    scope: {
      routeKey: "history",
      initialActiveTab: tab,
    },
  });

  return <HistoryRoute />;
}
