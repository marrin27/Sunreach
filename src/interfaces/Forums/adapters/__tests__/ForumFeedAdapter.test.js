import { expectOpenFeedDetailCall } from "../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createForumFeedBehaviorContract } from "../ForumFeedAdapter";

describe("ForumFeedAdapter", () => {
  it("card abre detalle scoped con routeContext de foro", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const routeContext = { forum: "foro-tech", scopeType: "forum" };
    const contract = createForumFeedBehaviorContract({
      entityType: "news",
      openFeedDetail,
      resolveRouteContext: () => routeContext,
      afterOpen: jest.fn(),
    });
    const news = { id: "forum-news-1" };

    contract.onOpenDetail(news);

    expect(expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: { routeContext },
    })).toBeDefined();
  });

  it("media abre ruta/media viewer scoped con mediaId", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const routeContext = { forum: "foro-tech", scopeType: "forum" };
    const contract = createForumFeedBehaviorContract({
      entityType: "opinion",
      openFeedDetail,
      resolveRouteContext: () => routeContext,
    });
    const opinion = { id: "forum-opinion-1" };

    contract.onOpenMedia(opinion, { id: "forum-media-1", type: "photo" });

    expect(expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "opinion",
      entity: opinion,
      options: {
        mediaId: "forum-media-1",
        mediaType: "photo",
        routeContext,
      },
    })).toBeDefined();
  });
});
