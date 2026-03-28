export const HOME_FEED_TAB_IDS = {
  following: "following",
  forums: "forums",
};

const LEGACY_HOME_FEED_TAB_IDS = {
  siguiendo: HOME_FEED_TAB_IDS.following,
  suscripciones: HOME_FEED_TAB_IDS.following,
  foros: HOME_FEED_TAB_IDS.forums,
};

export const HOME_FEED_TABS = [
  { id: HOME_FEED_TAB_IDS.following, label: "Following" },
  { id: HOME_FEED_TAB_IDS.forums, label: "Forums" },
];

export function normalizeHomeFeedTab(tabId) {
  if (!tabId) {
    return HOME_FEED_TAB_IDS.following;
  }

  const normalized = String(tabId).trim().toLowerCase();

  if (normalized === HOME_FEED_TAB_IDS.following || normalized === HOME_FEED_TAB_IDS.forums) {
    return normalized;
  }

  return LEGACY_HOME_FEED_TAB_IDS[normalized] ?? HOME_FEED_TAB_IDS.following;
}
