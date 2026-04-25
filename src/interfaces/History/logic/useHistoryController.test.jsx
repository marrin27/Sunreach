import { renderHook, act } from "@testing-library/react";
import { AppShellProvider } from "../../../shared/contexts/AppShellContext";
import { FeedInteractionProvider } from "../../../shared/contexts/FeedInteractionContext";
import { ViewStateScopeProvider } from "../../../shared/contexts/ViewStateScopeContext";
import { HISTORY_NEWS } from "../../../features/history/repositories/historyRepository";
import useHistorialController from "./useHistoryController";

function buildWrapper({ openFeedDetail = null } = {}) {
  const appShellValue = {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddNews: jest.fn(),
    onOpenProfile: jest.fn(),
    onSubmitGlobalSearch: jest.fn(),
  };

  return function Wrapper({ children }) {
    return (
      <AppShellProvider value={appShellValue}>
        <ViewStateScopeProvider value={{ routeKey: "history" }}>
          <FeedInteractionProvider openFeedDetail={openFeedDetail}>
            {children}
          </FeedInteractionProvider>
        </ViewStateScopeProvider>
      </AppShellProvider>
    );
  };
}

describe("useHistorialController", () => {
  it("abre detalle local al seleccionar news del historial sin forzar navegación de ruta", () => {
    const openFeedDetail = jest.fn();
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(() => useHistorialController(), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    expect(result.current.selectedNews?.id).toBe(HISTORY_NEWS[0].id);
    expect(openFeedDetail).not.toHaveBeenCalled();
  });
});

