import { translateStatic } from "../../../shared/i18n/translateStatic";

export const HOME_FEED_TAB_IDS = {
  following: "following",
  forums: "forums",
};

export const HOME_FEED_TABS = [
  { id: HOME_FEED_TAB_IDS.following, label: translateStatic("tabs.following", {}, "Siguiendo") },
  { id: HOME_FEED_TAB_IDS.forums, label: translateStatic("tabs.forums", {}, "Foros") },
];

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
