import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedDetailResponse, buildFeedDetailPath, fetchFeedRouteDetail } from "../feedDetailApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("feed detail api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
  });

  it("builds the canonical backend detail path", () => {
    expect(
      buildFeedDetailPath({
        scope: "u",
        ownerSlug: "mario",
        feedType: "news",
        publicId: "A7x92LpQ",
      })
    ).toBe("/feeds/u/mario/news/A7x92LpQ");
  });

  it("loads a feed detail route from the backend resolver", async () => {
    http.get.mockResolvedValue({
      item: {
        entityType: "news",
        entityId: "feed-1",
        publicId: "A7x92LpQ",
        publishedAt: "2026-05-31T07:41:16.147Z",
        entity: {
          text: "Detalle de feed",
          stats: {
            comments: 4,
            reposts: 2,
            likes: 8,
            views: 100,
          },
        },
        author: {
          _id: "user-1",
          displayName: "Mario",
          handle: "@mario",
          initials: "MR",
          avatarUrl: "avatar.jpg",
        },
      },
      parentComments: [
        {
          _id: "comment-1",
          feedId: "feed-1",
          authorId: "user-2",
          text: "Comentario",
          likes: 1,
          dislikes: 0,
          createdAt: "2026-05-31T08:00:00.000Z",
          updatedAt: "2026-05-31T08:00:00.000Z",
        },
      ],
      parentCommentsLimit: 10,
      hasMoreParentComments: false,
    });

    const result = await fetchFeedRouteDetail({
      scope: "u",
      ownerSlug: "mario",
      feedType: "news",
      publicId: "A7x92LpQ",
    });

    expect(http.get).toHaveBeenCalledWith("/feeds/u/mario/news/A7x92LpQ", {
      auth: false,
      retryOnAuth: false,
    });
    expect(result).toEqual({
      entityType: "news",
      entity: expect.objectContaining({
        id: "A7x92LpQ",
        entityId: "feed-1",
        publicId: "A7x92LpQ",
        feedRouteParams: {
          scope: "u",
          ownerSlug: "mario",
          feedType: "news",
          publicId: "A7x92LpQ",
        },
        newsedAt: "2026-05-31T07:41:16.147Z",
        publishedAt: "2026-05-31T07:41:16.147Z",
        text: "Detalle de feed",
        stats: expect.objectContaining({
          replies: 4,
          retweets: 2,
          likes: 8,
          views: 100,
        }),
        comments: [
          expect.objectContaining({
            id: "comment-1",
            newsedAt: "2026-05-31T08:00:00.000Z",
            text: "Comentario",
          }),
        ],
      }),
    });
  });

  it("adapts opinion details without treating them as news-only data", () => {
    const result = adaptFeedDetailResponse({
      item: {
        entityType: "opinion",
        entityId: "opinion-1",
        publicId: "B82kLm9",
        publishedAt: "2026-05-31T07:41:16.147Z",
        entity: {
          text: "Opinion base",
          status: "published",
          opinionData: {
            format: "poll",
            context: "Contexto de opinion",
            poll: { options: [] },
            participantCount: 12,
          },
        },
      },
      parentComments: [],
    });

    expect(result).toMatchObject({
      entityType: "opinion",
      entity: {
        id: "B82kLm9",
        context: "Contexto de opinion",
        format: "poll",
        status: "active",
        participantCount: 12,
      },
    });
  });
});
