import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedItemToNews, listNews } from "../home.api";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("home feed api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
  });

  it("loads Home news from the backend feeds endpoint", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          entityType: "news",
          entityId: "news-1",
          newsedAt: "2026-05-20T10:00:00.000Z",
          entity: {
            text: "Aviso ciudadano",
            stats: {
              likes: 3,
              views: 18,
            },
          },
          author: {
            _id: "user-1",
            displayName: "Alerta Ciudadana Bilbao",
            handle: "@BilbaoVigilante",
            initials: "AB",
            avatarUrl: "avatar.jpg",
            avatarColor: "#2563eb",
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
        id: "news-1",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
        avatarUrl: "avatar.jpg",
        avatarColor: "#2563eb",
        isVerified: true,
        text: "Aviso ciudadano",
        newsedAt: "2026-05-20T10:00:00.000Z",
        stats: expect.objectContaining({
          likes: 3,
          views: 18,
          replies: 0,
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
      newsedAt: "2026-05-20T11:00:00.000Z",
      entity: {
        text: "Publicado en foro",
      },
      author: {
        displayName: "Cuenta local",
        handle: "@CuentaLocal",
      },
      forum: {
        _id: "forum-1",
        title: "Foro Bilbao",
        routeSlug: "foro-bilbao",
        bannerUrl: "banner.jpg",
        bannerAlt: "Vista de Bilbao",
      },
    });

    expect(result).toMatchObject({
      id: "news-2",
      text: "Publicado en foro",
      forum: {
        id: "forum-1",
        title: "Foro Bilbao",
        routeSlug: "foro-bilbao",
      },
    });
  });
});
