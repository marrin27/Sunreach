import { expectOpenPostDetailCall } from "../../../../test-utils/posts/postAdapterContractTestUtils";
import { createForumPostBehaviorContract } from "../ForumPostAdapter";

describe("ForumPostAdapter", () => {
  it("card opens scoped detail with forum routeContext", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const routeContext = { forum: "forum-tech", scopeType: "forum" };
    const contract = createForumPostBehaviorContract({
      entityType: "news",
      openPostDetail,
      resolveRouteContext: () => routeContext,
    });
    const news = { id: "forum-news-1" };

    contract.onOpenDetail(news);

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: { routeContext },
    });
  });

  it("media opens scoped route/media viewer with mediaId", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const routeContext = { forum: "forum-tech", scopeType: "forum" };
    const contract = createForumPostBehaviorContract({
      entityType: "opinion",
      openPostDetail,
      resolveRouteContext: () => routeContext,
    });
    const opinion = { id: "forum-opinion-1" };

    contract.onOpenMedia(opinion, { id: "forum-media-1", type: "photo" });

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "opinion",
      entity: opinion,
      options: {
        mediaId: "forum-media-1",
        mediaType: "photo",
        routeContext,
      },
    });
  });

  it("routed-only: returns null when openPostDetail is unavailable (no fallback)", () => {
    const openPostDetail = null;
    const routeContext = { forum: "forum-tech", scopeType: "forum" };
    const contract = createForumPostBehaviorContract({
      entityType: "news",
      openPostDetail,
      resolveRouteContext: () => routeContext,
    });
    const news = { id: "forum-news-1" };

    const result = contract.onOpenDetail(news);

    expect(result).toBe(false);
  });
});