import { expectOpenFeedDetailCall } from "../../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createTrendDetailFeedBehaviorContract } from "../trendDetailFeedAdapter";

describe("trendDetailFeedAdapter", () => {
  it("card-click abre detalle con origen de tendencia", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "trend-news-1" };
    const contract = createTrendDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/trend/clima",
      rememberTrendState: jest.fn(),
    });

    contract.onOpenDetail(news);

    expect(expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/explore/trend/clima",
      },
    })).toBeDefined();
  });

  it("media-click abre media conservando origen de tendencia", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "trend-news-1" };
    const contract = createTrendDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/trend/clima",
      rememberTrendState: jest.fn(),
    });

    contract.onOpenMedia(news, { id: "trend-media-1", type: "video" });

    expect(expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "trend-media-1",
        mediaType: "video",
        originPath: "/explore/trend/clima",
      },
    })).toBeDefined();
  });
});
