import { translateStatic } from "@/i18n/translateStatic";

/**
 * Canonical Home feed tab ids.
 * @type {Object<string, string>}
 */
export const HOME_FEED_TAB_IDS = {
  following: "following",
  forums: "forums",
};

/**
 * Home feed tabs shown by the Home interface.
 * @type {Array<Object>}
 */
export const HOME_FEED_TABS = [
  { id: HOME_FEED_TAB_IDS.following, label: translateStatic("tabs.following", {}, "Following") },
  { id: HOME_FEED_TAB_IDS.forums, label: translateStatic("tabs.forums", {}, "Forums") },
];

/**
 * Normalizes Home feed tab route params.
 *
 * @param {string} tabId - Route tab id.
 * @returns {string} Canonical Home feed tab id.
 */
export function normalizeHomeFeedTab(tabId) {
  if (!tabId) {
    return HOME_FEED_TAB_IDS.following;
  }

  const normalized = String(tabId).trim().toLowerCase();

  if (normalized === HOME_FEED_TAB_IDS.following || normalized === HOME_FEED_TAB_IDS.forums) {
    return normalized;
  }

  return HOME_FEED_TAB_IDS.following;
}
