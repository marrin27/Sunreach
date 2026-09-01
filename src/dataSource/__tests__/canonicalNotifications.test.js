import { listCanonicalNotifications } from "../canonicalNotifications";

describe("listCanonicalNotifications", () => {
  it("returns an array of notifications", () => {
    const result = listCanonicalNotifications();
    expect(Array.isArray(result)).toBe(true);
  });

  it("has notifications with required fields", () => {
    const notifications = listCanonicalNotifications();
    notifications.forEach((notification) => {
      expect(notification.id).toBeTruthy();
      expect(notification.type).toBeTruthy();
      expect(notification.source).toBeTruthy();
      expect(notification.eventText).toBeTruthy();
    });
  });

  it("has recipient and actor ids", () => {
    const notifications = listCanonicalNotifications();
    notifications.forEach((notification) => {
      expect(notification.recipientId).toBeDefined();
      expect(notification.actorId).toBeDefined();
    });
  });
});
