describe("home feed api", () => {
  let http;
  let isMockApiMode;
  let listNews;
  let adaptFeedItemToNews;

  beforeEach(() => {
    jest.resetModules();
    jest.doMock("@/api/httpClient", () => ({
      __esModule: true,
      default: {
        get: jest.fn(),
      },
      isMockApiMode: jest.fn(() => false),
    }));

    const httpClient = require("@/api/httpClient");
    http = httpClient.default;
    isMockApiMode = httpClient.isMockApiMode;

    const homeApi = require("../home.api");
    listNews = homeApi.listNews;
    adaptFeedItemToNews = homeApi.adaptFeedItemToNews;
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.dontMock("@/api/httpClient");
    jest.dontMock("../home.api");
  });

  it("loads Home news from the backend feeds endpoint", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          entityType: "news",
          entityId: "news-1",
          publicId: "A7x92LpQ",
          publishedAt: "2026-05-20T10:00:00.000Z",
          entity: {
            text: "Citizen notice",
            stats: {
              likes: 3,
              comments: 2,
              reposts: 1,
              views: 18,
            },
          },
          author: {
            _id: "user-1",
            displayName: "Alerta Ciudadana Bilbao",
            handle: "@BilbaoVigilante",
            initials: "AB",
            avatarUrl: "avatar.jpg",
            isVerified: true,
          },
        },
      ],
      nextCursor: null,
      hasMore: false,
      limit: 50,
      source: "users",
      types: ["news"],
    });

    const result = await listNews();

    expect(http.get).toHaveBeenCalledTimes(1);
    const [path] = http.get.mock.calls[0];
    expect(path.startsWith("/feeds?")).toBe(true);

    const params = new URLSearchParams(path.slice(path.indexOf("?")));
    expect(params.get("source")).toBe("users");
    expect(params.get("limit")).toBe("50");
    expect(params.getAll("types")).toEqual(["news"]);
    expect(result).toEqual([
      expect.objectContaining({
        id: "A7x92LpQ",
        entityId: "news-1",
        publicId: "A7x92LpQ",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "BilbaoVigilante",
        avatarUrl: "avatar.jpg",
        isVerified: true,
        text: "Citizen notice",
        newsedAt: "2026-05-20T10:00:00.000Z",
        publishedAt: "2026-05-20T10:00:00.000Z",
        stats: expect.objectContaining({
          likes: 3,
          replies: 2,
          retweets: 1,
          views: 18,
        }),
      }),
    ]);
  });

  it("rejects malformed real feed responses instead of falling back to mocks", async () => {
    http.get.mockResolvedValue({ results: [] });

    await expect(listNews()).rejects.toThrow("La respuesta de feeds no es valida");
  });

  it("adapts forum metadata without treating it as authoritative business logic", () => {
    const result = adaptFeedItemToNews({
      entityId: "news-2",
      publicId: "K29mLp8",
      publishedAt: "2026-05-20T11:00:00.000Z",
      entity: {
        text: "Published in forum",
      },
      author: {
        displayName: "Local account",
        handle: "@CuentaLocal",
      },
      forum: {
        _id: "forum-1",
        title: "Foro Bilbao",
        routeSlug: "forum-bilbao",
        bannerUrl: "banner.jpg",
        bannerAlt: "View of Bilbao",
      },
    });

    expect(result).toMatchObject({
      id: "K29mLp8",
      entityId: "news-2",
      publicId: "K29mLp8",
      newsedAt: "2026-05-20T11:00:00.000Z",
      text: "Published in forum",
      forum: {
        id: "forum-1",
        title: "Foro Bilbao",
        routeSlug: "forum-bilbao",
      },
    });
  });
});
