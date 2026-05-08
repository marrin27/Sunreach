import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../components/feeds/behavior/FeedInteractionRouter";

/**
 * Expects that openFeedDetail was called with the specified parameters.
 *
 * @param {Function} openFeedDetail - Mocked openFeedDetail function.
 * @param {Object} params - Expected call parameters.
 * @param {string} params.entityType - Entity type.
 * @param {Object} params.entity - Entity object.
 * @param {Object} [params.options={}] - Options object.
 */
export function expectOpenFeedDetailCall(openFeedDetail, { entityType, entity, options = {} }) {
  expect(openFeedDetail).toHaveBeenCalledWith({
    entityType,
    entity,
    options,
  });
}

/**
 * Resolves the feed interaction type for given parameters.
 *
 * @param {Object} params - Interaction parameters.
 * @param {string} params.action - Action type.
 * @param {Object} params.entity - Entity object.
 * @param {Object} [params.media] - Media object.
 * @param {Object} [params.profile] - Profile object.
 * @param {Object} params.contract - Contract object.
 * @returns {string} Interaction type.
 */
export function resolveFeedInteractionType({ action, entity, media, profile, contract }) {
  return resolveFeedInteraction({
    action,
    entity,
    media,
    profile,
    contract,
  }).type;
}

/**
 * Expects that the feed action does not open detail.
 *
 * @param {Object} params - Test parameters.
 * @param {Object} params.contract - Contract object.
 * @param {Object} params.entity - Entity object.
 */
export function expectFeedActionDoesNotOpenDetail({ contract, entity }) {
  expect(
    resolveFeedInteractionType({
      action: FEED_INTERACTION_ACTION.action,
      entity,
      contract,
    })
  ).not.toBe(FEED_INTERACTION_RESULT.openDetail);
}

/**
 * Expects feed media interaction to open media.
 *
 * @param {Object} params - Test parameters.
 * @param {Object} params.contract - Contract object.
 * @param {Object} params.entity - Entity object.
 * @param {Object} params.media - Media object.
 */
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

/**
 * Expects feed profile interaction to open profile.
 *
 * @param {Object} params - Test parameters.
 * @param {Object} params.contract - Contract object.
 * @param {Object} params.entity - Entity object.
 * @param {Object} params.profile - Profile object.
 */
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
