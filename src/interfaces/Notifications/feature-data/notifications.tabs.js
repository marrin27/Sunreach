/**
 * Canonical notification tab contract.
 *
 * Labels are stored as i18n keys so the page can hydrate visible text with
 * `t(...)` while keeping route/tab ids stable across locales.
 *
 * @type {Array<{id: string, labelKey: string}>}
 */
export const NOTIFICATION_TABS = [
  { id: "all", labelKey: "notifications.tabs.all" },
  { id: "subscriptions", labelKey: "notifications.tabs.subscriptions" },
  { id: "replies", labelKey: "notifications.tabs.replies" },
  { id: "mentions", labelKey: "notifications.tabs.mentions" },
  { id: "forums", labelKey: "notifications.tabs.forums" },
];
