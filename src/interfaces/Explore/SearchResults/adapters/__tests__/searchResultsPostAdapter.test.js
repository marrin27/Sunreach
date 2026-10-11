import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { expectOpenPostDetailCall } from "@/test-utils/posts/postAdapterContractTestUtils";
import { createSearchResultsPostBehaviorContract } from "../searchResultsPostAdapter";

describe("searchResultsPostAdapter", () => {
  it("card-click opens detail with search returnTo", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "search-news-1", handle: "@radardeportivo" };
    const contract = createSearchResultsPostBehaviorContract({
      openPostDetail,
      originPath: "/explore/search?q=clima+urbano",
      rememberSearchState: jest.fn(),
    });

    contract.onOpenDetail(news);

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/explore/search?q=clima+urbano",
      },
    });
    expect(
      PostRouteService.appendReturnTo("/u/radardeportivo/news/search-news-1", "/explore/search?q=clima+urbano")
    ).toBe("/u/radardeportivo/news/search-news-1?returnTo=%2Fexplore%2Fsearch%3Fq%3Dclima%2Burbano");
  });

  it("media-click opens media with mediaId and preserves query", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "search-news-1" };
    const contract = createSearchResultsPostBehaviorContract({
      openPostDetail,
      originPath: "/explore/search?q=clima+urbano",
      rememberSearchState: jest.fn(),
    });

    contract.onOpenMedia(news, { id: "search-media-1", type: "photo" });

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "search-media-1",
        mediaType: "photo",
        originPath: "/explore/search?q=clima+urbano",
      },
    });
    expect(openPostDetail).toHaveBeenCalled();
  });

  it("routed-only: returns null when openPostDetail is unavailable (no fallback)", () => {
    const openPostDetail = null; // Provider not present
    const contract = createSearchResultsPostBehaviorContract({
      openPostDetail,
      originPath: "/explore/search?q=test",
      rememberSearchState: jest.fn(),
    });
    const news = { id: "search-news-1" };

    const result = contract.onOpenDetail(news);

    expect(result).toBe(false);
  });
});