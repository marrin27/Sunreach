import { expectOpenPostDetailCall } from "../../../../../test-utils/posts/postAdapterContractTestUtils";
import { createTrendDetailPostBehaviorContract } from "../trendDetailPostAdapter";

describe("trendDetailPostAdapter", () => {
  it("card-click opens detail with trend origin", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "trend-news-1" };
    const contract = createTrendDetailPostBehaviorContract({
      openPostDetail,
      originPath: "/explore/trend/clima",
      rememberTrendState: jest.fn(),
    });

    contract.onOpenDetail(news);

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/explore/trend/clima",
      },
    });
  });

  it("media-click opens media preserving trend origin", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "trend-news-1" };
    const contract = createTrendDetailPostBehaviorContract({
      openPostDetail,
      originPath: "/explore/trend/clima",
      rememberTrendState: jest.fn(),
    });

    contract.onOpenMedia(news, { id: "trend-media-1", type: "video" });

    expectOpenPostDetailCall(openPostDetail, {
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
