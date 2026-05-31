import http, { isMockApiMode } from "@/api/httpClient";
import {
  buildCommentRepliesPath,
  buildFeedCommentsPath,
  buildFeedListPath,
  fetchFeedCommentRepliesPage,
  fetchFeedParentCommentsPage,
} from "../feedPaginationApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("feed pagination api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
  });

  it("builds backend feed list paths with cursor pagination", () => {
    expect(
      buildFeedListPath({
        source: "forums",
        types: ["news", "opinion"],
        limit: 25,
        cursor: "next-1",
      })
    ).toBe("/feeds?source=forums&limit=25&types=news&types=opinion&cursor=next-1");
  });

  it("builds parent comment page paths from canonical feed routes", () => {
    expect(
      buildFeedCommentsPath(
        {
          scope: "u",
          ownerSlug: "mario",
          feedType: "news",
          publicId: "A7x92LpQ",
        },
        {
          limit: 10,
          cursor: "comments-2",
        }
      )
    ).toBe("/feeds/u/mario/news/A7x92LpQ/comments?limit=10&cursor=comments-2");
  });

  it("builds specific comment reply page paths", () => {
    expect(
      buildCommentRepliesPath(
        {
          scope: "f",
          ownerSlug: "tech",
          feedType: "news",
          publicId: "B2",
        },
        "comment 1",
        {
          limit: 5,
          cursor: "reply-2",
        }
      )
    ).toBe("/feeds/f/tech/news/B2/comments/comment%201/replies?limit=5&cursor=reply-2");
  });

  it("fetches and adapts parent comment pages", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          _id: "comment-1",
          text: "Comentario paginado",
          likes: 2,
          createdAt: "2026-05-31T08:00:00.000Z",
        },
      ],
      nextCursor: "next-comments",
      hasMore: true,
    });

    const page = await fetchFeedParentCommentsPage(
      {
        scope: "u",
        ownerSlug: "mario",
        feedType: "news",
        publicId: "A7x92LpQ",
      },
      {
        limit: 10,
      }
    );

    expect(http.get).toHaveBeenCalledWith("/feeds/u/mario/news/A7x92LpQ/comments?limit=10", {
      auth: false,
      retryOnAuth: false,
    });
    expect(page).toEqual({
      items: [
        expect.objectContaining({
          id: "comment-1",
          newsedAt: "2026-05-31T08:00:00.000Z",
          text: "Comentario paginado",
          likes: 2,
        }),
      ],
      nextCursor: "next-comments",
      hasMore: true,
    });
  });

  it("fetches and adapts reply pages for one comment", async () => {
    http.get.mockResolvedValue({
      items: [{ _id: "reply-1", text: "Respuesta", updatedAt: "2026-05-31T08:05:00.000Z" }],
      hasMore: false,
    });

    const page = await fetchFeedCommentRepliesPage(
      {
        scope: "u",
        ownerSlug: "mario",
        feedType: "news",
        publicId: "A7x92LpQ",
      },
      "comment-1"
    );

    expect(http.get).toHaveBeenCalledWith("/feeds/u/mario/news/A7x92LpQ/comments/comment-1/replies?limit=10", {
      auth: false,
      retryOnAuth: false,
    });
    expect(page.hasMore).toBe(false);
    expect(page.items[0]).toMatchObject({
      id: "reply-1",
      newsedAt: "2026-05-31T08:05:00.000Z",
    });
  });
});
