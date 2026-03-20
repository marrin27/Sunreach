import {
  buildFollowingProfileIndex,
  buildSubscriptions,
  filterTimelinePosts,
} from "../feature-data/home.selectors";

describe("home.selectors", () => {
  it("buildSubscriptions maneja posts sin handle", () => {
    const followingProfileIndex = buildFollowingProfileIndex([]);
    const postCollection = [
      {
        id: "post-1",
        displayName: "Canal Central",
        postedAt: "2026-01-15T10:00:00.000Z",
      },
    ];

    const subscriptions = buildSubscriptions(
      postCollection,
      followingProfileIndex,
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
    const followingProfiles = [
      {
        id: "profile-1",
        displayName: "Agencia Uno",
        handle: "@agenciauno",
        hasUnseenContent: true,
        avatarColor: "#123456",
      },
    ];

    const followingProfileIndex = buildFollowingProfileIndex(followingProfiles);
    const postCollection = [
      {
        id: "post-1",
        displayName: "Agencia Uno",
        handle: "@agenciauno",
      },
      {
        id: "post-2",
        displayName: "Agencia Uno",
        handle: "@agenciauno",
      },
      {
        id: "post-3",
        displayName: "Editorial Local",
      },
      {
        id: "post-4",
        displayName: "Editorial Local",
      },
    ];

    const subscriptions = buildSubscriptions(
      postCollection,
      followingProfileIndex,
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

  it("filterTimelinePosts respeta suscripción activa y sin filtro", () => {
    const posts = [
      { id: "post-1", displayName: "Agencia Uno", handle: "@agenciauno" },
      { id: "post-2", displayName: "Editorial Local" },
      { id: "post-3", displayName: "Agencia Uno", handle: "@agenciauno" },
    ];

    expect(filterTimelinePosts(posts, null)).toEqual(posts);
    expect(filterTimelinePosts(posts, "@agenciauno")).toEqual([
      posts[0],
      posts[2],
    ]);
  });
});
