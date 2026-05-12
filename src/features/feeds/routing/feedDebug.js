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
 * Writes a scoped feed debug log when debug mode is enabled.
 *
 * @param {string} scope - Debug scope name.
 * @param {string} step - Step or event label.
 * @param {*} [payload=null] - Optional debug payload.
 * @returns {void}
 */
export function logFeedDebug() {
  // noop: feed route diagnostics should not emit browser or test console output.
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

