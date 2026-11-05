import http, { isMockApiMode } from "@/api/httpClient";
import { adaptPostDetailResponse, buildPostDetailPath, fetchPostRouteDetail } from "../postDetailApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  getApiBaseUrl: jest.fn(() => "http://localhost:8000/api/v1"),
  isMockApiMode: jest.fn(),
}));

describe("post detail api compatibility", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    isMockApiMode.mockReturnValue(false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("builds the canonical backend detail path", () => {
    expect(
      buildPostDetailPath({
        scope: "u",
        ownerSlug: "mario",
        postType: "news",
        publicId: "A7x92LpQ",
      })
    ).toBe("/posts/u/mario/news/A7x92LpQ");
  });

  it("loads a post detail route from the backend resolver", async () => {
    http.get.mockResolvedValue({
      item: {
        entityType: "news",
        entityId: "post-1",
        publicId: "A7x92LpQ",
        publishedAt: "2026-05-31T07:41:16.147Z",
        entity: {
          text: "Post detail",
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
          postId: "post-1",
          authorId: "user-2",
          author: {
            _id: "user-2",
            displayName: "Comment Author",
            handle: "@comment-author",
            avatarUrl: "comment-author.jpg",
          },
          text: "comment",
          replies: [
            {
              _id: "reply-1",
              createdBy: {
                userId: "user-3",
                displayName: "Reply Author",
                handle: "@reply-author",
              },
              text: "reply",
            },
          ],
          likes: 1,
          dislikes: 0,
          publishedAt: "2026-05-31T08:00:00.000Z",
          updatedAt: "2026-05-31T08:00:00.000Z",
        },
      ],
      parentCommentsLimit: 10,
      hasMoreParentComments: false,
    });

    const result = await fetchPostRouteDetail({
      scope: "u",
      ownerSlug: "mario",
      postType: "news",
      publicId: "A7x92LpQ",
    });

    expect(http.get).toHaveBeenCalledWith("/posts/u/mario/news/A7x92LpQ", {
      auth: false,
      retryOnAuth: false,
    });
    expect(result).toEqual({
      entityType: "news",
      entity: expect.objectContaining({
        id: "A7x92LpQ",
        entityId: "post-1",
        publicId: "A7x92LpQ",
        postRouteParams: {
          scope: "u",
          ownerSlug: "mario",
          postType: "news",
          publicId: "A7x92LpQ",
        },
        publishedAt: "2026-05-31T07:41:16.147Z",
        text: "Post detail",
        stats: expect.objectContaining({
          replies: 4,
          retweets: 2,
          likes: 8,
          views: 100,
        }),
        comments: [
          expect.objectContaining({
            id: "comment-1",
            text: "comment",
            displayName: "Comment Author",
            handle: "@comment-author",
            avatarUrl: "comment-author.jpg",
            replies: [
              expect.objectContaining({
                id: "reply-1",
                authorId: "user-3",
                displayName: "Reply Author",
              }),
            ],
          }),
        ],
      }),
    });
  });

  it("shares an in-flight backend request for the same post route", async () => {
    let resolveRequest;
    http.get.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );
    const routeParams = {
      scope: "u",
      ownerSlug: "mario",
      postType: "news",
      publicId: "dedupe-post",
    };

    const firstRequest = fetchPostRouteDetail(routeParams);
    const secondRequest = fetchPostRouteDetail(routeParams);

    expect(http.get).toHaveBeenCalledTimes(1);
    resolveRequest({
      item: {
        entityType: "news",
        publicId: "dedupe-post",
        entity: { text: "Shared response" },
      },
    });
    await expect(firstRequest).resolves.toEqual(
      expect.objectContaining({ entityType: "news" })
    );
    await expect(secondRequest).resolves.toEqual(
      expect.objectContaining({ entityType: "news" })
    );
  });

  it("adapts opinion details without treating them as news-only data", () => {
    const result = adaptPostDetailResponse({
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
            context: "Opinion context",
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
        context: "Opinion context",
        format: "poll",
        status: "active",
        participantCount: 12,
      },
    });
  });
});
