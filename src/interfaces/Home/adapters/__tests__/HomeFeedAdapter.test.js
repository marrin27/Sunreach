import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "@/components/posts/behavior/FeedInteractionRouter";
import {
  expectOpenFeedDetailCall,
} from "@/test-utils/posts/feedAdapterContractTestUtils";
import { createHomeFeedBehaviorContract } from "../HomeFeedAdapter";

describe("HomeFeedAdapter", () => {
  it("card uses the contract to open detail", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const contract = createHomeFeedBehaviorContract({
      openFeedDetail,
      rememberHomeState: jest.fn(),
      captureDetailReturnSnapshot: jest.fn(),
      setSelectedNewsId: jest.fn(),
    });
    const news = { id: "news-home-1" };

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.card,
      entity: news,
      contract,
    });
    interaction.contract.onOpenDetail(news);

    expect(interaction.type).toBe(FEED_INTERACTION_RESULT.openDetail);
    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {},
    });
  });

  it("media uses the contract to open media route", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const contract = createHomeFeedBehaviorContract({
      openFeedDetail,
      rememberHomeState: jest.fn(),
      captureDetailReturnSnapshot: jest.fn(),
      setSelectedNewsId: jest.fn(),
    });
    const news = { id: "news-home-1" };
    const media = { id: "media-home-1", type: "video" };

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
        mediaId: "media-home-1",
        mediaType: "video",
      },
    });
  });
});