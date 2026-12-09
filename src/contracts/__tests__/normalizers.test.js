import {
  normalizeNewsStats,
  normalizeCommentShape,
  normalizeNewsShape,
  normalizeUserShape,
  normalizeListShape,
  normalizeNotificationShape,
} from "../normalizers";

describe("normalizeNewsStats", () => {
  it("returns default zeros for empty input", () => {
    expect(normalizeNewsStats()).toEqual({
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    });
  });

  it("converts string values to numbers", () => {
    expect(normalizeNewsStats({ likes: "10", views: "100" })).toEqual({
      replies: 0,
      retweets: 0,
      likes: 10,
      dislikes: 0,
      views: 100,
    });
  });

  it("handles null/undefined values", () => {
    expect(normalizeNewsStats({ likes: null, views: undefined })).toEqual({
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    });
  });
});

describe("normalizeCommentShape", () => {
  it("normalizes a basic comment", () => {
    const comment = {
      id: "c1",
      displayName: "User",
      handle: "@user",
      text: "Hello",
    };
    const result = normalizeCommentShape(comment);
    expect(result.id).toBe("c1");
    expect(result.handle).toBe("user");
    expect(result.text).toBe("Hello");
  });

  it("strips @ prefix from handle", () => {
    const result = normalizeCommentShape({ handle: "@BilbaoVigilante" });
    expect(result.handle).toBe("BilbaoVigilante");
  });

  it("returns defaults for empty input", () => {
    const result = normalizeCommentShape();
    expect(result.id).toBe("");
    expect(result.displayName).toBe("");
    expect(result.handle).toBe("");
    expect(result.likes).toBe(0);
    expect(result.replies).toEqual([]);
  });

  it("normalizes nested replies recursively", () => {
    const comment = {
      id: "c1",
      replies: [{ id: "c2", handle: "@user2" }],
    };
    const result = normalizeCommentShape(comment);
    expect(result.replies).toHaveLength(1);
    expect(result.replies[0].handle).toBe("user2");
  });
});

describe("normalizeNewsShape", () => {
  it("normalizes a news item", () => {
    const news = {
      id: "n1",
      displayName: "Author",
      handle: "@author",
      text: "News text",
      tone: "neutral",
    };
    const result = normalizeNewsShape(news);
    expect(result.id).toBe("n1");
    expect(result.handle).toBe("author");
    expect(result.tone).toBe("neutral");
    expect(result.stats).toEqual({
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    });
  });

  it("normalizes comments array", () => {
    const news = {
      id: "n1",
      comments: [{ id: "c1", handle: "@user" }],
    };
    const result = normalizeNewsShape(news);
    expect(result.comments).toHaveLength(1);
    expect(result.comments[0].handle).toBe("user");
  });

  it("normalizes attachments", () => {
    const news = {
      id: "n1",
      attachments: { media: ["img1.jpg"], links: ["https://example.com"] },
    };
    const result = normalizeNewsShape(news);
    expect(result.attachments.media).toEqual(["img1.jpg"]);
    expect(result.attachments.links).toEqual(["https://example.com"]);
  });
});

describe("normalizeUserShape", () => {
  it("normalizes a user with all fields", () => {
    const user = {
      _id: "u1",
      displayName: "Test User",
      handle: "@testuser",
      avatarUrl: "avatar.jpg",
      coverImage: "cover.jpg",
      coverAlt: "Cover",
      bio: "Bio text",
      location: "Madrid",
      website: "https://example.com",
      joined: "2024-01-01",
      stats: {
        following: 10,
        followers: 20,
        posts: 5,
        forumMemberships: 3,
      },
    };
    const result = normalizeUserShape(user);
    expect(result.id).toBe("u1");
    expect(result.handle).toBe("testuser");
    expect(result.initials).toBe("TU");
    expect(result.stats.following).toBe(10);
    expect(result.stats.posts).toBe(5);
    expect(result.stats.forumMemberships).toBe(3);
  });

  it("derives initials from displayName", () => {
    const result = normalizeUserShape({ displayName: "Maria Rincon" });
    expect(result.initials).toBe("MR");
  });

  it("returns defaults for empty input", () => {
    const result = normalizeUserShape();
    expect(result.id).toBe("");
    expect(result.displayName).toBe("");
    expect(result.handle).toBe("");
    expect(result.stats.following).toBe(0);
    expect(result.highlights).toEqual([]);
    expect(result.timeline).toEqual([]);
  });

  it("normalizes timeline news", () => {
    const user = {
      _id: "u1",
      timeline: [{ id: "n1", text: "News" }],
    };
    const result = normalizeUserShape(user);
    expect(result.timeline).toHaveLength(1);
    expect(result.timeline[0].id).toBe("n1");
  });
});

describe("normalizeListShape", () => {
  it("normalizes a list", () => {
    const list = {
      id: "l1",
      routeId: "route-l1",
      name: "My List",
      description: "A list",
      visibility: "private",
      createdBy: { handle: "@creator" },
    };
    const result = normalizeListShape(list);
    expect(result.id).toBe("l1");
    expect(result.routeId).toBe("route-l1");
    expect(result.createdBy.handle).toBe("creator");
  });

  it("falls back to id for routeId", () => {
    const result = normalizeListShape({ id: "l1" });
    expect(result.routeId).toBe("l1");
  });

  it("normalizes news in list", () => {
    const list = {
      id: "l1",
      news: [{ id: "n1", text: "News" }],
    };
    const result = normalizeListShape(list);
    expect(result.news).toHaveLength(1);
  });
});

describe("normalizeNotificationShape", () => {
  it("normalizes a notification", () => {
    const notification = {
      id: "notif1",
      type: "like",
      handle: "@user",
      eventText: "liked your post",
      contentText: "Post content",
      targetNewsId: "n1",
      targetCommentId: "c1",
      targetReplyId: "r1",
    };
    const result = normalizeNotificationShape(notification);
    expect(result.id).toBe("notif1");
    expect(result.type).toBe("like");
    expect(result.handle).toBe("user");
    expect(result.targetNewsId).toBe("n1");
    expect(result.targetCommentId).toBe("c1");
    expect(result.targetReplyId).toBe("r1");
  });

  it("returns defaults for empty input", () => {
    const result = normalizeNotificationShape();
    expect(result.id).toBe("");
    expect(result.type).toBe("all");
    expect(result.handle).toBe("");
    expect(result.targetReplyId).toBeNull();
  });
});
