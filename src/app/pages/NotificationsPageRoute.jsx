import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notificaciones";
import { createScopedPageRoute } from "../state/createScopedPageRoute";

export default function NotificationsPageRoute() {
  const { tab } = useParams();
  const location = useLocation();

  const NotificationsRoute = createScopedPageRoute({
    component: NotificacionesPage,
    pageKey: "notifications",
    providerKey: () => location.pathname,
    scope: {
      routeKey: "notifications",
      initialActiveTab: tab,
    },
  });

  return <NotificationsRoute />;
}
