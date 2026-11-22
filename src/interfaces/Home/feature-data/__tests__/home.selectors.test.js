import {
  buildFollowingUserIndex,
  buildSubscriptions,
  filterTimelineNews,
} from "../home.selectors";

const normalize = (handle) => (handle ? handle.replace(/^@/, "").toLowerCase() : null);

describe("home.selectors", () => {
  it("buildSubscriptions lists every followed user, loaded posts or not", () => {
    const subscriptions = buildSubscriptions([
      { id: "u1", displayName: "Agency One", handle: "agencyone", avatarUrl: "a.png" },
      { id: "u2", displayName: "Local Editorial" },
      { id: "u1", displayName: "Agency One" },
    ]);

    expect(subscriptions).toHaveLength(2);
    expect(subscriptions[0]).toMatchObject({ id: "u1", avatarUrl: "a.png", handle: "agencyone" });
    expect(subscriptions[1]).toMatchObject({ id: "u2", handle: null, avatarUrl: null });
  });

  it("filterTimelineNews respects the active followed user and no filter", () => {
    const index = buildFollowingUserIndex([
      { id: "u1", displayName: "Agency One", handle: "agencyone" },
      { id: "u2", displayName: "Local Editorial" },
    ]);
    const news = [
      { id: "news-1", displayName: "Agency One", handle: "agencyone" },
      { id: "news-2", displayName: "Local Editorial" },
      { id: "news-3", authorId: "u1" },
    ];

    expect(filterTimelineNews(news, null, index, normalize)).toEqual(news);
    expect(filterTimelineNews(news, "u1", index, normalize)).toEqual([news[0], news[2]]);
  });
});
