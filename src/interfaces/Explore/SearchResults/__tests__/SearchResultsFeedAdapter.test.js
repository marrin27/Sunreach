import FeedRouteService from "../../../../app/next/routing/feedRouteService";
import { createSearchResultsFeedBehaviorContract } from "../SearchResultsFeedAdapter";

describe("SearchResultsFeedAdapter", () => {
  it("card-click abre detalle con returnTo de bÃºsqueda", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "search-news-1" };
    const contract = createSearchResultsFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/search?q=clima+urbano",
      rememberSearchState: jest.fn(),
    });

    contract.onOpenDetail(news);

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: {
        originPath: "/explore/search?q=clima+urbano",
      },
    });
    expect(
      FeedRouteService.appendReturnTo("/news/search-news-1", "/explore/search?q=clima+urbano")
    ).toBe("/news/search-news-1?returnTo=%2Fexplore%2Fsearch%3Fq%3Dclima%2Burbano");
  });

  it("media-click abre media con mediaId y conserva query", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "search-news-1" };
    const contract = createSearchResultsFeedBehaviorContract({
      openFeedDetail,
      originPath: "/explore/search?q=clima+urbano",
      rememberSearchState: jest.fn(),
    });

    contract.onOpenMedia(news, { id: "search-media-1", type: "photo" });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: {
        mediaId: "search-media-1",
        mediaType: "photo",
        originPath: "/explore/search?q=clima+urbano",
      },
    });
  });
});
