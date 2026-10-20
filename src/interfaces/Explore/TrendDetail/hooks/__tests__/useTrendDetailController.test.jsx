import { useEffect } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";

import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider, usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { I18nProvider } from "@/i18n/I18nContext";
import useTrendDetailController from "../useTrendDetailController";

function InteractionBridge({ onReady }) {
  const interaction = usePostInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function buildWrapper({ openPostDetail = null, onInteractionReady = null } = {}) {
  const appShellValue = {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddPost: jest.fn(),
    onOpenProfile: jest.fn(),
  };

  return function Wrapper({ children }) {
    return (
      <I18nProvider>
        <AppShellProvider value={appShellValue}>
          <PostInteractionProvider openPostDetail={openPostDetail}>
            {onInteractionReady ? <InteractionBridge onReady={onInteractionReady} /> : null}
            {children}
          </PostInteractionProvider>
        </AppShellProvider>
      </I18nProvider>
    );
  };
}

describe("useTrendDetailController", () => {
  it("external opening uses openPostDetail routed", async () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    let interactionApi = null;
    const wrapper = buildWrapper({
      openPostDetail,
      onInteractionReady: (api) => {
        interactionApi = api;
      },
    });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.trendNews.length).toBeGreaterThan(0);
    });

    const news = result.current.trendNews[0];

    act(() => {
      interactionApi.openNewsDetail(news, {
        mediaId: "trend-media-1",
        mediaType: "photo",
      });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { mediaId: "trend-media-1", mediaType: "photo" },
    });
    expect(result.current.selectedNews).toBeNull();
  });

  it("internal card-click continues using TrendDetailPostAdapter with trend originPath", async () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openPostDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.trendNews.length).toBeGreaterThan(0);
    });

    const news = result.current.trendNews[0];

    act(() => {
      result.current.trendPostBehaviorContract.onOpenDetail(news);
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { originPath: "/explore/trend/para-ti-1" },
    });
  });

  it("internal media-click preserves originPath and mediaId", async () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openPostDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.trendNews.length).toBeGreaterThan(0);
    });

    const news = result.current.trendNews[0];

    act(() => {
      result.current.trendPostBehaviorContract.onOpenMedia(news, {
        id: "trend-media-1",
        type: "video",
      });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: {
        mediaId: "trend-media-1",
        mediaType: "video",
        originPath: "/explore/trend/para-ti-1",
      },
    });
  });
});
