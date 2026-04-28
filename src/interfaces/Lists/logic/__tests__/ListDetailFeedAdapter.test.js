import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../../../components/feeds/behavior/FeedInteractionRouter";
import FeedRouteService from "../../../../app/next/routing/feedRouteService";
import { createListDetailFeedBehaviorContract } from "../ListDetailFeedAdapter";

describe("ListDetailFeedAdapter", () => {
  it("card-click abre detalle con returnTo de lista", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "list-news-1" };
    const contract = createListDetailFeedBehaviorContract({
      openFeedDetail,
      originPath: "/lists/lista-1",
    });

    contract.onOpenDetail(news);

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: {
        originPath: "/lists/lista-1",
      },
    });
    expect(FeedRouteService.appendReturnTo("/news/list-news-1", "/lists/lista-1")).toBe(
      "/news/list-news-1?returnTo=%2Flists%2Flista-1"
    );
  });

  it("media-click resuelve OPEN_MEDIA y conserva mediaId", () => {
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
    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: {
        mediaId: "list-media-1",
        mediaType: "video",
        originPath: "/lists/lista-1",
      },
    });
  });

  it("acciones internas de lista no abren detalle", () => {
    const contract = createListDetailFeedBehaviorContract({
      openFeedDetail: jest.fn(),
      originPath: "/lists/lista-1",
    });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.action,
      entity: { id: "list-news-1" },
      contract,
    });

    expect(interaction.type).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });

  it("profile-click abre perfil si el contrato lo declara", () => {
    const onOpenProfile = jest.fn();
    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.profile,
      entity: { id: "list-news-1" },
      profile: { handle: "@ana" },
      contract: {
        ...createListDetailFeedBehaviorContract({ originPath: "/lists/lista-1" }),
        onOpenProfile,
      },
    });

    interaction.contract.onOpenProfile({ handle: "@ana" });

    expect(interaction.type).toBe(FEED_INTERACTION_RESULT.openProfile);
    expect(onOpenProfile).toHaveBeenCalledWith({ handle: "@ana" });
  });
});
