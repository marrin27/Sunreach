import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "@/components/posts/behavior/PostInteractionRouter";

/**
 * Expects that openPostDetail was called with the specified parameters.
 *
 * @param {Function} openPostDetail - Mocked openPostDetail function.
 * @param {Object} params - Expected call parameters.
 * @param {string} params.entityType - Entity type.
 * @param {Object} params.entity - Entity object.
 * @param {Object} [params.options={}] - Options object.
 */
export function expectOpenPostDetailCall(openPostDetail, { entityType, entity, options = {} }) {
  expect(openPostDetail).toHaveBeenCalledWith({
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
export function resolvePostInteractionType({ action, entity, media, profile, contract }) {
  return resolvePostInteraction({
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
export function expectPostMediaInteraction({ contract, entity, media }) {
  expect(
    resolvePostInteractionType({
      action: POST_INTERACTION_ACTION.media,
      entity,
      media,
      contract,
    })
  ).toBe(POST_INTERACTION_RESULT.openMedia);
}

/**
 * Expects post profile interaction to open profile.
 *
 * @param {Object} params - Test parameters.
 * @param {Object} params.contract - Contract object.
 * @param {Object} params.entity - Entity object.
 * @param {Object} params.profile - Profile object.
 */
export function expectPostProfileInteraction({ contract, entity, profile }) {
  expect(
    resolvePostInteractionType({
      action: POST_INTERACTION_ACTION.profile,
      entity,
      profile,
      contract,
    })
  ).toBe(POST_INTERACTION_RESULT.openProfile);
}