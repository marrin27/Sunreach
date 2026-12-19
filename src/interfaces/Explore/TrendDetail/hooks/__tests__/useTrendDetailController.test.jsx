import { useEffect } from "react";
import { act, renderHook } from "@testing-library/react";

import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider, usePostInteraction } from "@/components/posts/contexts";
import { I18nProvider } from "@/i18n/I18nContext";
import useTrendDetailController from "../useTrendDetailController";

const mockTrendNewsResolvers = [];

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

jest.mock("../../../ExploreDataProvider", () => {
  const exploreTimelines = {
    "for-you": {
      entries: [{ id: "for-you-spotlight", voices: [] }],
    },
  };

  return {
    useExploreData: () => ({ exploreTimelines, isLoading: false }),
  };
});

jest.mock("../../feature-data/trendDetail.news", () => ({
  listTrendNewsPage: jest.fn(
    () =>
      new Promise((resolve) => {
        mockTrendNewsResolvers.push((items) => resolve({ items, nextCursor: null, hasMore: false }));
      })
  ),
}));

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

async function resolveTrendNews() {
  const resolve = mockTrendNewsResolvers.shift();
  if (!resolve) {
    throw new Error("Expected the trend controller to request news.");
  }

  await act(async () => {
    resolve([{ id: "news-1", media: null, attachments: { media: [], links: [] } }]);
    await Promise.resolve();
  });
}

describe("useTrendDetailController", () => {
  it("uses the shared featured source selection", () => {
    const wrapper = buildWrapper();
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "not-loaded", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    expect(result.current.featuredSources).toHaveLength(3);
    expect(result.current.featuredSourcesError).toBe(false);
  });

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
      () => useTrendDetailController({ trendId: "for-you-spotlight", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await resolveTrendNews();
    expect(result.current.trendNews).toHaveLength(1);

    const news = result.current.trendNews[0];

    act(() => {
      interactionApi.openPostMedia({
        entityType: "news",
        entity: news,
        options: {
          mediaId: "trend-media-1",
          mediaType: "photo",
        },
      });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { mediaId: "trend-media-1", mediaType: "photo" },
    });
    expect(result.current.selectedNews).toBeUndefined();
  });

  it("internal card-click continues using TrendDetailPostAdapter with trend originPath", async () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openPostDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "for-you-spotlight", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await resolveTrendNews();
    expect(result.current.trendNews).toHaveLength(1);

    const news = result.current.trendNews[0];

    act(() => {
      result.current.trendPostBehaviorContract.onOpenDetail(news);
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { originPath: "/explore/trend/for-you-spotlight" },
    });
  });

  it("internal media-click preserves originPath and mediaId", async () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const wrapper = buildWrapper({ openPostDetail });
    const { result } = renderHook(
      () => useTrendDetailController({ trendId: "for-you-spotlight", onCloseTrend: jest.fn() }),
      { wrapper }
    );

    await resolveTrendNews();
    expect(result.current.trendNews).toHaveLength(1);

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
        originPath: "/explore/trend/for-you-spotlight",
      },
    });
  });
});
