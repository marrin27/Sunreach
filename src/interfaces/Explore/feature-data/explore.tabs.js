/**
 * Explore tab descriptors.
 *
 * UI configuration for the Explore interface, not fixture content — lives
 * beside `explore.trends.js` and `explore.limits.js`, same pattern
 * NotificationsPage uses for `NOTIFICATION_TABS`.
 *
 * @type {Array<Object>}
 */
import { EXPLORE_TAB_IDS } from "@/features/explore/model/exploreTabs";

const EXPLORE_TAB_LABEL_KEYS = {
  "for-you": "explore.tabs.forYou",
  sports: "explore.tabs.sports",
  culture: "explore.tabs.culture",
  tech: "explore.tabs.tech",
  business: "explore.tabs.business",
  health: "explore.tabs.health",
  world: "explore.tabs.world",
};

export const EXPLORE_TABS = EXPLORE_TAB_IDS.map((id) => ({
  id,
  labelKey: EXPLORE_TAB_LABEL_KEYS[id] ?? `explore.tabs.${id}`,
}));