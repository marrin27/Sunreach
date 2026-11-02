import http, { isMockApiMode } from "@/api/httpClient";
import { fetchProfilePage } from "../profile.api";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("fetchProfilePage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
  });

  it("loads the backend Profile payload and adapts recent post news", async () => {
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
          publishedAt: "2026-05-22T10:00:00.000Z",
          entity: {
            status: "published",
            text: "Recent news",
          },
          author: {
            _id: "user-1",
            displayName: "Alerta Ciudadana Bilbao",
            handle: "@BilbaoVigilante",
            initials: "AB",
          },
        },
        {
          entityType: "news",
          entityId: "draft-news",
          publicId: "draft-public-id",
          entity: { status: "draft", text: "Not public" },
        },
      ],
      hasMoreNews: true,
      recentNewsLimit: 10,
    });

    const profile = await fetchProfilePage("user-1");

    expect(http.get).toHaveBeenCalledWith("/users/user-1");
    expect(profile).toMatchObject({
      id: "user-1",
      handle: "BilbaoVigilante",
      hasMoreNews: true,
      recentNewsLimit: 10,
      timeline: [
        expect.objectContaining({
          id: "news-1",
          text: "Recent news",
          authorId: "user-1",
          handle: "BilbaoVigilante",
        }),
      ],
    });
  });

  it("rejects a success payload without user", async () => {
    http.get.mockResolvedValue({
      recentNews: [],
    });

    await expect(fetchProfilePage("user-1")).rejects.toThrow(
      "Invalid user profile response"
    );
  });
});
