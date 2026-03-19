import {
  NOTIFICATION_ITEMS,
  NOTIFICATION_POSTS,
  NOTIFICATION_SOURCES,
} from "../data/notifications";

export function getNotificationItems() {
  return NOTIFICATION_ITEMS;
}

export function getNotificationPosts() {
  return NOTIFICATION_POSTS;
}

export function getNotificationSources() {
  return NOTIFICATION_SOURCES;
}

export function findNotificationById(id) {
  if (!id) return null;
  return NOTIFICATION_ITEMS.find((item) => item.id === id) ?? null;
}
