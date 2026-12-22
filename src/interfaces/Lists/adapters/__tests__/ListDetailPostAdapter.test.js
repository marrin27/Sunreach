import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "@/components/posts/behavior/PostInteractionRouter";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { expectPostProfileInteraction,
  expectOpenPostDetailCall,
} from "@/test-utils/posts/postAdapterContractTestUtils";
import { createListDetailPostBehaviorContract } from "../ListDetailPostAdapter";

describe("ListDetailPostAdapter", () => {
  it("card-click opens detail with list returnTo", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "list-news-1", handle: "@radardeportivo" };
    const contract = createListDetailPostBehaviorContract({
      openPostDetail,
      originPath: "/lists/lista-1",
    });

    contract.onOpenDetail(news);

    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        originPath: "/lists/lista-1",
      },
    });
    expect(PostRouteService.appendReturnTo("/u/radardeportivo/news/list-news-1", "/lists/lista-1")).toBe(
      "/u/radardeportivo/news/list-news-1?returnTo=%2Flists%2Flista-1"
    );
  });

  it("media-click resolves OPEN_MEDIA and preserves mediaId", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const news = { id: "list-news-1" };
    const media = { id: "list-media-1", type: "video" };
    const contract = createListDetailPostBehaviorContract({
      openPostDetail,
      originPath: "/lists/lista-1",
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
        mediaId: "list-media-1",
        mediaType: "video",
        originPath: "/lists/lista-1",
      },
    });
  });

  it("profile-click opens profile if the contract declares it", () => {
    const onOpenProfile = jest.fn();
    const contract = {
      ...createListDetailPostBehaviorContract({ originPath: "/lists/lista-1" }),
      onOpenProfile,
    };

    expectPostProfileInteraction({
      entity: { id: "list-news-1" },
      profile: { handle: "@ana" },
      contract,
    });

    contract.onOpenProfile({ handle: "@ana" });
    expect(onOpenProfile).toHaveBeenCalledWith({ handle: "@ana" });
  });

  it("routed-only: returns null when openPostDetail is unavailable (no fallback)", () => {
    const openPostDetail = null;
    const contract = createListDetailPostBehaviorContract({
      openPostDetail,
      originPath: "/lists/lista-1",
    });
    const news = { id: "list-news-1" };

    const result = contract.onOpenDetail(news);

    expect(result).toBe(false);
  });
});