export const FEED_BEHAVIOR_MODE = {
  routed: "routed",
  embedded: "embedded",
};

// FeedBehaviorContract is the only supported semantic surface for card, media,
// profile and action clicks. Legacy props such as onSelect are detected by
// FeedItemList compatibility code, ignored, and must not be used in new integrations.
function isFunction(value) {
  return typeof value === "function";
}

export function createFeedBehaviorContract(contract = {}) {
  const mode =
    contract?.mode === FEED_BEHAVIOR_MODE.routed
      ? FEED_BEHAVIOR_MODE.routed
      : FEED_BEHAVIOR_MODE.embedded;

  return {
    mode,
    entityType: contract?.entityType ?? "news",
    scopeResolver: isFunction(contract?.scopeResolver) ? contract.scopeResolver : null,
    onOpenDetail: isFunction(contract?.onOpenDetail) ? contract.onOpenDetail : null,
    onOpenMedia: isFunction(contract?.onOpenMedia) ? contract.onOpenMedia : null,
    onOpenProfile: isFunction(contract?.onOpenProfile) ? contract.onOpenProfile : null,
    onOpenAction: isFunction(contract?.onOpenAction) ? contract.onOpenAction : null,
    legacy: contract?.legacy ?? null,
  };
}

export function createFeedInteractionCapabilities(capabilities = {}) {
  return {
    canOpenDetail: Boolean(capabilities?.canOpenDetail),
    canOpenMedia: Boolean(capabilities?.canOpenMedia),
    canOpenProfile: Boolean(capabilities?.canOpenProfile),
    canRunAction: Boolean(capabilities?.canRunAction),
  };
}
