import {
  hydrateUserCollection,
  hydrateCommentThread,
  hydrateNewsCollection,
} from "../hydration";

describe("hydrateUserCollection", () => {
  const mockHydrate = (entry) => ({
    displayName: entry.handle ? `User ${entry.handle}` : "Unknown",
  });

  it("hydrates each entry with user data", () => {
    const entries = [{ id: "1", handle: "alice" }, { id: "2", handle: "bob" }];
    const result = hydrateUserCollection(entries, mockHydrate);
    expect(result).toHaveLength(2);
    expect(result[0].displayName).toBe("User alice");
    expect(result[1].displayName).toBe("User bob");
  });

  it("returns empty array for null input", () => {
    expect(hydrateUserCollection(null, mockHydrate)).toEqual([]);
  });

  it("returns empty array for undefined input", () => {
    expect(hydrateUserCollection(undefined, mockHydrate)).toEqual([]);
  });

  it("preserves original entry fields", () => {
    const entries = [{ id: "1", handle: "alice", custom: "value" }];
    const result = hydrateUserCollection(entries, mockHydrate);
    expect(result[0].custom).toBe("value");
    expect(result[0].id).toBe("1");
  });
});

describe("hydrateCommentThread", () => {
  const mockHydrate = (comment) => ({
    displayName: comment.author || "Anonymous",
  });

  it("hydrates comments with user data", () => {
    const comments = [
      { id: "c1", author: "alice", text: "Hello" },
    ];
    const result = hydrateCommentThread(comments, mockHydrate);
    expect(result).toHaveLength(1);
    expect(result[0].displayName).toBe("alice");
  });

  it("hydrates nested replies recursively", () => {
    const comments = [
      {
        id: "c1",
        author: "alice",
        replies: [{ id: "c2", author: "bob" }],
      },
    ];
    const result = hydrateCommentThread(comments, mockHydrate);
    expect(result[0].replies).toHaveLength(1);
    expect(result[0].replies[0].displayName).toBe("bob");
  });

  it("returns empty array for null input", () => {
    expect(hydrateCommentThread(null, mockHydrate)).toEqual([]);
  });

  it("handles deeply nested replies", () => {
    const comments = [
      {
        id: "c1",
        author: "alice",
        replies: [
          {
            id: "c2",
            author: "bob",
            replies: [{ id: "c3", author: "charlie" }],
          },
        ],
      },
    ];
    const result = hydrateCommentThread(comments, mockHydrate);
    expect(result[0].replies[0].replies[0].displayName).toBe("charlie");
  });
});

describe("hydrateNewsCollection", () => {
  const mockHydrate = (news) => ({
    displayName: news.author || "Unknown",
  });

  it("hydrates news with user data and routeId", () => {
    const news = [{ id: "n1", author: "alice", text: "Hello" }];
    const result = hydrateNewsCollection(news, mockHydrate);
    expect(result).toHaveLength(1);
    expect(result[0].displayName).toBe("alice");
    expect(result[0].routeId).toBe("n1");
  });

  it("hydrates comments in news", () => {
    const news = [
      {
        id: "n1",
        author: "alice",
        comments: [{ id: "c1", author: "bob" }],
      },
    ];
    const result = hydrateNewsCollection(news, mockHydrate);
    expect(result[0].comments).toHaveLength(1);
    expect(result[0].comments[0].displayName).toBe("bob");
  });

  it("can skip routeId with option", () => {
    const news = [{ id: "n1", author: "alice" }];
    const result = hydrateNewsCollection(news, mockHydrate, { withRouteId: false });
    expect(result[0].routeId).toBeUndefined();
  });

  it("returns empty array for null input", () => {
    expect(hydrateNewsCollection(null, mockHydrate)).toEqual([]);
  });

  it("falls back to id for routeId", () => {
    const news = [{ id: "n1" }];
    const result = hydrateNewsCollection(news, mockHydrate);
    expect(result[0].routeId).toBe("n1");
  });
});
