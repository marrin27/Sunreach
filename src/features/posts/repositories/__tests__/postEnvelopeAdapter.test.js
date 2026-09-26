import { adaptFeedEnvelopeItemToNews } from "../postEnvelopeAdapter";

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
    const result = adaptFeedEnvelopeItemToNews(item);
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
    const result = adaptFeedEnvelopeItemToNews(item);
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
    const result = adaptFeedEnvelopeItemToNews(item);
    expect(result.displayName).toBe("Entity Author");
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
    const result = adaptFeedEnvelopeItemToNews(item);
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
    const result = adaptFeedEnvelopeItemToNews(item);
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
    const result = adaptFeedEnvelopeItemToNews(item);
    expect(result.forum).toBeTruthy();
    expect(result.forum.id).toBe("f1");
    expect(result.forum.title).toBe("Test Forum");
  });

  it("returns null forum when empty", () => {
    const item = {
      entity: { _id: "e1" },
      forum: null,
    };
    const result = adaptFeedEnvelopeItemToNews(item);
    expect(result.forum).toBeNull();
  });

  it("handles tone from entity or newsData", () => {
    const item1 = {
      entity: { _id: "e1", tone: "urgent" },
    };
    expect(adaptFeedEnvelopeItemToNews(item1).tone).toBe("urgent");

    const item2 = {
      entity: { _id: "e1", newsData: { tone: "neutral" } },
    };
    expect(adaptFeedEnvelopeItemToNews(item2).tone).toBe("neutral");
  });

  it("normalizes pages array", () => {
    const item = {
      entity: {
        _id: "e1",
        pages: [{ _id: "p1", text: "Page 1" }],
      },
    };
    const result = adaptFeedEnvelopeItemToNews(item);
    expect(result.pages).toHaveLength(1);
  });

  it("handles pages from newsData or opinionData", () => {
    const item1 = {
      entity: {
        _id: "e1",
        newsData: { pages: [{ _id: "p1" }] },
      },
    };
    expect(adaptFeedEnvelopeItemToNews(item1).pages).toHaveLength(1);

    const item2 = {
      entity: {
        _id: "e1",
        opinionData: { pages: [{ _id: "p1" }] },
      },
    };
    expect(adaptFeedEnvelopeItemToNews(item2).pages).toHaveLength(1);
  });
});
