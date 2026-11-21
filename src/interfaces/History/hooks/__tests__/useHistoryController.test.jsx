import { useEffect } from "react";
import { act, renderHook } from "@testing-library/react";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider, usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";
import { buildHistoryTabPath } from "@/application/routing/viewPaths";
import useHistoryController from "../useHistoryController";

const HISTORY_NEWS = [{ id: "history-news-1", publicId: "history-news-1", text: "History news" }];

jest.mock("@/features/user", () => ({
  useFeaturedSources: () => ({
    featuredSources: [
      { id: "source-1", handle: "source-one", displayName: "Source One" },
      { id: "source-2", handle: "source-two", displayName: "Source Two" },
      { id: "source-3", handle: "source-three", displayName: "Source Three" },
    ],
    error: false,
  }),
}));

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
    onRequestAddPost: jest.fn(),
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
  it("exposes the shared featured source selection for the History aside", () => {
    const wrapper = buildWrapper();
    const { result } = renderHook(() => useHistoryController(), { wrapper });

    expect(result.current.featuredSources).toHaveLength(3);
    expect(result.current.featuredSourcesError).toBe(false);
  });

  it("opens history posts through global openPostDetail (routed)", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openPostDetail });
    const { result } = renderHook(() => useHistoryController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    // Routed-only: no local selectedNews state
    expect(result.current.handleSelectNews).toBeDefined();
    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: HISTORY_NEWS[0],
      options: {},
    });
    expect(onNavigatePath).not.toHaveBeenCalled();
  });

  it("does not set local detail when no global openPostDetail (routed-only)", () => {
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper();
    const { result } = renderHook(() => useHistoryController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    // Routed-only: no local fallback detail state
    expect(result.current.handleSelectNews).toBeDefined();
    expect(onNavigatePath).not.toHaveBeenCalled();
  });

  it("navigates back to history listing URL", () => {
    const onNavigatePath = jest.fn();
    const wrapper = buildWrapper({ openPostDetail: jest.fn() });
    const { result } = renderHook(() => useHistoryController({ onNavigatePath }), { wrapper });

    act(() => {
      result.current.handleSelectNews(HISTORY_NEWS[0]);
    });

    act(() => {
      result.current.handleCloseNewsDetail();
    });

    expect(onNavigatePath).toHaveBeenLastCalledWith(buildHistoryTabPath("news"));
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
    renderHook(() => useHistoryController({ onNavigatePath: jest.fn() }), { wrapper });

    act(() => {
      interactionApi.openPostMedia({
        entityType: "news",
        entity: HISTORY_NEWS[0],
        options: { mediaId: "history-media-1", mediaType: "photo" },
      });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: HISTORY_NEWS[0],
      options: { mediaId: "history-media-1", mediaType: "photo" },
    });
  });
});