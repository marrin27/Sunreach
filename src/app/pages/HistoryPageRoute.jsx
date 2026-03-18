import { useLocation, useParams } from "react-router-dom";
import HistorialPage from "../../interfaces/Historial";
import PageViewStateScope from "../state/PageViewStateScope";

export default function HistoryPageRoute() {
  const { tab } = useParams();
  const location = useLocation();

  return (
    <PageViewStateScope
      pageKey="history"
      providerKey={location.pathname}
      scope={{
        routeKey: "history",
        initialActiveTab: tab,
      }}
    >
      <HistorialPage />
    </PageViewStateScope>
  );
}
