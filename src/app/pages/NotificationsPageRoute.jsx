import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notificaciones";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function NotificationsPageRoute() {
  const { tab } = useParams();
  const location = useLocation();
  const { memory, remember } = usePageMemory("notifications", {});
  return (
    <ViewStateScopeProvider
    key={location.pathname}
      value={{
        routeKey: "notifications",
        initialActiveTab: tab ?? memory.activeTab,
        ...memory,
        feedSelection: null,
        selectedFeedEntity: null,
        onRememberState: remember,
      }}
    >
      <NotificacionesPage />
    </ViewStateScopeProvider>
  );
}
