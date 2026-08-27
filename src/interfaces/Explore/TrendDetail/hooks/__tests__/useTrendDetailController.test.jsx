import { useEffect } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";

import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { FeedInteractionProvider, useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { I18nProvider } from "@/i18n/I18nContext";
import useTrendDetailController from "../useTrendDetailController";

function InteractionBridge({ onReady }) {
  const interaction = useFeedInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function buildWrapper({ openFeedDetail = null, onInteractionReady = null } = {}) {
  const appShellValue = {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddNews: jest.fn(),
    onOpenProfile: jest.fn(),
  };

  return function Wrapper({ children }) {
    return (
      <I18nProvider>
        <AppShellProvider value={appShellValue}>
          <FeedInteractionProvider openFeedDetail={openFeedDetail}>
            {onInteractionReady ? <InteractionBridge onReady={onInteractionReady} /> : null}
            {children}
          </FeedInteractionProvider>
        </AppShellProvider>
      </I18nProvider>
    );
  };
}

describe("useTrendDetailController", () => {
  it("external opening uses openFeedDetail routed", async () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    let interactionApi = null;
    const wrapper = buildWrapper({
      openFeedDetail,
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

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { mediaId: "trend-media-1", mediaType: "photo" },
    });
    expect(result.current.selectedNews).toBeNull();
  });

  it("internal card-click continues using TrendDetailFeedAdapter with trend originPath", async () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.trendNews.length).toBeGreaterThan(0);
    });

    const news = result.current.trendNews[0];

    act(() => {
      result.current.trendFeedBehaviorContract.onOpenDetail(news);
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { originPath: "/explore/trend/para-ti-1" },
    });
  });

  it("internal media-click preserves originPath and mediaId", async () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.trendNews.length).toBeGreaterThan(0);
    });

    const news = result.current.trendNews[0];

    act(() => {
      result.current.trendFeedBehaviorContract.onOpenMedia(news, {
        id: "trend-media-1",
        type: "video",
      });
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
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
