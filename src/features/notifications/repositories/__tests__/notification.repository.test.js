jest.mock("@/api/apiRepository", () => ({
  isArrayPayload: (data) => Array.isArray(data),
  isObjectPayload: (data) => data && typeof data === "object" && !Array.isArray(data),
  resolveApiOrMock: ({ mockResolver }) => Promise.resolve(mockResolver()),
}));

import {
  getNotificationNews,
  getNotificationItems,
  getNotificationSources,
  findNotificationById,
  NOTIFICATION_ITEMS,
} from "../notification.repository";

describe("getNotificationNews", () => {
  it("returns an array of news items", () => {
    const result = getNotificationNews();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("getNotificationItems", () => {
  it("returns an array of notifications", () => {
    const result = getNotificationItems();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns notifications with required fields", () => {
    const notifications = getNotificationItems();
    notifications.forEach((notification) => {
      expect(notification.id).toBeTruthy();
      expect(notification.type).toBeTruthy();
      expect(notification.handle).toBeTruthy();
      expect(notification.eventText).toBeTruthy();
    });
  });

  it("includes content text", () => {
    const notifications = getNotificationItems();
    notifications.forEach((notification) => {
      expect(notification.contentText).toBeTruthy();
    });
  });
});

describe("getNotificationSources", () => {
  it("returns an array of source users", () => {
    const result = getNotificationSources();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns users with hydrated identity", () => {
    const sources = getNotificationSources();
    sources.forEach((source) => {
      expect(source.displayName).toBeTruthy();
      expect(source.handle).toBeTruthy();
    });
  });
});

describe("findNotificationById", () => {
  it("returns null for empty id", () => {
    expect(findNotificationById("")).toBeNull();
    expect(findNotificationById(null)).toBeNull();
  });

  it("finds notification by id", () => {
    const notifications = getNotificationItems();
    if (notifications.length > 0) {
      const result = findNotificationById(notifications[0].id);
      expect(result).toBeTruthy();
      expect(result.id).toBe(notifications[0].id);
    }
  });
});

describe("NOTIFICATION_ITEMS", () => {
  it("is an array", () => {
    expect(Array.isArray(NOTIFICATION_ITEMS)).toBe(true);
  });
});
