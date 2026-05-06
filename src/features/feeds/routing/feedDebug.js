const FEED_DEBUG_STORAGE_KEY = "app:feed-debug";
const FEED_DEBUG_GLOBAL_FLAG = "__APP_FEED_DEBUG__";

/**
 * Checks whether browser-only debug storage is available.
 *
 * @returns {boolean} True in a browser runtime.
 */
function canUseBrowserRuntime() {
  return typeof window !== "undefined";
}

/**
 * Checks whether feed debug logging is enabled.
 *
 * Debug logging is disabled in production, enabled during SSR tests, and can be
 * toggled in the browser through a global flag or localStorage.
 *
 * @returns {boolean} True when debug logs should be emitted.
 */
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

/**
 * Writes a scoped feed debug log when debug mode is enabled.
 *
 * @param {string} scope - Debug scope name.
 * @param {string} step - Step or event label.
 * @param {*} [payload=null] - Optional debug payload.
 * @returns {void}
 */
export function logFeedDebug(scope, step, payload = null) {
  if (!isFeedDebugEnabled()) return;
  const prefix = `[feed-debug][${scope}] ${step}`;
  if (payload == null) {
    console.log(prefix);
    return;
  }
  console.log(prefix, payload);
}

/**
 * Enables or disables feed debug logging in the browser.
 *
 * @param {boolean} enabled - Whether feed debug logging should be enabled.
 * @returns {void}
 */
export function setFeedDebugEnabled(enabled) {
  if (!canUseBrowserRuntime()) return;
  window[FEED_DEBUG_GLOBAL_FLAG] = Boolean(enabled);
  try {
    window.localStorage?.setItem(FEED_DEBUG_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // noop
  }
}

