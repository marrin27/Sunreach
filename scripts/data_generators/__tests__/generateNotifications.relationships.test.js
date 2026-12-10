const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const repoRoot = path.resolve(__dirname, "..", "..", "..");

describe("notification generator relationships", () => {
  let tempDir;

  afterEach(() => {
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      tempDir = null;
    }
  });

  test("creates notifications only from visible, matching relationships", () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "notification-gen-"));
    const fixtures = {
      posts: [
        {
          _id: "post-global",
          authorId: "user-beta",
          text: "@alpha Check this update.",
          status: "published",
          publishedAt: "2025-01-01T10:00:00.000Z",
          visibility: { scope: "global" },
          container: { type: "user", id: "user-beta" },
        },
        {
          _id: "post-followers",
          authorId: "user-gamma",
          text: "A followers-only update.",
          status: "published",
          publishedAt: "2025-01-02T10:00:00.000Z",
          visibility: { scope: "followers" },
          container: { type: "user", id: "user-gamma" },
        },
        {
          _id: "post-forum",
          authorId: "user-gamma",
          text: "A forum update.",
          status: "published",
          publishedAt: "2025-01-03T10:00:00.000Z",
          visibility: { scope: "forum" },
          container: { type: "forum", id: "forum-one" },
        },
      ],
      users: [
        { _id: "user-alpha", handle: "alpha", isActive: true },
        { _id: "user-beta", handle: "beta", isActive: true },
        { _id: "user-gamma", handle: "gamma", isActive: true },
      ],
      comments: [
        {
          _id: "comment-parent",
          postId: "post-global",
          parentComment: null,
          authorId: "user-alpha",
        },
        {
          _id: "comment-reply",
          postId: "post-global",
          parentComment: "comment-parent",
          authorId: "user-beta",
          createdAt: "2025-01-01T11:00:00.000Z",
        },
        {
          _id: "comment-mentioned-reply",
          postId: "post-global",
          parentComment: "comment-parent",
          authorId: "user-gamma",
          text: "@beta Thanks for the clarification.",
          createdAt: "2025-01-01T11:05:00.000Z",
        },
      ],
      memberships: [
        { forumId: "forum-one", userId: "user-alpha", status: "active" },
        { forumId: "forum-one", userId: "user-gamma", status: "active" },
      ],
      follows: [{ followerId: "user-alpha", followedId: "user-gamma" }],
      userLists: [
        { _id: "list-one", createdByUserId: "user-alpha", visibility: "public" },
      ],
      listPosts: [{
        _id: "list-post-one",
        listId: "list-one",
        postId: "post-global",
        addedByUserId: "user-alpha",
      }],
      savedLists: [{ _id: "saved-list-one", userId: "user-gamma", listId: "list-one" }],
    };

    const generatorInputNames = [
      "posts",
      "users",
      "comments",
      "memberships",
      "follows",
      "userLists",
      "listPosts",
      "savedLists",
    ];
    const fixturePaths = generatorInputNames.map((name) => {
      const filePath = path.join(tempDir, `${name}.json`);
      fs.writeFileSync(filePath, JSON.stringify(fixtures[name]), "utf8");
      return filePath;
    });
    const output = execFileSync(process.execPath, [
      path.join(repoRoot, "scripts", "data_generators", "generate-notifications.js"),
      "7",
      ...fixturePaths.slice(0, 4),
      ...fixturePaths.slice(4),
    ], { cwd: repoRoot, encoding: "utf8" });
    const notifications = JSON.parse(output);
    const collectionFixtures = {
      users: fixtures.users,
      forums: [{ _id: "forum-one", createdByUserId: "user-gamma" }],
      posts: fixtures.posts,
      post_comments: fixtures.comments,
      user_lists: fixtures.userLists,
      list_posts: fixtures.listPosts,
      saved_lists: fixtures.savedLists,
      follows: fixtures.follows,
      forum_memberships: fixtures.memberships,
      notifications,
    };
    for (const [name, data] of Object.entries(collectionFixtures)) {
      fs.writeFileSync(path.join(tempDir, `${name}.json`), JSON.stringify(data), "utf8");
    }

    let integrityOutput;
    try {
      integrityOutput = execFileSync(process.execPath, [
        path.join(repoRoot, "scripts", "check-collections-integrity.js"),
        tempDir,
      ], { cwd: repoRoot, encoding: "utf8" });
    } catch (error) {
      throw new Error(error.stdout?.toString() || error.message);
    }
    const types = new Set(notifications.map((notification) => notification.type));

    expect(integrityOutput).not.toMatch(/^FAIL/m);
    expect(types).toEqual(new Set(["subscriptions", "replies", "mentions", "forums"]));
    for (const notification of notifications) {
      expect(notification.actorId).toBeTruthy();
      expect(notification.actorId).not.toBe(notification.recipientId);
      expect(fixtures.posts.some((post) => post._id === notification.source.postId)).toBe(true);
    }

    expect(notifications).toContainEqual(expect.objectContaining({
      type: "replies",
      recipientId: "user-alpha",
      actorId: "user-beta",
      source: expect.objectContaining({ commentId: "comment-parent", replyId: "comment-reply" }),
    }));
    expect(notifications).toContainEqual(expect.objectContaining({
      type: "replies",
      recipientId: "user-beta",
      actorId: "user-gamma",
      source: expect.objectContaining({
        commentId: "comment-parent",
        replyId: "comment-mentioned-reply",
      }),
    }));
    expect(notifications).toContainEqual(expect.objectContaining({
      type: "mentions",
      recipientId: "user-alpha",
      actorId: "user-beta",
    }));
    expect(notifications).toContainEqual(expect.objectContaining({
      type: "subscriptions",
      eventText: "New post",
      recipientId: "user-alpha",
      actorId: "user-gamma",
    }));
    expect(notifications).toContainEqual(expect.objectContaining({
      type: "subscriptions",
      eventText: "New post in your list",
      recipientId: "user-gamma",
      actorId: "user-beta",
    }));
    expect(notifications).toContainEqual(expect.objectContaining({
      type: "forums",
      recipientId: "user-alpha",
      actorId: "user-gamma",
    }));
  });
});
