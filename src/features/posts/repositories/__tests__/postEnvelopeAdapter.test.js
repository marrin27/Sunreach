import { adaptPostEnvelopeItemToNews } from "../postEnvelopeAdapter";

describe("adaptPostEnvelopeItemToNews", () => {
  it("adapts a basic post item", () => {
    const item = {
      entity: {
        _id: "e1",
        publicId: "news-1",
        text: "News text",
        publishedAt: "2026-05-20T10:00:00.000Z",
      },
      author: {
        _id: "a1",
        displayName: "Author",
        handle: "@author",
      },
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.id).toBe("news-1");
    expect(result.text).toBe("News text");
    expect(result.displayName).toBe("Author");
  });

  it("uses item.entityId when entity has no _id or publicId", () => {
    const item = {
      entity: {
        text: "News text",
      },
      entityId: "entity-123",
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.entityId).toBe("entity-123");
  });

  it("handles missing author", () => {
    const item = {
      entity: {
        _id: "e1",
        displayName: "Entity Author",
        handle: "@entityauthor",
      },
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.displayName).toBe("Entity Author");
  });

  it("uses the nested author summary when the response has no top-level author", () => {
    const result = adaptPostEnvelopeItemToNews({
      entity: {
        _id: "e2",
        author: {
          _id: "user-2",
          displayName: "Nested Author",
          handle: "@nested-author",
          avatarUrl: "nested-avatar.jpg",
        },
      },
    });

    expect(result).toMatchObject({
      authorId: "user-2",
      displayName: "Nested Author",
      handle: "nested-author",
      avatarUrl: "nested-avatar.jpg",
    });
  });

  it("fills blank top-level identity from a nested createdBy author", () => {
    const result = adaptPostEnvelopeItemToNews({
      entity: {
        _id: "e3",
        displayName: "",
        handle: "",
        avatarUrl: "",
        createdBy: {
          userId: "user-3",
          displayName: "Created By Author",
          handle: "@created-by",
          avatarUrl: "created-by-avatar.jpg",
        },
      },
    });

    expect(result).toMatchObject({
      authorId: "user-3",
      displayName: "Created By Author",
      handle: "created-by",
      avatarUrl: "created-by-avatar.jpg",
    });
  });

  it("normalizes stats", () => {
    const item = {
      entity: {
        _id: "e1",
        stats: {
          comments: 5,
          reposts: 3,
          likes: 10,
          dislikes: 2,
          views: 100,
        },
      },
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.stats.replies).toBe(5);
    expect(result.stats.retweets).toBe(3);
    expect(result.stats.likes).toBe(10);
    expect(result.stats.dislikes).toBe(2);
    expect(result.stats.views).toBe(100);
  });

  it("falls back to comments/reposts naming", () => {
    const item = {
      entity: {
        _id: "e1",
        stats: {
          replies: 5,
          retweets: 3,
        },
      },
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.stats.replies).toBe(5);
    expect(result.stats.retweets).toBe(3);
  });

  it("normalizes forum info", () => {
    const item = {
      entity: { _id: "e1" },
      forum: {
        _id: "f1",
        title: "Test Forum",
        routeSlug: "test-forum",
        bannerUrl: "https://example.com/banner.jpg",
        bannerAlt: "Banner",
      },
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.forum).toBeTruthy();
    expect(result.forum.id).toBe("f1");
    expect(result.forum.title).toBe("Test Forum");
  });

  it("preserves a backend forum slug when it is returned as slug", () => {
    const result = adaptPostEnvelopeItemToNews({
      entity: { _id: "e1" },
      forum: { _id: "forum-id", title: "Test Forum", slug: "test-forum" },
    });

    expect(result.forum.routeSlug).toBe("test-forum");
  });

  it("returns null forum when empty", () => {
    const item = {
      entity: { _id: "e1" },
      forum: null,
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.forum).toBeNull();
  });

  it("handles tone from entity or newsData", () => {
    const item1 = {
      entity: { _id: "e1", tone: "urgent" },
    };
    expect(adaptPostEnvelopeItemToNews(item1).tone).toBe("urgent");

    const item2 = {
      entity: { _id: "e1", newsData: { tone: "neutral" } },
    };
    expect(adaptPostEnvelopeItemToNews(item2).tone).toBe("neutral");
  });

  it("normalizes pages array", () => {
    const item = {
      entity: {
        _id: "e1",
        pages: [{ _id: "p1", text: "Page 1" }],
      },
    };
    const result = adaptPostEnvelopeItemToNews(item);
    expect(result.pages).toHaveLength(1);
  });

  it("handles pages from newsData or opinionData", () => {
    const item1 = {
      entity: {
        _id: "e1",
        newsData: { pages: [{ _id: "p1" }] },
      },
    };
    expect(adaptPostEnvelopeItemToNews(item1).pages).toHaveLength(1);

    const item2 = {
      entity: {
        _id: "e1",
        opinionData: { pages: [{ _id: "p1" }] },
      },
    };
    expect(adaptPostEnvelopeItemToNews(item2).pages).toHaveLength(1);
  });

  it("flattens opinion data and falls back to top-level text when context is blank", () => {
    const result = adaptPostEnvelopeItemToNews({
      entityType: "opinion",
      entity: {
        _id: "opinion-1",
        type: "opinion",
        text: "Opinion body",
        context: "",
        opinionData: {
          context: " ",
          format: "debate",
          poll: { options: [] },
          participantCount: 3,
        },
      },
    });

    expect(result).toMatchObject({
      type: "opinion",
      context: "Opinion body",
      format: "debate",
      poll: { options: [] },
      participantCount: 3,
    });
  });

  it("inherits the post author for pages without their own identity", () => {
    const result = adaptPostEnvelopeItemToNews({
      entity: {
        _id: "post-1",
        authorId: "author-1",
        pages: [{ _id: "page-1", text: "Page body" }],
      },
      author: {
        _id: "author-1",
        displayName: "Post Author",
        handle: "@post-author",
        avatarUrl: "author.jpg",
      },
    });

    expect(result.pages[0]).toMatchObject({
      _id: "page-1",
      authorId: "author-1",
      displayName: "Post Author",
      handle: "@post-author",
      avatarUrl: "author.jpg",
    });
  });

  it("promotes backend reputation data from the post envelope", () => {
    const result = adaptPostEnvelopeItemToNews({
      entity: { _id: "post-1" },
      reputation: { status: "verified", updatedAt: "2026-05-31T08:00:00.000Z" },
    });

    expect(result.reputation).toEqual({
      status: "verified",
      updatedAt: "2026-05-31T08:00:00.000Z",
    });
  });
});
