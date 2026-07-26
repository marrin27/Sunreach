import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../FeedInteractionRouter";
import { createHomeFeedBehaviorContract } from "../../../../interfaces/Home/adapters/HomeFeedAdapter";
import { createHistoryFeedBehaviorContract } from "../../../../interfaces/History/adapters/HistoryFeedAdapter";
import { createProfileFeedBehaviorContract } from "../../../../interfaces/Profile/adapters/ProfileFeedAdapter";
import { createTrendDetailFeedBehaviorContract } from "../../../../interfaces/Explore/TrendDetail/adapters/trendDetailFeedAdapter";
import { createSearchResultsFeedBehaviorContract } from "../../../../interfaces/Explore/SearchResults/adapters/searchResultsFeedAdapter";
import { createListDetailFeedBehaviorContract } from "../../../../interfaces/Lists/adapters/ListDetailFeedAdapter";
import { createForumFeedBehaviorContract } from "../../../../interfaces/Forums/adapters/ForumFeedAdapter";
import { createAddNewsToListFeedBehaviorContract } from "../../../../interfaces/Lists/adapters/AddNewsToListFeedAdapter";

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
  ["Home", () => createHomeFeedBehaviorContract({ openFeedDetail: jest.fn(), setSelectedNewsId: jest.fn() })],
  ["History", () => createHistoryFeedBehaviorContract({ openFeedDetail: jest.fn() })],
  [
    "Profile",
    () =>
      createProfileFeedBehaviorContract({
        entityType: "news",
        openFeedDetail: jest.fn(),
        resolveRouteContext: () => ({ handle: "radardeportivo", scopeType: "handle" }),
      }),
  ],
  ["TrendDetail", () => createTrendDetailFeedBehaviorContract({ openFeedDetail: jest.fn() })],
  ["SearchResults", () => createSearchResultsFeedBehaviorContract({ openFeedDetail: jest.fn() })],
  ["ListDetail", () => createListDetailFeedBehaviorContract({ openFeedDetail: jest.fn() })],
  [
    "ForumDetail",
    () =>
      createForumFeedBehaviorContract({
        entityType: "news",
        openFeedDetail: jest.fn(),
        resolveRouteContext: () => ({ forum: "foro-tech", scopeType: "forum" }),
      }),
  ],
];

describe("Feed semantics are stable across routed views", () => {
  it.each(routedContracts)("%s: card-click => OPEN_DETAIL", (_name, buildContract) => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.card,
        entity,
        contract: buildContract(),
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openDetail);
  });

  it.each(routedContracts)("%s: media-click => OPEN_MEDIA", (_name, buildContract) => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.media,
        entity,
        media,
        contract: buildContract(),
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openMedia);
  });

  it.each(routedContracts)("%s: profile-click => OPEN_PROFILE", (_name, buildContract) => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.profile,
        entity,
        profile,
        contract: withProfile(buildContract()),
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openProfile);
  });

  it.each(routedContracts)("%s: action-click no abre detalle", (_name, buildContract) => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.action,
        entity,
        contract: buildContract(),
      }).type
    ).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });

  it.each(routedContracts)("%s: link-click no abre detalle", (_name, buildContract) => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.link,
        entity,
        contract: buildContract(),
      }).type
    ).toBe(FEED_INTERACTION_RESULT.noop);
  });
});

describe("AddNewsToList feed semantics", () => {
  it("card-click usa preview local declarado", () => {
    const onPreviewNews = jest.fn();
    const contract = createAddNewsToListFeedBehaviorContract({ onPreviewNews });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.card,
      entity,
      contract,
    });
    interaction.contract.onOpenDetail(entity);

    expect(interaction.type).toBe(FEED_INTERACTION_RESULT.openDetail);
    expect(onPreviewNews).toHaveBeenCalledWith(entity, {});
  });

  it("media-click resuelve media y puede caer a preview local controlado", () => {
    const onPreviewNews = jest.fn();
    const contract = createAddNewsToListFeedBehaviorContract({ onPreviewNews });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.media,
      entity,
      media,
      contract,
    });
    interaction.contract.onOpenMedia(entity, media);

    expect(interaction.type).toBe(FEED_INTERACTION_RESULT.openMedia);
    expect(onPreviewNews).toHaveBeenCalledWith(entity, {
      mediaId: "media-1",
      mediaType: "photo",
    });
  });

  it("acciones de aÃ±adir/quitar no abren detalle", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.action,
        entity,
        contract: createAddNewsToListFeedBehaviorContract({ onPreviewNews: jest.fn() }),
      }).type
    ).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });
});
