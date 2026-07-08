import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../../../components/feeds/behavior/FeedInteractionRouter";
import {
  expectFeedActionDoesNotOpenDetail,
  expectOpenFeedDetailCall,
} from "../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createHomeFeedBehaviorContract } from "../HomeFeedAdapter";

describe("HomeFeedAdapter", () => {
  it("card usa el contrato para abrir detalle", () => {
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

  it("media usa el contrato para abrir ruta de media", () => {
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

  it("action no resuelve apertura de detalle", () => {
    const contract = createHomeFeedBehaviorContract({
      openFeedDetail: jest.fn(),
    });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.action,
      entity: { id: "news-home-1" },
      contract,
    });

    expectFeedActionDoesNotOpenDetail({
      entity: { id: "news-home-1" },
      contract,
    });
    expect(interaction.type).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });
});
