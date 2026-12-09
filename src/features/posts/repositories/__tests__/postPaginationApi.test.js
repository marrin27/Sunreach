import http from "@/api/httpClient";
import {
  buildPostCommentRepliesPath,
  buildPostCommentsPath,
  buildPostCommentThreadPath,
  buildPostListPath,
  fetchPostCommentThread,
  fetchPostPage,
  fetchPostCommentRepliesPage,
  fetchPostParentCommentsPage,
} from "../postPaginationApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

describe("post pagination api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("builds backend post list paths with cursor pagination", () => {
    expect(
      buildPostListPath({
        source: "forums",
        types: ["news", "opinion"],
        limit: 25,
        cursor: "next-1",
      })
    ).toBe("/posts?source=forums&limit=25&types=news&types=opinion&cursor=next-1");
  });

  it("filters explicitly non-public posts from backend feed pages", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          entityType: "news",
          entityId: "published-id",
          publicId: "published-public-id",
          entity: { status: "published", text: "Public" },
        },
        {
          entityType: "news",
          entityId: "draft-id",
          publicId: "draft-public-id",
          entity: { status: "draft", text: "Draft" },
        },
        {
          entityType: "news",
          entityId: "removed-id",
          publicId: "removed-public-id",
          status: "removed",
          entity: { text: "Removed" },
        },
      ],
      nextCursor: "next-page",
      hasMore: true,
    });

    const page = await fetchPostPage({ source: "users" });

    expect(page.items.map(({ publicId }) => publicId)).toEqual(["published-public-id"]);
    expect(page.nextCursor).toBe("next-page");
    expect(page.hasMore).toBe(true);
  });

  it("builds parent comment page paths from canonical post routes", () => {
    expect(
      buildPostCommentsPath(
        {
          scope: "u",
          ownerSlug: "mario",
          postType: "news",
          publicId: "A7x92LpQ",
        },
        {
          limit: 10,
          cursor: "comments-2",
        }
      )
    ).toBe("/posts/u/mario/news/A7x92LpQ/comments?limit=10&cursor=comments-2");
  });

  it("builds specific comment reply page paths", () => {
    expect(
      buildPostCommentRepliesPath(
        {
          scope: "f",
          ownerSlug: "tech",
          postType: "news",
          publicId: "B2",
        },
        "comment 1",
        {
          limit: 5,
          cursor: "reply-2",
        }
      )
    ).toBe("/posts/f/tech/news/B2/comments/comment%201/replies?limit=5&cursor=reply-2");
  });

  it("fetches and adapts parent comment pages", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          _id: "comment-1",
          text: "paginated comment",
          likes: 2,
          publishedAt: "2026-05-31T08:00:00.000Z",
        },
      ],
      nextCursor: "next-comments",
      hasMore: true,
    });

    const page = await fetchPostParentCommentsPage(
      {
        scope: "u",
        ownerSlug: "mario",
        postType: "news",
        publicId: "A7x92LpQ",
      },
      {
        limit: 10,
      }
    );

    expect(http.get).toHaveBeenCalledWith("/posts/u/mario/news/A7x92LpQ/comments?limit=10", {
      auth: false,
      retryOnAuth: false,
    });
    expect(page).toEqual({
      items: [
        expect.objectContaining({
          id: "comment-1",
          publishedAt: "2026-05-31T08:00:00.000Z",
          text: "paginated comment",
          likes: 2,
        }),
      ],
      nextCursor: "next-comments",
      hasMore: true,
    });
  });

  it("fetches and adapts reply pages for one comment", async () => {
    http.get.mockResolvedValue({
      items: [{ _id: "reply-1", text: "Reply", updatedAt: "2026-05-31T08:05:00.000Z" }],
      hasMore: false,
    });

    const page = await fetchPostCommentRepliesPage(
      {
        scope: "u",
        ownerSlug: "mario",
        postType: "news",
        publicId: "A7x92LpQ",
      },
      "comment-1"
    );

    expect(http.get).toHaveBeenCalledWith("/posts/u/mario/news/A7x92LpQ/comments/comment-1/replies?limit=10", {
      auth: false,
      retryOnAuth: false,
    });
    expect(page.hasMore).toBe(false);
    expect(page.items[0]).toMatchObject({
      id: "reply-1",
      publishedAt: null,
      updatedAt: "2026-05-31T08:05:00.000Z",
    });
  });

  it("builds the single comment thread path with an optional reply id", () => {
    const route = { scope: "u", ownerSlug: "mario", postType: "news", publicId: "A7x92LpQ" };

    expect(buildPostCommentThreadPath(route, "comment-1")).toBe(
      "/posts/u/mario/news/A7x92LpQ/comments/comment-1"
    );
    expect(buildPostCommentThreadPath(route, "comment-1", { replyId: "reply 2" })).toBe(
      "/posts/u/mario/news/A7x92LpQ/comments/comment-1?replyId=reply%202"
    );
    expect(buildPostCommentThreadPath(route, "")).toBeNull();
  });

  it("fetches one comment thread and adapts its replies", async () => {
    http.get.mockResolvedValue({
      _id: "comment-1",
      text: "Parent",
      createdAt: "2026-05-31T08:00:00.000Z",
      replies: [{ _id: "reply-2", text: "Reply", createdAt: "2026-05-31T08:05:00.000Z" }],
      repliesNextCursor: "next-replies",
      hasMoreReplies: true,
    });

    const thread = await fetchPostCommentThread(
      { scope: "u", ownerSlug: "mario", postType: "news", publicId: "A7x92LpQ" },
      "comment-1",
      { replyId: "reply-2" }
    );

    expect(http.get).toHaveBeenCalledWith(
      "/posts/u/mario/news/A7x92LpQ/comments/comment-1?replyId=reply-2",
      { auth: false, retryOnAuth: false }
    );
    expect(thread).toMatchObject({
      id: "comment-1",
      repliesNextCursor: "next-replies",
      hasMoreReplies: true,
    });
    expect(thread.replies[0]).toMatchObject({ id: "reply-2" });
  });

  it("does not request a thread without route parameters", async () => {
    await expect(fetchPostCommentThread({}, "comment-1")).resolves.toBeNull();
    expect(http.get).not.toHaveBeenCalled();
  });

  it("rejects an invalid comment thread payload", async () => {
    http.get.mockResolvedValue(null);

    await expect(
      fetchPostCommentThread(
        { scope: "u", ownerSlug: "mario", postType: "news", publicId: "A7x92LpQ" },
        "comment-1"
      )
    ).rejects.toThrow("Invalid comment thread response");
  });
});
