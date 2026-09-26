import { useEffect } from "react";
import { act, renderHook } from "@testing-library/react";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider, usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";
import { HISTORY_NEWS } from "@/features/history/repositories/history.repository";
import { buildHistoryTabPath } from "@/application/routing/viewPaths";
import useHistoryController from "../useHistoryController";

function InteractionBridge({ onReady }) {
  const interaction = usePostInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function buildWrapper({
  openPostDetail = null,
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
          <PostInteractionProvider openPostDetail={openPostDetail}>
            {onInteractionReady ? <InteractionBridge onReady={onInteractionReady} /> : null}
            {children}
          </PostInteractionProvider>
        </ViewStateScopeProvider>
      </AppShellProvider>
    );
  };
}

describe("useHistoryController", () => {
  it("opens history posts through global openPostDetail", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openPostDetail });
    const { result } = renderHook(() => useHistoryController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    expect(result.current.selectedNews).toBeNull();
    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: HISTORY_NEWS[0],
      options: {},
    });
    expect(onNavigatePath).not.toHaveBeenCalled();
  });

  it("uses local detail only as fallback if there is no global openPostDetail", () => {
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper();
    const { result } = renderHook(() => useHistoryController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    expect(result.current.selectedNews?.id).toBe(HISTORY_NEWS[0].id);
    expect(onNavigatePath).not.toHaveBeenCalled();
  });

  it("closes local detail and returns to the history listing URL", () => {
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openPostDetail: jest.fn() });
    const { result } = renderHook(() => useHistoryController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    act(() => {
      result.current.handleCloseNewsDetail();
    });

    expect(result.current.selectedNews).toBeNull();
    expect(onNavigatePath).toHaveBeenLastCalledWith(buildHistoryTabPath("news"));
  });

  it("hydrates local detail from valid initialSelectedNewsId without depending on global openPostDetail", () => {
    const validWrapper = buildWrapper({
      viewStateScope: {
        routeKey: "/history/tabs/news",
        initialActiveTab: "news",
        initialSelectedNewsId: HISTORY_NEWS[0].id,
      },
    });
    const { result: validResult } = renderHook(() => useHistoryController(), { wrapper: validWrapper });
    expect(validResult.current.selectedNews?.id).toBe(HISTORY_NEWS[0].id);
  });

  it("external opening uses routed openPostDetail", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    let interactionApi = null;
    const wrapper = buildWrapper({
      openPostDetail,
      onInteractionReady: (api) => {
        interactionApi = api;
      },
    });
    const { result } = renderHook(() => useHistoryController({ onNavigatePath: jest.fn() }), { wrapper });

    act(() => {
      interactionApi.openNewsDetail(HISTORY_NEWS[0], {
        mediaId: "history-media-1",
        mediaType: "photo",
      });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: HISTORY_NEWS[0],
      options: { mediaId: "history-media-1", mediaType: "photo" },
    });
    expect(result.current.selectedNews).toBeNull();
  });
});
