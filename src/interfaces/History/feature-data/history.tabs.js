/**
 * Canonical History tab contract.
 *
 * Labels are hydrated with `t(...)` in the page so route ids stay stable across
 * locales and can be stored in view-state snapshots.
 *
 * @type {Array<{id: string, labelKey: string}>}
 */
export const HISTORY_TABS = [
  { id: "news", labelKey: "history.tabs.news" },
  { id: "direct", labelKey: "history.tabs.live" },
  { id: "users", labelKey: "history.tabs.people" },
  { id: "forums", labelKey: "history.tabs.forums" }
];
