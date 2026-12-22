import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "../PostInteractionRouter";
import { createHomePostBehaviorContract } from "@/interfaces/Home/adapters/HomePostAdapter";
import { createHistoryPostBehaviorContract } from "@/interfaces/History/adapters/HistoryPostAdapter";
import { createProfilePostBehaviorContract } from "@/interfaces/Profile/adapters/ProfilePostAdapter";
import { createTrendDetailPostBehaviorContract } from "@/interfaces/Explore/TrendDetail/adapters/trendDetailPostAdapter";
import { createSearchResultsPostBehaviorContract } from "@/interfaces/Explore/SearchResults/adapters/searchResultsPostAdapter";
import { createListDetailPostBehaviorContract } from "@/interfaces/Lists/adapters/ListDetailPostAdapter";
import { createForumPostBehaviorContract } from "@/interfaces/Forums/adapters/ForumPostAdapter";
import { createAddNewsToListPostBehaviorContract } from "@/interfaces/Lists/adapters/AddNewsToListPostAdapter";

const entity = { id: "news-1", handle: "@radardeportivo" };
const media = { id: "media-1", type: "photo" };
const profile = { handle: "@radardeportivo" };

function withProfile(contract) {
  return {
    ...contract,
    onOpenProfile: jest.fn(),
  };
}

const routedContracts = [
  ["Home", () => createHomePostBehaviorContract({ openPostDetail: jest.fn(), setSelectedNewsId: jest.fn() })],
  ["History", () => createHistoryPostBehaviorContract({ openPostDetail: jest.fn() })],
  [
    "Profile",
    () =>
      createProfilePostBehaviorContract({
        entityType: "news",
        openPostDetail: jest.fn(),
        resolveRouteContext: () => ({ handle: "radardeportivo", scopeType: "handle" }),
      }),
  ],
  ["TrendDetail", () => createTrendDetailPostBehaviorContract({ openPostDetail: jest.fn() })],
  ["SearchResults", () => createSearchResultsPostBehaviorContract({ openPostDetail: jest.fn() })],
  ["ListDetail", () => createListDetailPostBehaviorContract({ openPostDetail: jest.fn() })],
  [
    "ForumDetail",
    () =>
      createForumPostBehaviorContract({
        entityType: "news",
        openPostDetail: jest.fn(),
        resolveRouteContext: () => ({ forum: "forum-tech", scopeType: "forum" }),
      }),
  ],
];

describe("Post semantics are stable across routed views", () => {
  it.each(routedContracts)("%s: card-click => OPEN_DETAIL", (_name, buildContract) => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.card,
        entity,
        contract: buildContract(),
      }).type
    ).toBe(POST_INTERACTION_RESULT.openDetail);
  });

  it.each(routedContracts)("%s: media-click => OPEN_MEDIA", (_name, buildContract) => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.media,
        entity,
        media,
        contract: buildContract(),
      }).type
    ).toBe(POST_INTERACTION_RESULT.openMedia);
  });

  it.each(routedContracts)("%s: profile-click => OPEN_PROFILE", (_name, buildContract) => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.profile,
        entity,
        profile,
        contract: withProfile(buildContract()),
      }).type
    ).toBe(POST_INTERACTION_RESULT.openProfile);
  });

  it.each(routedContracts)("%s: link-click does not open detail", (_name, buildContract) => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.link,
        entity,
        contract: buildContract(),
      }).type
    ).toBe(POST_INTERACTION_RESULT.noop);
  });
});

describe("AddNewsToList post semantics", () => {
  it("card-click uses declared local preview", () => {
    const onPreviewNews = jest.fn();
    const contract = createAddNewsToListPostBehaviorContract({ onPreviewNews });

    const interaction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.card,
      entity,
      contract,
    });
    interaction.contract.onOpenDetail(entity);

    expect(interaction.type).toBe(POST_INTERACTION_RESULT.openDetail);
    expect(onPreviewNews).toHaveBeenCalledWith(entity, {});
  });

  it("media-click resolves media and may fall to controlled local preview", () => {
    const onPreviewNews = jest.fn();
    const contract = createAddNewsToListPostBehaviorContract({ onPreviewNews });

    const interaction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.media,
      entity,
      media,
      contract,
    });
    interaction.contract.onOpenMedia(entity, media);

    expect(interaction.type).toBe(POST_INTERACTION_RESULT.openMedia);
    expect(onPreviewNews).toHaveBeenCalledWith(entity, {
      mediaId: "media-1",
      mediaType: "photo",
    });
  });

});
