import { renderHook, act } from "@testing-library/react";
import { AppShellProvider } from "../../../shared/contexts/AppShellContext";
import { FeedInteractionProvider } from "../../../shared/contexts/FeedInteractionContext";
import { ViewStateScopeProvider } from "../../../shared/contexts/ViewStateScopeContext";
import { HISTORY_NEWS } from "../../../features/history/repositories/historyRepository";
import {
  buildHistorialNewsDetailPath,
  buildHistorialTabPath,
} from "../../../app/next/routing/helpers/viewRouteHelpers";
import useHistorialController from "./useHistoryController";

function buildWrapper({ openFeedDetail = null, viewStateScope = { routeKey: "history" } } = {}) {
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
        <ViewStateScopeProvider value={viewStateScope}>
          <FeedInteractionProvider openFeedDetail={openFeedDetail}>
            {children}
          </FeedInteractionProvider>
        </ViewStateScopeProvider>
      </AppShellProvider>
    );
  };
}

describe("useHistorialController", () => {
  it("abre detalle local y sincroniza URL al seleccionar news del historial sin forzar openFeedDetail global", () => {
    const openFeedDetail = jest.fn();
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(() => useHistorialController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    expect(result.current.selectedNews?.id).toBe(HISTORY_NEWS[0].id);
    expect(openFeedDetail).not.toHaveBeenCalled();
    expect(onNavigatePath).toHaveBeenCalledWith(
      buildHistorialNewsDetailPath(HISTORY_NEWS[0].id, { tabId: "news" })
    );
  });

  it("cierra detalle local y vuelve a la URL de listado de historial", () => {
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openFeedDetail: jest.fn() });
    const { result } = renderHook(() => useHistorialController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    act(() => {
      result.current.handleCloseNewsDetail();
    });

    expect(result.current.selectedNews).toBeNull();
    expect(onNavigatePath).toHaveBeenLastCalledWith(buildHistorialTabPath("news"));
  });

  it("hidrata detalle local desde initialSelectedNewsId válido e ignora IDs inválidos", () => {
    const validWrapper = buildWrapper({
      viewStateScope: {
        routeKey: "/history/tabs/news?newsId=historial-news-1",
        initialActiveTab: "news",
        initialSelectedNewsId: "historial-news-1",
      },
    });
    const { result: validResult } = renderHook(() => useHistorialController(), { wrapper: validWrapper });
    expect(validResult.current.selectedNews?.id).toBe("historial-news-1");

    const invalidWrapper = buildWrapper({
      viewStateScope: {
        routeKey: "/history/tabs/news?newsId=no-existe",
        initialActiveTab: "news",
        initialSelectedNewsId: "no-existe",
      },
    });
    const { result: invalidResult } = renderHook(() => useHistorialController(), { wrapper: invalidWrapper });
    expect(invalidResult.current.selectedNews).toBeNull();
  });
});
