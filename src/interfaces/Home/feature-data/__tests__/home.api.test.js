describe("home post api", () => {
  let http;
  let listNews;
  let listNewsPage;
  let adaptPostItemToNews;

  beforeEach(() => {
    jest.resetModules();
    jest.doMock("@/api/httpClient", () => ({
      __esModule: true,
      default: {
        get: jest.fn(),
      },
    }));

    const httpClient = require("@/api/httpClient");
    http = httpClient.default;

    const homeApi = require("../home.api");
    listNews = homeApi.listNews;
    listNewsPage = homeApi.listNewsPage;
    adaptPostItemToNews = homeApi.adaptPostItemToNews;
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.dontMock("@/api/httpClient");
    jest.dontMock("../home.api");
  });

  it("loads Home news from the backend posts endpoint", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          entityType: "news",
          entityId: "news-1",
          publicId: "A7x92LpQ",
          publishedAt: "2026-05-20T10:00:00.000Z",
          entity: {
            status: "published",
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
        {
          entityType: "news",
          entityId: "draft-news",
          publicId: "draft-public-id",
          entity: { status: "draft", text: "Draft" },
        },
        {
          entityType: "news",
          entityId: "removed-news",
          publicId: "removed-public-id",
          status: "removed",
          entity: { text: "Removed" },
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
    expect(path.startsWith("/posts?")).toBe(true);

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

  it("keeps legacy backend feed items that omit status", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          entityType: "news",
          entityId: "legacy-news",
          publicId: "legacy-public-id",
          entity: { text: "Legacy news" },
        },
      ],
    });

    await expect(listNews()).resolves.toEqual([
      expect.objectContaining({ publicId: "legacy-public-id" }),
    ]);
  });

  it("returns the pagination cursor with a page of posts", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          entityType: "news",
          entityId: "news-1",
          publicId: "page-news",
          entity: { text: "Paged news" },
        },
      ],
      nextCursor: "cursor-2",
      hasMore: true,
    });

    const page = await listNewsPage({ cursor: "cursor-1" });

    const [path] = http.get.mock.calls[0];
    expect(new URLSearchParams(path.slice(path.indexOf("?"))).get("cursor")).toBe("cursor-1");
    expect(page).toMatchObject({ nextCursor: "cursor-2", hasMore: true });
    expect(page.items).toHaveLength(1);
  });

  it("reports no further page without a cursor", async () => {
    http.get.mockResolvedValue({ items: [], nextCursor: null, hasMore: true });

    await expect(listNewsPage()).resolves.toMatchObject({ nextCursor: null, hasMore: false });
  });

  it("rejects malformed real post responses instead of falling back to mocks", async () => {
    http.get.mockResolvedValue({ results: [] });

    await expect(listNews()).rejects.toThrow("Invalid posts response");
  });

  it("adapts forum metadata without treating it as authoritative business logic", () => {
    const result = adaptPostItemToNews({
      entityId: "news-2",
      publicId: "K29mLp8",
      publishedAt: "2026-05-20T11:00:00.000Z",
      entity: {
        text: "Published in forum",
      },
      author: {
        displayName: "Local account",
        handle: "@localaccount",
      },
      forum: {
        _id: "forum-1",
        title: "Bilbao Forum",
        routeSlug: "forum-bilbao",
        bannerUrl: "banner.jpg",
        bannerAlt: "View of Bilbao",
      },
    });

    expect(result).toMatchObject({
      id: "K29mLp8",
      entityId: "news-2",
      publicId: "K29mLp8",
      text: "Published in forum",
      forum: {
        id: "forum-1",
        title: "Bilbao Forum",
        routeSlug: "forum-bilbao",
      },
    });
  });
});
