import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../../../components/feeds/behavior/FeedInteractionRouter";
import FeedRouteService from "../../../../application/navigation/bridges/feed/feedRouteService";
import {
  expectFeedProfileInteraction,
  expectOpenFeedDetailCall,
} from "../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createProfileFeedBehaviorContract } from "../ProfileFeedAdapter";

const routeContext = { handle: "radardeportivo", scopeType: "handle" };

describe("ProfileFeedAdapter", () => {
  it("news card-click resuelve detalle scoped de perfil con returnTo de Profile", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "profile-news-1", handle: "@radardeportivo" };
    const contract = createProfileFeedBehaviorContract({
      entityType: "news",
      openFeedDetail,
      resolveRouteContext: () => routeContext,
      originPath: "/@radardeportivo/tabs/news",
    });

    contract.onOpenDetail(news);

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/@radardeportivo/tabs/news",
        routeContext,
      },
    });
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: news.id,
        routeContext,
      })
    ).toBe("/u/radardeportivo/news/profile-news-1");
  });

  it("opinion card-click resuelve detalle scoped de perfil", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const opinion = { id: "profile-opinion-1", createdBy: { handle: "@radardeportivo" } };
    const contract = createProfileFeedBehaviorContract({
      entityType: "opinion",
      openFeedDetail,
      resolveRouteContext: () => routeContext,
      originPath: "/@radardeportivo/tabs/opinions",
    });

    contract.onOpenDetail(opinion);

    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "opinion",
      entity: opinion,
      options: {
        originPath: "/@radardeportivo/tabs/opinions",
        routeContext,
      },
    });
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: opinion.id,
        routeContext,
      })
    ).toBe("/u/radardeportivo/opinion/profile-opinion-1");
  });

  it("media-click resuelve OPEN_MEDIA y conserva mediaId", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "profile-news-1" };
    const media = { id: "profile-media-1", type: "photo" };
    const contract = createProfileFeedBehaviorContract({
      entityType: "news",
      openFeedDetail,
      resolveRouteContext: () => routeContext,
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
        mediaId: "profile-media-1",
        mediaType: "photo",
        routeContext,
      },
    });
  });

  it("profile-click abre perfil desde el contrato", () => {
    const onOpenProfile = jest.fn();
    const contract = {
      ...createProfileFeedBehaviorContract({ entityType: "news" }),
      onOpenProfile,
    };

    expectFeedProfileInteraction({
      entity: { id: "profile-news-1" },
      profile: { handle: "@radardeportivo" },
      contract,
    });

    contract.onOpenProfile({ handle: "@radardeportivo" });
    expect(onOpenProfile).toHaveBeenCalledWith({ handle: "@radardeportivo" });
  });
});
