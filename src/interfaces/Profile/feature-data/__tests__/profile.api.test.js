import http, { isMockApiMode } from "@/api/httpClient";
import { fetchProfilePageByUserId } from "../profile.api";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("fetchProfilePageByUserId", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
  });

  it("loads the backend Profile payload and adapts recent feed news", async () => {
    http.get.mockResolvedValue({
      user: {
        _id: "user-1",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
        stats: {
          following: 1,
          followers: 2,
          news: 3,
          highlights: 4,
        },
      },
      recentNews: [
        {
          entityType: "news",
          entityId: "news-1",
          newsedAt: "2026-05-22T10:00:00.000Z",
          entity: {
            text: "Noticia reciente",
          },
          author: {
            _id: "user-1",
            displayName: "Alerta Ciudadana Bilbao",
            handle: "@BilbaoVigilante",
            initials: "AB",
          },
        },
      ],
      hasMoreNews: true,
      recentNewsLimit: 10,
    });

    const profile = await fetchProfilePageByUserId("user-1");

    expect(http.get).toHaveBeenCalledWith("/users/user-1");
    expect(profile).toMatchObject({
      id: "user-1",
      handle: "@BilbaoVigilante",
      hasMoreNews: true,
      recentNewsLimit: 10,
      timeline: [
        expect.objectContaining({
          id: "news-1",
          text: "Noticia reciente",
          authorId: "user-1",
          handle: "@BilbaoVigilante",
        }),
      ],
    });
  });

  it("rejects a success payload without user", async () => {
    http.get.mockResolvedValue({
      recentNews: [],
    });

    await expect(fetchProfilePageByUserId("user-1")).rejects.toThrow(
      "La respuesta de user profile no es valida"
    );
  });
});
