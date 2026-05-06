/**
 * Shared feed action definitions used by news and opinion cards.
 * @type {Array<Object>}
 */
const COMMON_ACTIONS = [
  { key: "replies", labelKey: "feed.actions.reply", icon: "fa-regular fa-comment-dots", activeIcon: "fa-solid fa-comment-dots", interactive: true },
  { key: "retweets", labelKey: "feed.actions.renews", icon: "fa-regular fa-share-from-square", activeIcon: "fa-solid fa-share-from-square", interactive: true },
  { key: "likes", labelKey: "feed.actions.like", icon: "fa-regular fa-thumbs-up", activeIcon: "fa-solid fa-thumbs-up", interactive: true },
  { key: "dislikes", labelKey: "feed.actions.dislike", icon: "fa-regular fa-thumbs-down", activeIcon: "fa-solid fa-thumbs-down", interactive: true },
  { key: "views", labelKey: "feed.actions.views", icon: "fa-solid fa-chart-simple", activeIcon: "fa-solid fa-chart-simple", interactive: false },
];

/**
 * Returns common feed action definitions.
 *
 * @returns {Array<Object>} Shared feed action config.
 */
export function commonActions() {
  return COMMON_ACTIONS;
}

/**
 * Returns extra action definitions for news cards.
 *
 * @returns {Array<Object>} News-specific action config.
 */
export function newsExtraActions() {
  return [];
}

/**
 * Returns extra action definitions for opinion cards.
 *
 * @returns {Array<Object>} Opinion-specific action config.
 */
export function opinionExtraActions() {
  return [];
}

/**
 * Builds the complete action list for a feed item type.
 *
 * @param {string} [type="news"] - Feed item type.
 * @returns {Array<Object>} Action definitions for the feed item.
 */
export function buildFeedItemActions(type = "news") {
  const extras = type === "opinion" ? opinionExtraActions() : newsExtraActions();
  return [...commonActions(), ...extras];
}
