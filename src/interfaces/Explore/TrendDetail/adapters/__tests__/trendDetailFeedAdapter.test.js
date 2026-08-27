import { expectOpenFeedDetailCall } from "../../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createTrendDetailFeedBehaviorContract } from "../trendDetailFeedAdapter";

describe("trendDetailFeedAdapter", () => {
  it("card-click opens detail with trend origin", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "trend-news-1" };
    const contract = createTrendDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/trend/clima",
      rememberTrendState: jest.fn(),
    });

    contract.onOpenDetail(news);

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/explore/trend/clima",
      },
    });
  });

  it("media-click opens media preserving trend origin", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "trend-news-1" };
    const contract = createTrendDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/trend/clima",
      rememberTrendState: jest.fn(),
    });

    contract.onOpenMedia(news, { id: "trend-media-1", type: "video" });

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "trend-media-1",
        mediaType: "video",
        originPath: "/explore/trend/clima",
      },
    });
  });
});
