/**
 * Pure transformation helpers for the Notifications interface.
 */
import { formatRelativeTime } from "../../../utils/date";
import { resolveNewsedAt } from "../../../repositories/shared/dateContract";

const MAX_PREVIEW_LENGTH = 160;

/**
 * Route and legacy tab aliases accepted by Notifications.
 *
 * Spanish ids are preserved because older in-app routes may still emit them.
 *
 * @type {Object<string, string>}
 */
const NOTIFICATIONS_TAB_ALIASES = {
  todos: "all",
  all: "all",
  suscripciones: "subscriptions",
  subscriptions: "subscriptions",
  respuestas: "replies",
  replies: "replies",
  menciones: "mentions",
  mentions: "mentions",
  foros: "forums",
  forums: "forums",
};

/**
 * Normalizes notification tab ids from route params or UI state.
 *
 * @param {string} tabId - Raw tab id or legacy alias.
 * @returns {"all"|"subscriptions"|"replies"|"mentions"|"forums"} Canonical tab id.
 */
export function normalizeNotificationsTab(tabId) {
  const normalized = String(tabId ?? "").trim().toLowerCase();
  return NOTIFICATIONS_TAB_ALIASES[normalized] ?? "all";
}

/**
 * Builds the one-line preview shown in notification rows.
 *
 * The original content stays untouched in the notification payload; only the
 * display projection is shortened for scanning.
 *
 * @param {string} value - Source content text.
 * @returns {string} First line, optionally truncated for row display.
 */
export function getPreviewText(value) {
  if (!value) {
    return "";
  }

  const firstLine = value.split("\n")[0] ?? "";
  if (firstLine.length <= MAX_PREVIEW_LENGTH) {
    return firstLine;
  }

  return `${firstLine.slice(0, MAX_PREVIEW_LENGTH)}\u2026`;
}

/**
 * Hydrates notifications with display time and preview text.
 *
 * @param {Array<Object>} items - Raw notification repository items.
 * @param {number} now - Stable timestamp used for relative time formatting.
 * @returns {Array<Object>} Notification display models.
 */
export function buildNotifications(items, now) {
  return items.map((notification) => ({
    ...notification,
    time: formatRelativeTime(resolveNewsedAt(notification), { now }),
    previewText: getPreviewText(notification.contentText),
  }));
}

/**
 * Filters hydrated notifications by active tab.
 *
 * @param {Array<Object>} items - Hydrated notification items.
 * @param {string} activeTab - Active tab id or alias.
 * @returns {Array<Object>} Notifications visible in the tab.
 */
export function filterNotificationsByTab(items, activeTab) {
  const normalizedTab = normalizeNotificationsTab(activeTab);
  if (normalizedTab === "all") {
    return items;
  }

  return items.filter((notification) => notification.type === normalizedTab);
}

/**
 * Builds a lookup map for notification feed-detail targets.
 *
 * @param {Array<Object>} news - News entities referenced by notifications.
 * @returns {Map<string, Object>} News entities keyed by string id.
 */
export function buildNewsById(news) {
  const map = new Map();
  news.forEach((news) => {
    map.set(String(news.id), news);
  });
  return map;
}
