import notificationsCollection from "@docs/mongodb-model/collections/notifications.json";

export function listCanonicalNotifications() {
  return notificationsCollection.map((notification) => ({
    id: notification._id,
    type: notification.type,
    source: notification.source,
    eventText: notification.eventText,
    recipientId: notification.recipientId,
    actorId: notification.actorId,
  }));
}