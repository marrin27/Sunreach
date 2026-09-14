/**
 * Sort options supported by feed-detail comment threads.
 *
 * Each entry stores the i18n key plus a Spanish fallback because these labels
 * are user-visible and must resolve through `t(...)` before rendering.
 *
 * @type {Array<{id: string, labelKey: string, fallbackLabel: string}>}
 */
export const COMMENT_ORDER_TABS = [
  { id: "top", labelKey: "tabs.top", fallbackLabel: "Top" },
  { id: "recientes", labelKey: "tabs.recent", fallbackLabel: "Recent" },
];

/**
 * Contribution intents shown by the detail composer toolbar.
 *
 * The ids are persisted in composer state, so consumers should treat them as a
 * stable UI contract rather than display text.
 *
 * @type {Array<{id: string, labelKey: string, fallbackLabel: string, icon: string}>}
 */
export const CONTRIBUTION_INTENT_OPTIONS = [
  {
    id: "aclarar",
    labelKey: "feed.contributionIntentClarify",
    fallbackLabel: "Aclarar",
    icon: "fa-regular fa-lightbulb",
  },
  {
    id: "refutar",
    labelKey: "feed.contributionIntentRefute",
    fallbackLabel: "Refutar",
    icon: "fa-regular fa-shield-halved",
  },
];
