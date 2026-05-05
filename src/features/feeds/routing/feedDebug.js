const FEED_DEBUG_STORAGE_KEY = "app:feed-debug";
const FEED_DEBUG_GLOBAL_FLAG = "__APP_FEED_DEBUG__";

function canUseBrowserRuntime() {
  return typeof window !== "undefined";
}

function isFeedDebugEnabled() {
  if (process.env.NODE_ENV === "production") return false;
  if (!canUseBrowserRuntime()) return true;

  if (window[FEED_DEBUG_GLOBAL_FLAG] === true) return true;

  try {
    return window.localStorage?.getItem(FEED_DEBUG_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function logFeedDebug(scope, step, payload = null) {
  if (!isFeedDebugEnabled()) return;
  const prefix = `[feed-debug][${scope}] ${step}`;
  if (payload == null) {
    console.log(prefix);
    return;
  }
  console.log(prefix, payload);
}

export function setFeedDebugEnabled(enabled) {
  if (!canUseBrowserRuntime()) return;
  window[FEED_DEBUG_GLOBAL_FLAG] = Boolean(enabled);
  try {
    window.localStorage?.setItem(FEED_DEBUG_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // noop
  }
}

