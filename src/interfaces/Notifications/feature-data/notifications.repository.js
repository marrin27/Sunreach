/**
 * Utilidades puras de transformación para Notifications.
 * Consolidadas desde notificationsController.js (raíz).
 */
import { formatRelativeTime } from "../../../shared/utils/date";
import { resolveNewsedAt } from "../../../shared/repositories/utils/dateContract";

const MAX_PREVIEW_LENGTH = 160;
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

export function normalizeNotificationsTab(tabId) {
  const normalized = String(tabId ?? "").trim().toLowerCase();
  return NOTIFICATIONS_TAB_ALIASES[normalized] ?? "all";
}

export function getPreviewText(value) {
  if (!value) {
    return "";
  }

  const firstLine = value.split("\n")[0] ?? "";
  if (firstLine.length <= MAX_PREVIEW_LENGTH) {
    return firstLine;
  }

  return `${firstLine.slice(0, MAX_PREVIEW_LENGTH)}…`;
}

export function buildNotifications(items, now) {
  return items.map((notification) => ({
    ...notification,
    time: formatRelativeTime(resolveNewsedAt(notification), { now }),
    previewText: getPreviewText(notification.contentText),
  }));
}

export function filterNotificationsByTab(items, activeTab) {
  const normalizedTab = normalizeNotificationsTab(activeTab);
  if (normalizedTab === "all") {
    return items;
  }

  return items.filter((notification) => notification.type === normalizedTab);
}

export function buildNewsById(news) {
  const map = new Map();
  news.forEach((news) => {
    map.set(String(news.id), news);
  });
  return map;
}
