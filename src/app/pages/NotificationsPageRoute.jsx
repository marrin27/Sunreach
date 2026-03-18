import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notificaciones";
import PageViewStateScope from "../state/PageViewStateScope";

export default function NotificationsPageRoute() {
  const { tab } = useParams();
  const location = useLocation();
  return (
    <PageViewStateScope
      pageKey="notifications"
      providerKey={location.pathname}
      scope={{
        routeKey: "notifications",
        initialActiveTab: tab,
      }}
    >
      <NotificacionesPage />
    </PageViewStateScope>
  );
}
