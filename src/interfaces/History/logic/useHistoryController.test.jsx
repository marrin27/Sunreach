import { useEffect } from "react";
import { act, renderHook } from "@testing-library/react";
import { AppShellProvider } from "../../../shared/contexts/AppShellContext";
import { FeedInteractionProvider, useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { ViewStateScopeProvider } from "../../../shared/contexts/ViewStateScopeContext";
import { HISTORY_NEWS } from "../../../features/history/repositories/historyRepository";
import { buildHistorialTabPath } from "../../../app/next/routing/helpers/viewRouteHelpers";
import useHistorialController from "./useHistoryController";

function InteractionBridge({ onReady }) {
  const interaction = useFeedInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function buildWrapper({
  openFeedDetail = null,
  viewStateScope = { routeKey: "history" },
  onInteractionReady = null,
} = {}) {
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
            {onInteractionReady ? <InteractionBridge onReady={onInteractionReady} /> : null}
            {children}
          </FeedInteractionProvider>
        </ViewStateScopeProvider>
      </AppShellProvider>
    );
  };
}

describe("useHistorialController", () => {
  it("abre feeds de historial mediante openFeedDetail global", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(() => useHistorialController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    expect(result.current.selectedNews).toBeNull();
    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: HISTORY_NEWS[0],
      options: {},
    });
    expect(onNavigatePath).not.toHaveBeenCalled();
  });

  it("usa detalle local solo como fallback si no hay openFeedDetail global", () => {
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper();
    const { result } = renderHook(() => useHistorialController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    expect(result.current.selectedNews?.id).toBe(HISTORY_NEWS[0].id);
    expect(onNavigatePath).not.toHaveBeenCalled();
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

  it("hidrata detalle local desde initialSelectedNewsId valido sin depender de openFeedDetail global", () => {
    const validWrapper = buildWrapper({
      viewStateScope: {
        routeKey: "/history/tabs/news?newsId=historial-news-1",
        initialActiveTab: "news",
        initialSelectedNewsId: "historial-news-1",
      },
    });
    const { result: validResult } = renderHook(() => useHistorialController(), { wrapper: validWrapper });
    expect(validResult.current.selectedNews?.id).toBe("historial-news-1");
  });

  it("apertura externa usa openFeedDetail routed porque History ya no registra handlers legacy", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    let interactionApi = null;
    const wrapper = buildWrapper({
      openFeedDetail,
      onInteractionReady: (api) => {
        interactionApi = api;
      },
    });
    const { result } = renderHook(() => useHistorialController({ onNavigatePath: jest.fn() }), { wrapper });

    act(() => {
      interactionApi.openNewsDetail(HISTORY_NEWS[0], {
        mediaId: "history-media-1",
        mediaType: "photo",
      });
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: HISTORY_NEWS[0],
      options: { mediaId: "history-media-1", mediaType: "photo" },
    });
    expect(result.current.selectedNews).toBeNull();
  });
});
