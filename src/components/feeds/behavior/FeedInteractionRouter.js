import {
  createFeedBehaviorContract,
  createFeedInteractionCapabilities,
} from "./FeedBehaviorContract";

export const FEED_INTERACTION_ACTION = {
  card: "card",
  media: "media",
  profile: "profile",
  action: "action",
  link: "link",
};

export const FEED_INTERACTION_RESULT = {
  openMedia: "OPEN_MEDIA",
  openDetail: "OPEN_DETAIL",
  openProfile: "OPEN_PROFILE",
  openAction: "OPEN_ACTION",
  noop: "NOOP",
};

function hasMediaIdentity(media) {
  return Boolean(media?.id || media?.url);
}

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
      type: behaviorContract.onOpenAction || resolvedCapabilities.canRunAction
        ? FEED_INTERACTION_RESULT.openAction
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
