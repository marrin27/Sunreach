import http, { isMockApiMode } from "@/api/httpClient";
import {
  buildCommentRepliesPath,
  buildPostCommentsPath,
  buildPostListPath,
  fetchPostCommentRepliesPage,
  fetchPostParentCommentsPage,
} from "../postPaginationApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("post pagination api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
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
      buildCommentRepliesPath(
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
      publishedAt: "2026-05-31T08:05:00.000Z",
    });
  });
});
