import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "@/components/posts/behavior/FeedInteractionRouter";
import FeedRouteService from "@/application/navigation/bridges/post/feedRouteService";
import {  expectFeedProfileInteraction,
  expectOpenFeedDetailCall,
} from "@/test-utils/posts/feedAdapterContractTestUtils";
import { createListDetailFeedBehaviorContract } from "../ListDetailFeedAdapter";

describe("ListDetailFeedAdapter", () => {
  it("card-click opens detail with list returnTo", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "list-news-1", handle: "@radardeportivo" };
    const contract = createListDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/lists/lista-1",
    });

    contract.onOpenDetail(news);

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/lists/lista-1",
      },
    });
    expect(FeedRouteService.appendReturnTo("/u/radardeportivo/news/list-news-1", "/lists/lista-1")).toBe(
      "/u/radardeportivo/news/list-news-1?returnTo=%2Flists%2Flista-1"
    );
  });

  it("media-click resolves OPEN_MEDIA and preserves mediaId", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "list-news-1" };
    const media = { id: "list-media-1", type: "video" };
    const contract = createListDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/lists/lista-1",
    });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.media,
      entity: news,
      media,
      contract,
    });
    interaction.contract.onOpenMedia(news, media);

    expect(interaction.type).toBe(FEED_INTERACTION_RESULT.openMedia);
    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "list-media-1",
        mediaType: "video",
        originPath: "/lists/lista-1",
      },
    });
  });

  it("profile-click opens profile if the contract declares it", () => {
    const onOpenProfile = jest.fn();
    const contract = {
      ...createListDetailFeedBehaviorContract({ originPath: "/lists/lista-1" }),
      onOpenProfile,
    };

    expectFeedProfileInteraction({
      entity: { id: "list-news-1" },
      profile: { handle: "@ana" },
      contract,
    });

    contract.onOpenProfile({ handle: "@ana" });

    expect(onOpenProfile).toHaveBeenCalledWith({ handle: "@ana" });
  });
});
