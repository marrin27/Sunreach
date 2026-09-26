import {
  createPostBehaviorContract,
  createPostInteractionCapabilities,
} from "./PostBehaviorContract";

export const POST_INTERACTION_ACTION = {
  card: "card",
  media: "media",
  profile: "profile",
  link: "link",
};

export const POST_INTERACTION_RESULT = {
  openMedia: "OPEN_MEDIA",
  openDetail: "OPEN_DETAIL",
  openProfile: "OPEN_PROFILE",
  noop: "NOOP",
};

// Backward-compatible aliases.
export const FEED_INTERACTION_ACTION = POST_INTERACTION_ACTION;
export const FEED_INTERACTION_RESULT = POST_INTERACTION_RESULT;

/**
 * Checks whether a media object has enough identity to be routed or previewed.
 *
 * @param {object|null} media Candidate media item.
 * @returns {boolean} True when the media has an id or URL.
 */
function hasMediaIdentity(media) {
  return Boolean(media?.id || media?.url);
}

/**
 * Resolves a post interaction into a declarative result.
 *
 * Cards, media, profiles, and action buttons all ask this router before
 * executing behavior. That keeps cross-view post semantics consistent: missing
 * handlers become explicit no-ops instead of ad hoc conditional branches in
 * every renderer.
 *
 * @param {object} [params]
 * @param {string} params.action Post interaction action id.
 * @param {object|null} params.entity Post entity being interacted with.
 * @param {object|null} [params.media=null] Media item for media interactions.
 * @param {object|null} [params.profile=null] Profile for author interactions.
 * @param {object|null} params.contract Post behavior contract.
 * @param {object|null} [params.routeContext=null] Optional route context.
 * @param {object} params.capabilities Fallback capability flags.
 * @returns {object} Declarative interaction result consumed by post renderers.
 */
export function resolvePostInteraction({
  action,
  entity,
  media = null,
  profile = null,
  contract,
  routeContext = null,
  capabilities,
} = {}) {
  const behaviorContract = createPostBehaviorContract(contract);
  const resolvedCapabilities = createPostInteractionCapabilities(capabilities);

  if (action === POST_INTERACTION_ACTION.media) {
    if (hasMediaIdentity(media)) {
      return {
        type: POST_INTERACTION_RESULT.openMedia,
        entity,
        media,
        routeContext,
        contract: behaviorContract,
      };
    }

    return {
      type: POST_INTERACTION_RESULT.noop,
      reason: "missing-media",
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === POST_INTERACTION_ACTION.card) {
    if (entity && (behaviorContract.onOpenDetail || resolvedCapabilities.canOpenDetail)) {
      return {
        type: POST_INTERACTION_RESULT.openDetail,
        entity,
        routeContext,
        contract: behaviorContract,
      };
    }

    return {
      type: POST_INTERACTION_RESULT.noop,
      reason: "missing-detail-handler",
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === POST_INTERACTION_ACTION.profile) {
    if (profile && (behaviorContract.onOpenProfile || resolvedCapabilities.canOpenProfile)) {
      return {
        type: POST_INTERACTION_RESULT.openProfile,
        entity,
        profile,
        routeContext,
        contract: behaviorContract,
      };
    }

    return {
      type: POST_INTERACTION_RESULT.noop,
      reason: "missing-profile-handler",
      entity,
      profile,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === POST_INTERACTION_ACTION.link) {
    return {
      type: POST_INTERACTION_RESULT.noop,
      reason: "internal-link",
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  return {
    type: POST_INTERACTION_RESULT.noop,
    reason: "unknown-action",
    entity,
    routeContext,
    contract: behaviorContract,
  };
}

// Backward-compatible aliases.
export const resolveFeedInteraction = resolvePostInteraction;