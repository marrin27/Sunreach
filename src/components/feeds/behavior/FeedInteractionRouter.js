import {
  createFeedBehaviorContract,
  createFeedInteractionCapabilities,
} from "./FeedBehaviorContract";

export const FEED_INTERACTION_ACTION = {
  card: "card",
  media: "media",
  profile: "profile",
  engagement: "engagement",   
  link: "link",
};

export const FEED_INTERACTION_RESULT = {
  openMedia: "OPEN_MEDIA",
  openDetail: "OPEN_DETAIL",
  openProfile: "OPEN_PROFILE",
  OpenEngagement: "OPEN_ENGAGEMENT",
  noop: "NOOP",
};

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
 * Resolves a feed interaction into a declarative result.
 *
 * Cards, media, profiles, and action buttons all ask this router before
 * executing behavior. That keeps cross-view feed semantics consistent: missing
 * handlers become explicit no-ops instead of ad hoc conditional branches in
 * every renderer.
 *
 * @param {object} [params]
 * @param {string} params.action Feed interaction action id.
 * @param {object|null} params.entity Feed entity being interacted with.
 * @param {object|null} [params.media=null] Media item for media interactions.
 * @param {object|null} [params.profile=null] Profile for author interactions.
 * @param {object|null} params.contract Feed behavior contract.
 * @param {object|null} [params.routeContext=null] Optional route context.
 * @param {object} params.capabilities Fallback capability flags.
 * @returns {object} Declarative interaction result consumed by feed renderers.
 */
export function resolveFeedInteraction({
  action,
  entity,
  media = null,
  profile = null,
  contract,
  routeContext = null,
  capabilities,
} = {}) {
  const behaviorContract = createFeedBehaviorContract(contract);
  const resolvedCapabilities = createFeedInteractionCapabilities(capabilities);

  if (action === FEED_INTERACTION_ACTION.media) {
    if (hasMediaIdentity(media)) {
      return {
        type: FEED_INTERACTION_RESULT.openMedia,
        entity,
        media,
        routeContext,
        contract: behaviorContract,
      };
    }

    return {
      type: FEED_INTERACTION_RESULT.noop,
      reason: "missing-media",
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === FEED_INTERACTION_ACTION.card) {
    if (entity && (behaviorContract.onOpenDetail || resolvedCapabilities.canOpenDetail)) {
      return {
        type: FEED_INTERACTION_RESULT.openDetail,
        entity,
        routeContext,
        contract: behaviorContract,
      };
    }

    return {
      type: FEED_INTERACTION_RESULT.noop,
      reason: "missing-detail-handler",
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === FEED_INTERACTION_ACTION.profile) {
    if (profile && (behaviorContract.onOpenProfile || resolvedCapabilities.canOpenProfile)) {
      return {
        type: FEED_INTERACTION_RESULT.openProfile,
        entity,
        profile,
        routeContext,
        contract: behaviorContract,
      };
    }

    return {
      type: FEED_INTERACTION_RESULT.noop,
      reason: "missing-profile-handler",
      entity,
      profile,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === FEED_INTERACTION_ACTION.action) {
    return {
      type: behaviorContract.onOpenEngagement || resolvedCapabilities.canRunEngagement
        ? FEED_INTERACTION_RESULT.OpenEngagement
        : FEED_INTERACTION_RESULT.noop,
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  if (action === FEED_INTERACTION_ACTION.link) {
    return {
      type: FEED_INTERACTION_RESULT.noop,
      reason: "internal-link",
      entity,
      routeContext,
      contract: behaviorContract,
    };
  }

  return {
    type: FEED_INTERACTION_RESULT.noop,
    reason: "unknown-action",
    entity,
    routeContext,
    contract: behaviorContract,
  };
}
