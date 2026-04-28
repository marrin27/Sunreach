import { useEffect } from "react";
import { act, renderHook } from "@testing-library/react";

import { AppShellProvider } from "../../../../shared/contexts/AppShellContext";
import { FeedInteractionProvider, useFeedInteraction } from "../../../../shared/contexts/FeedInteractionContext";
import { I18nProvider } from "../../../../shared/contexts/I18nContext";
import useTrendDetailController from "../TrendDetail.logic";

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
  it("apertura externa usa openFeedDetail routed porque TrendDetail no registra handlers legacy", () => {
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

  it("card-click interno sigue usando TrendDetailFeedAdapter con originPath de tendencia", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );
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

  it("media-click interno conserva originPath y mediaId", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openFeedDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "para-ti-1", onCloseTrend: jest.fn() }),
      { wrapper }
    );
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
