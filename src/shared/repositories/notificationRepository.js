// Capa de acceso a dominio para notificaciones.
import * as notificationsData from "../data/notifications";

export function getNotificationItems() {
  return notificationsData.NOTIFICATION_ITEMS;
}

export function getNotificationPosts() {
  return notificationsData.NOTIFICATION_POSTS;
}

export function getNotificationSources() {
  return notificationsData.NOTIFICATION_SOURCES;
}

export function getNotificationTabs() {
  return notificationsData.NOTIFICATION_TABS;
}

export function findNotificationById(id) {
  if (!id) return null;
  return notificationsData.NOTIFICATION_ITEMS.find((item) => item.id === id) ?? null;
}

export const NOTIFICATION_ITEMS = notificationsData.NOTIFICATION_ITEMS;
export const NOTIFICATION_POSTS = notificationsData.NOTIFICATION_POSTS;
export const NOTIFICATION_SOURCES = notificationsData.NOTIFICATION_SOURCES;
export const NOTIFICATION_TABS = notificationsData.NOTIFICATION_TABS;
