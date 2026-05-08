/**
 * Default profile tab used by profile routes.
 * @type {string}
 */
export const PROFILE_DEFAULT_TAB = "news";

/**
 * Profile tabs accepted by app-router profile routes.
 * @type {Set<string>}
 */
const PROFILE_ALLOWED_TABS = new Set(["news", "opinions", "lists"]);

/**
 * Normalizes a profile handle route param.
 *
 * @param {string} handleParam - URL-decoded or encoded handle route param.
 * @returns {string|null} Normalized handle including `@`, or null.
 */
export function normalizeProfileHandleFromParam(handleParam) {
  const rawHandle = decodeURIComponent(handleParam ?? "");
  if (!rawHandle.startsWith("@")) {
    return null;
  }

  const cleanHandle = rawHandle.replace(/^@+/, "").trim();
  return cleanHandle ? `@${cleanHandle}` : null;
}

/**
 * Normalizes a profile tab route param.
 *
 * @param {string} tabParam - Profile tab route param.
 * @returns {string|null} Canonical profile tab or null when unsupported.
 */
export function normalizeProfileTab(tabParam) {
  const normalizedTab = String(tabParam ?? "").trim().toLowerCase();

  if (!PROFILE_ALLOWED_TABS.has(normalizedTab)) {
    return null;
  }

  return normalizedTab;
}
