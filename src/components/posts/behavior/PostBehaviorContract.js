/**
 * Supported post behavior modes.
 * @type {Object<string, string>}
 */
export const FEED_BEHAVIOR_MODE = {
  routed: "routed",
  embedded: "embedded",
};

/**
 * Checks whether a value is callable.
 *
 * @param {*} value - Candidate value.
 * @returns {boolean} True when the value is a function.
 */
function isFunction(value) {
  return typeof value === "function";
}

/**
 * Normalizes a post behavior contract.
 *
 * Post item components should use this semantic surface for card, media,
 * profile, and action clicks instead of receiving view-specific callbacks.
 *
 * @param {Object} [contract={}] - Partial behavior contract.
 * @returns {Object} Normalized behavior contract.
 */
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
    onOpenProfile: isFunction(contract?.onOpenProfile) ? contract.onOpenProfile : null,};
}

/**
 * Normalizes post interaction capability flags.
 *
 * @param {Object} [capabilities={}] - Partial capability flags.
 * @returns {Object} Boolean capability flags.
 */
export function createFeedInteractionCapabilities(capabilities = {}) {
  return {
    canOpenDetail: Boolean(capabilities?.canOpenDetail),
    canOpenMedia: Boolean(capabilities?.canOpenMedia),
    canOpenProfile: Boolean(capabilities?.canOpenProfile), };
}

export const POST_BEHAVIOR_MODE = FEED_BEHAVIOR_MODE;
export const createPostBehaviorContract = createFeedBehaviorContract;
export const createPostInteractionCapabilities = createFeedInteractionCapabilities;
