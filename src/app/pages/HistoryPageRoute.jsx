import { useParams } from "react-router-dom";
import HistorialPage from "../../interfaces/Historial";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function HistoryPageRoute() {
  const { tab } = useParams();
  const { memory, remember } = usePageMemory("history", {});
  return (
    <ViewStateScopeProvider value={{ routeKey: "history", initialActiveTab: tab ?? memory.activeTab, ...memory, onRememberState: remember }}>
      <HistorialPage />
    </ViewStateScopeProvider>
  );
}
