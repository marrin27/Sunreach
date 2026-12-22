import { translateStatic } from "@/i18n/translation";

/**
 * Canonical Home post tab ids.
 * @type {Object<string, string>}
 */
export const HOME_POST_TAB_IDS = {
  following: "following",
  forums: "forums",
};

/**
 * Home post tabs shown by the Home interface.
 * @type {Array<Object>}
 */
export const HOME_POST_TABS = [
  { id: HOME_POST_TAB_IDS.following, label: translateStatic("tabs.following", {}, "Following") },
  { id: HOME_POST_TAB_IDS.forums, label: translateStatic("tabs.forums", {}, "Forums") },
];

/**
 * Normalizes Home post tab route params.
 *
 * @param {string} tabId - Route tab id.
 * @returns {string} Canonical Home post tab id.
 */
export function normalizeHomePostTab(tabId) {
  if (!tabId) {
    return HOME_POST_TAB_IDS.following;
  }

  const normalized = String(tabId).trim().toLowerCase();

  if (normalized === HOME_POST_TAB_IDS.following || normalized === HOME_POST_TAB_IDS.forums) {
    return normalized;
  }

  return HOME_POST_TAB_IDS.following;
}
