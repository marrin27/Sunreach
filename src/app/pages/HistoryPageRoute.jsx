import { useLocation, useParams } from "react-router-dom";
import HistorialPage from "../../interfaces/Historial";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

export default function HistoryPageRoute() {
  const { tab } = useParams();
  const location = useLocation();
  const { memory, remember } = usePageMemory("history", {});

  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={buildViewStateScopeValue({
        routeKey: "history",
        memory,
        initialActiveTab: tab ?? memory.activeTab,
        onRememberState: remember,
      })}
    >      
    <HistorialPage />
    </ViewStateScopeProvider>
  );
}
