import {
  adaptCanonicalCommentToMockComment,
  getCanonicalCommentById,
  getCanonicalPostById,
  adaptCanonicalPostToMockNews,
  listCanonicalNews,
  isOwnerActive,
  canonicalPostsById,
  canonicalCommentsById,
} from "../canonicalPosts";

describe("adaptCanonicalCommentToMockComment", () => {
  it("adapts a canonical comment to mock format", () => {
    const comment = {
      _id: "c1",
      authorId: "1b4bac296ff0cde34888e6a6",
      text: "Test comment",
      likes: 5,
      dislikes: 1,
      createdAt: "2026-05-20T10:00:00.000Z",
    };
    const result = adaptCanonicalCommentToMockComment(comment);
    expect(result.id).toBe("c1");
    expect(result.text).toBe("Test comment");
    expect(result.likes).toBe(5);
    expect(result.dislikes).toBe(1);
    expect(result.publishedAt).toBe("2026-05-20T10:00:00.000Z");
  });

  it("returns defaults for empty input", () => {
    const result = adaptCanonicalCommentToMockComment();
    expect(result.id).toBe("");
    expect(result.text).toBe("");
    expect(result.likes).toBe(0);
    expect(result.replies).toEqual([]);
  });

  it("includes user identity from authorId", () => {
    const comment = {
      _id: "c1",
      authorId: "1b4bac296ff0cde34888e6a6",
    };
    const result = adaptCanonicalCommentToMockComment(comment);
    expect(result.displayName).toBeTruthy();
    expect(result.handle).toBeTruthy();
  });
});

describe("getCanonicalCommentById", () => {
  it("returns null for unknown comment", () => {
    expect(getCanonicalCommentById("unknown")).toBeNull();
  });

  it("returns adapted comment for known id", () => {
    const firstCommentId = canonicalCommentsById.keys().next().value;
    if (firstCommentId) {
      const result = getCanonicalCommentById(firstCommentId);
      expect(result).toBeTruthy();
      expect(result.id).toBe(firstCommentId);
    }
  });
});

describe("getCanonicalPostById", () => {
  it("returns null for unknown post", () => {
    expect(getCanonicalPostById("unknown")).toBeNull();
  });

  it("returns post for known id", () => {
    const firstPostId = canonicalPostsById.keys().next().value;
    if (firstPostId) {
      const result = getCanonicalPostById(firstPostId);
      expect(result).toBeTruthy();
      expect(result._id).toBe(firstPostId);
    }
  });
});

describe("adaptCanonicalPostToMockNews", () => {
  it("preserves the first attachment as the primary media object", () => {
    const primaryMedia = {
      _id: "media-1",
      type: "video",
      url: "https://example.com/video.mp4",
      alt: "Interview",
    };
    const result = adaptCanonicalPostToMockNews({
      _id: "f1",
      attachments: { media: [primaryMedia] },
    });

    expect(result.media).toBe(primaryMedia);
    expect(result.media).toMatchObject({
      _id: "media-1",
      type: "video",
      url: "https://example.com/video.mp4",
      alt: "Interview",
    });
  });

  it("uses null as primary media when there are no attachments", () => {
    const result = adaptCanonicalPostToMockNews({
      _id: "f1",
      attachments: { media: [] },
    });

    expect(result.media).toBeNull();
  });

  it("adapts a post to mock news format", () => {
    const post = {
      _id: "f1",
      publicId: "news-1",
      type: "news",
      authorId: "1b4bac296ff0cde34888e6a6",
      text: "News text",
      publishedAt: "2026-05-20T10:00:00.000Z",
      stats: { likes: 10, views: 100 },
    };
    const result = adaptCanonicalPostToMockNews(post);
    expect(result.id).toBe("news-1");
    expect(result.type).toBe("news");
    expect(result.text).toBe("News text");
    expect(result.authorId).toBe("1b4bac296ff0cde34888e6a6");
    expect(result.stats.likes).toBe(10);
    expect(result.stats.views).toBe(100);
  });

  it("falls back to _id when publicId is absent", () => {
    const post = { _id: "f1" };
    const result = adaptCanonicalPostToMockNews(post);
    expect(result.id).toBe("f1");
  });

  it("returns defaults for empty input", () => {
    const result = adaptCanonicalPostToMockNews();
    expect(result.id).toBe("");
    expect(result.text).toBe("");
    expect(result.stats.likes).toBe(0);
  });
});

describe("listCanonicalNews", () => {
  it("returns all news when no options provided", () => {
    const result = listCanonicalNews();
    expect(result.length).toBeGreaterThan(0);
    result.forEach((news) => {
      expect(news.type).toBe("news");
      expect(["draft", "removed"]).not.toContain(news.status);
    });
  });

  it("filters by authorId when provided", () => {
    const result = listCanonicalNews({ authorId: "1b4bac296ff0cde34888e6a6" });
    result.forEach((news) => {
      expect(news.authorId).toBe("1b4bac296ff0cde34888e6a6");
    });
  });

  it("respects limit option", () => {
    const result = listCanonicalNews({ limit: 2 });
    expect(result).toHaveLength(2);
  });

  it("excludes news owned by inactive users before applying the limit", () => {
    const result = listCanonicalNews({ limit: 3 });

    expect(result).toHaveLength(3);
    expect(result.map((news) => news.publicId)).not.toContain("KRX3sScb");
    result.forEach((news) => expect(isOwnerActive(news)).toBe(true));
  });

  it("sorts by publishedAt descending", () => {
    const result = listCanonicalNews();
    if (result.length > 1) {
      const first = new Date(result[0].publishedAt).getTime();
      const last = new Date(result[result.length - 1].publishedAt).getTime();
      expect(first).toBeGreaterThanOrEqual(last);
    }
  });
});

describe("isOwnerActive", () => {
  it("allows posts whose user owner is active or has no inactive marker", () => {
    expect(isOwnerActive({ container: { type: "user", id: "b1fd84799a3ec9f0c13e300e" } })).toBe(true);
    expect(isOwnerActive({ container: { type: "user", id: "unknown-user" } })).toBe(true);
  });

  it("excludes posts whose user owner is inactive", () => {
    expect(isOwnerActive({ container: { type: "user", id: "7dbac23a6f669340a1d09104" } })).toBe(false);
  });

  it("does not apply the user-owner check to forum posts", () => {
    expect(isOwnerActive({ container: { type: "forum", id: "inactive-owner" } })).toBe(true);
  });
});
