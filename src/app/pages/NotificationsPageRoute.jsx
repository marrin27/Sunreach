import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notificaciones";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

export default function NotificationsPageRoute() {
  const { tab } = useParams();
  const location = useLocation();
  const { memory, remember } = usePageMemory("notifications", {});
  return (
    <ViewStateScopeProvider
    key={location.pathname}
      value={buildViewStateScopeValue({
        routeKey: "notifications",
        memory,
        initialActiveTab: tab ?? memory.activeTab,
        feedSelection: null,
        selectedFeedEntity: null,
        onRememberState: remember,
      })}
    >
      <NotificacionesPage />
    </ViewStateScopeProvider>
  );
}
