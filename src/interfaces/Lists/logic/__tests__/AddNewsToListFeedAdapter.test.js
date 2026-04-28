import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../../../components/feeds/behavior/FeedInteractionRouter";
import { createAddNewsToListFeedBehaviorContract } from "../AddNewsToListFeedAdapter";

describe("AddNewsToListFeedAdapter", () => {
  it("card-click previsualiza la noticia de forma explÃ­cita", () => {
    const onPreviewNews = jest.fn();
    const news = { id: "candidate-news-1" };
    const contract = createAddNewsToListFeedBehaviorContract({
      onPreviewNews,
      originPath: "/lists/lista-1",
    });

    contract.onOpenDetail(news);

    expect(onPreviewNews).toHaveBeenCalledWith(news, {});
  });

  it("media-click abre media routed y conserva returnTo de lista", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const onPreviewNews = jest.fn();
    const news = { id: "candidate-news-1" };
    const media = { id: "candidate-media-1", type: "photo" };
    const contract = createAddNewsToListFeedBehaviorContract({
      openFeedDetail,
      originPath: "/lists/lista-1",
      onPreviewNews,
    });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.media,
      entity: news,
      media,
      contract,
    });
    interaction.contract.onOpenMedia(news, media);

    expect(interaction.type).toBe(FEED_INTERACTION_RESULT.openMedia);
    expect(openFeedDetail).toHaveBeenCalledWith({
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

  it("acciones de aÃ±adir/quitar no abren detalle accidentalmente", () => {
    const contract = createAddNewsToListFeedBehaviorContract({
      openFeedDetail: jest.fn(),
      onPreviewNews: jest.fn(),
    });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.action,
      entity: { id: "candidate-news-1" },
      contract,
    });

    expect(interaction.type).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });
});
