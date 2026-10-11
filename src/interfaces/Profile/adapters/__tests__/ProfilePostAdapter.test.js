import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "@/components/posts/behavior/PostInteractionRouter";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import {
  expectPostProfileInteraction,
  expectOpenPostDetailCall,
} from "@/test-utils/posts/postAdapterContractTestUtils";
import { createProfilePostBehaviorContract } from "../ProfilePostAdapter";

const routeContext = { handle: "radardeportivo", scopeType: "handle" };

describe("ProfilePostAdapter", () => {
  it("news card-click resolves scoped profile detail with Profile returnTo", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "profile-news-1", handle: "@radardeportivo" };
    const contract = createProfilePostBehaviorContract({
      entityType: "news",
      openPostDetail,
      resolveRouteContext: () => routeContext,
      originPath: "/@radardeportivo/tabs/news",
    });

    contract.onOpenDetail(news);

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/@radardeportivo/tabs/news",
        routeContext,
      },
    });
    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: news.id,
        routeContext,
      })
    ).toBe("/u/radardeportivo/news/profile-news-1");
  });

  it("opinion card-click resolves scoped profile detail", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const opinion = { id: "profile-opinion-1", createdBy: { handle: "@radardeportivo" } };
    const contract = createProfilePostBehaviorContract({
      entityType: "opinion",
      openPostDetail,
      resolveRouteContext: () => routeContext,
      originPath: "/@radardeportivo/tabs/opinions",
    });

    contract.onOpenDetail(opinion);

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "opinion",
      entity: opinion,
      options: {
        originPath: "/@radardeportivo/tabs/opinions",
        routeContext,
      },
    });
    expect(
      PostRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: opinion.id,
        routeContext,
      })
    ).toBe("/u/radardeportivo/opinion/profile-opinion-1");
  });

  it("media-click resolves OPEN_MEDIA and preserves mediaId", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "profile-news-1" };
    const media = { id: "profile-media-1", type: "photo" };
    const contract = createProfilePostBehaviorContract({
      entityType: "news",
      openPostDetail,
      resolveRouteContext: () => routeContext,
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
        mediaId: "profile-media-1",
        mediaType: "photo",
        routeContext,
      },
    });
  });

  it("profile-click opens profile from the contract", () => {
    const onOpenProfile = jest.fn();
    const contract = {
      ...createProfilePostBehaviorContract({ entityType: "news" }),
      onOpenProfile,
    };

    expectPostProfileInteraction({
      entity: { id: "profile-news-1" },
      profile: { handle: "@radardeportivo" },
      contract,
    });

    contract.onOpenProfile({ handle: "@radardeportivo" });
    expect(onOpenProfile).toHaveBeenCalledWith({ handle: "@radardeportivo" });
  });

  it("routed-only: returns null when openPostDetail is unavailable (no fallback)", () => {
    const openPostDetail = null;
    const contract = createProfilePostBehaviorContract({
      entityType: "news",
      openPostDetail,
      resolveRouteContext: () => routeContext,
      originPath: "/@radardeportivo/tabs/news",
    });
    const news = { id: "profile-news-1" };

    const result = contract.onOpenDetail(news);

    expect(result).toBe(false);
  });
});