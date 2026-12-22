import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "@/components/posts/behavior/PostInteractionRouter";
import {
  expectOpenPostDetailCall,
} from "@/test-utils/posts/postAdapterContractTestUtils";
import { createAddNewsToListPostBehaviorContract } from "../AddNewsToListPostAdapter";

describe("AddNewsToListPostAdapter", () => {
  it("card-click previews the news explicitly", () => {
    const onPreviewNews = jest.fn();
    const news = { id: "candidate-news-1" };
    const contract = createAddNewsToListPostBehaviorContract({
      onPreviewNews,
      originPath: "/lists/lista-1",
    });

    contract.onOpenDetail(news);

    expect(onPreviewNews).toHaveBeenCalledWith(news, {});
  });

  it("media-click opens media routed and preserves list returnTo", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const onPreviewNews = jest.fn();
    const news = { id: "candidate-news-1" };
    const media = { id: "candidate-media-1", type: "photo" };
    const contract = createAddNewsToListPostBehaviorContract({
      openPostDetail,
      originPath: "/lists/lista-1",
      onPreviewNews,
    });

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
        mediaId: "candidate-media-1",
        mediaType: "photo",
        originPath: "/lists/lista-1",
      },
    });
    expect(onPreviewNews).not.toHaveBeenCalled();
  });

});
