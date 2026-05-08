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
  { id: "people", labelKey: "history.tabs.people" },
];
