import {
  buildFollowingUserIndex,
  buildSubscriptions,
  filterTimelineNews,
} from "../home.selectors";

describe("home.selectors", () => {
  it("buildSubscriptions maneja news sin handle", () => {
    const followingUserIndex = buildFollowingUserIndex([]);
    const newsCollection = [
      {
        id: "news-1",
        displayName: "Canal Central",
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
      id: "Canal Central",
      displayName: "Canal Central",
      handle: null,
      initials: "CA",
      hasUnseenContent: false,
    });
  });

  it("buildSubscriptions elimina duplicados por handle y displayName", () => {
    const followingUsers = [
      {
        id: "profile-1",
        displayName: "Agencia Uno",
        handle: "@agenciauno",
        hasUnseenContent: true,
        avatarColor: "#123456",
      },
    ];

    const followingUserIndex = buildFollowingUserIndex(followingUsers);
    const newsCollection = [
      {
        id: "news-1",
        displayName: "Agencia Uno",
        handle: "@agenciauno",
      },
      {
        id: "news-2",
        displayName: "Agencia Uno",
        handle: "@agenciauno",
      },
      {
        id: "news-3",
        displayName: "Editorial Local",
      },
      {
        id: "news-4",
        displayName: "Editorial Local",
      },
    ];

    const subscriptions = buildSubscriptions(
      newsCollection,
      followingUserIndex,
      (handle) => (handle ? handle.replace(/^@/, "").toLowerCase() : null)
    );

    expect(subscriptions).toHaveLength(2);
    expect(subscriptions[0]).toMatchObject({
      id: "@agenciauno",
      hasUnseenContent: true,
      avatarColor: "#123456",
    });
    expect(subscriptions[1]).toMatchObject({
      id: "Editorial Local",
      handle: null,
    });
  });

  it("filterTimelineNews respeta suscripción activa y sin filtro", () => {
    const news = [
      { id: "news-1", displayName: "Agencia Uno", handle: "@agenciauno" },
      { id: "news-2", displayName: "Editorial Local" },
      { id: "news-3", displayName: "Agencia Uno", handle: "@agenciauno" },
    ];

    expect(filterTimelineNews(news, null)).toEqual(news);
    expect(filterTimelineNews(news, "@agenciauno")).toEqual([
      news[0],
      news[2],
    ]);
  });
});
