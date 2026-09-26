import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "@/components/posts/behavior/PostInteractionRouter";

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
 * Resolves the post interaction type for given parameters.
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
 * Expects post media interaction to open media.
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
 * Expects post profile interaction to open profile.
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