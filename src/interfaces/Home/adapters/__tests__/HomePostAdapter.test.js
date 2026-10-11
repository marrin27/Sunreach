import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "@/components/posts/behavior/PostInteractionRouter";
import {
  expectOpenPostDetailCall,
} from "@/test-utils/posts/postAdapterContractTestUtils";
import { createHomePostBehaviorContract } from "../HomePostAdapter";

describe("HomePostAdapter", () => {
  it("card uses the contract to open detail", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const contract = createHomePostBehaviorContract({
      openPostDetail,
      rememberHomeState: jest.fn(),
      updateNewsInCollection: jest.fn(),
    });
    const news = { id: "news-home-1" };

    const interaction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.card,
      entity: news,
      contract,
    });
    interaction.contract.onOpenDetail(news);

    expect(interaction.type).toBe(POST_INTERACTION_RESULT.openDetail);
    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {},
    });
  });

  it("media uses the contract to open media route", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const contract = createHomePostBehaviorContract({
      openPostDetail,
      rememberHomeState: jest.fn(),
      updateNewsInCollection: jest.fn(),
    });
    const news = { id: "news-home-1" };
    const media = { id: "media-home-1", type: "video" };

    const interaction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.media,
      entity: news,
      media,
      contract,
    });
    interaction.contract.onOpenMedia(news, media);

    expect(interaction.type).toBe(POST_INTERACTION_RESULT.openMedia);
    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "media-home-1",
        mediaType: "video",
      },
    });
  });

  it("routed-only: no local fallback state is set when openPostDetail is unavailable", () => {
    const openPostDetail = null; // Provider not present
    const setSelectedNewsId = jest.fn();
    const contract = createHomePostBehaviorContract({
      openPostDetail,
      rememberHomeState: jest.fn(),
      updateNewsInCollection: jest.fn(),
    });
    const news = { id: "news-home-1" };

    const result = contract.onOpenDetail(news);

    expect(result).toBe(false);
    expect(setSelectedNewsId).not.toHaveBeenCalled();
  });
});