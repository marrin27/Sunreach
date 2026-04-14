const FEED_SCOPE_DEBUG_PREFIX = "[debug][feed-scope]";

function isDebugEnabled() {
  return process.env.NODE_ENV !== "production";
}

export function logFeedScopeDebug(step, payload = {}) {
  if (!isDebugEnabled()) {
    return;
  }

  console.log(`${FEED_SCOPE_DEBUG_PREFIX} ${step}`, payload);
}

