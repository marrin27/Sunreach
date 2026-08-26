import {
  buildFollowingUserIndex,
  buildSubscriptions,
  filterTimelineNews,
} from "../home.selectors";

describe("home.selectors", () => {
  it("buildSubscriptions handles news without handle", () => {
    const followingUserIndex = buildFollowingUserIndex([]);
    const newsCollection = [
      {
        id: "news-1",
        displayName: "Central Channel",
        newsedAt: "2026-01-15T10:00:00.000Z",
      },
    ];

    const subscriptions = buildSubscriptions(
      newsCollection,
      followingUserIndex,
      (handle, fallbackId) => handle ?? fallbackId
    );

    expect(subscriptions).toHaveLength(1);
    expect(subscriptions[0]).toMatchObject({
      id: "Central Channel",
      displayName: "Central Channel",
      handle: null,
      initials: "CC",
      hasUnseenContent: false,
    });
  });

  it("buildSubscriptions removes duplicates by handle and displayName", () => {
    const followingUsers = [
      {
        id: "profile-1",
        displayName: "Agency One",
        handle: "@agencyone",
        hasUnseenContent: true,
      },
    ];

    const followingUserIndex = buildFollowingUserIndex(followingUsers);
    const newsCollection = [
      {
        id: "news-1",
        displayName: "Agency One",
        handle: "@agencyone",
      },
      {
        id: "news-2",
        displayName: "Agency One",
        handle: "@agencyone",
      },
      {
        id: "news-3",
        displayName: "Local Editorial",
      },
      {
        id: "news-4",
        displayName: "Local Editorial",
      },
    ];

    const subscriptions = buildSubscriptions(
      newsCollection,
      followingUserIndex,
      (handle) => (handle ? handle.replace(/^@/, "").toLowerCase() : null)
    );

    expect(subscriptions).toHaveLength(2);
    expect(subscriptions[0]).toMatchObject({
      id: "@agencyone",
      hasUnseenContent: true,
    });
    expect(subscriptions[1]).toMatchObject({
      id: "Local Editorial",
      handle: null,
    });
  });

  it("filterTimelineNews respects active subscription and no filter", () => {
    const news = [
      { id: "news-1", displayName: "Agency One", handle: "@agencyone" },
      { id: "news-2", displayName: "Local Editorial" },
      { id: "news-3", displayName: "Agency One", handle: "@agencyone" },
    ];

    expect(filterTimelineNews(news, null)).toEqual(news);
    expect(filterTimelineNews(news, "@agencyone")).toEqual([
      news[0],
      news[2],
    ]);
  });
});
