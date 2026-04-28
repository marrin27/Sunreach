import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../components/feeds/behavior/FeedInteractionRouter";

export function expectOpenFeedDetailCall(openFeedDetail, { entityType, entity, options = {} }) {
  expect(openFeedDetail).toHaveBeenCalledWith({
    entityType,
    entity,
    options,
  });
}

export function resolveFeedInteractionType({ action, entity, media, profile, contract }) {
  return resolveFeedInteraction({
    action,
    entity,
    media,
    profile,
    contract,
  }).type;
}

export function expectFeedActionDoesNotOpenDetail({ contract, entity }) {
  expect(
    resolveFeedInteractionType({
      action: FEED_INTERACTION_ACTION.action,
      entity,
      contract,
    })
  ).not.toBe(FEED_INTERACTION_RESULT.openDetail);
}

export function expectFeedMediaInteraction({ contract, entity, media }) {
  expect(
    resolveFeedInteractionType({
      action: FEED_INTERACTION_ACTION.media,
      entity,
      media,
      contract,
    })
  ).toBe(FEED_INTERACTION_RESULT.openMedia);
}

export function expectFeedProfileInteraction({ contract, entity, profile }) {
  expect(
    resolveFeedInteractionType({
      action: FEED_INTERACTION_ACTION.profile,
      entity,
      profile,
      contract,
    })
  ).toBe(FEED_INTERACTION_RESULT.openProfile);
}
