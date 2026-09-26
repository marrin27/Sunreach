import FeedRouteService from "@/application/navigation/bridges/post/postRouteService";
import { expectOpenFeedDetailCall } from "@/test-utils/posts/postAdapterContractTestUtils";
import { createSearchResultsFeedBehaviorContract } from "../searchResultsPostAdapter";

describe("searchResultsPostAdapter", () => {
  it("card-click opens detail with search returnTo", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "search-news-1", handle: "@radardeportivo" };
    const contract = createSearchResultsFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/search?q=clima+urbano",
      rememberSearchState: jest.fn(),
    });

    contract.onOpenDetail(news);

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/explore/search?q=clima+urbano",
      },
    });
    expect(
      FeedRouteService.appendReturnTo("/u/radardeportivo/news/search-news-1", "/explore/search?q=clima+urbano")
    ).toBe("/u/radardeportivo/news/search-news-1?returnTo=%2Fexplore%2Fsearch%3Fq%3Dclima%2Burbano");
  });

  it("media-click opens media with mediaId and preserves query", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "search-news-1" };
    const contract = createSearchResultsFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/search?q=clima+urbano",
      rememberSearchState: jest.fn(),
    });

    contract.onOpenMedia(news, { id: "search-media-1", type: "photo" });

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "search-media-1",
        mediaType: "photo",
        originPath: "/explore/search?q=clima+urbano",
      },
    });
    expect(openFeedDetail).toHaveBeenCalled();
  });
});
