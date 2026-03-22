/**
 * @file Ruta de aplicación para NotificationsPage.
 */
import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notificaciones";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function NotificationsPageRoute() {
  const { tab } = useParams();
  const location = useLocation();

  return (
    <ScopedPageRoute
      component={NotificacionesPage}
      pageKey="notifications"
      providerKey={() => location.pathname}
      scope={{
        routeKey: "notifications",
        initialActiveTab: tab,
      }}
    />
  );
}
