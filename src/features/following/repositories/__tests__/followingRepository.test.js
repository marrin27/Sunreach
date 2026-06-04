import http, { isMockApiMode } from "@/api/httpClient";
import {
  getFollowingProfiles,
  listFollowingProfiles,
  listFollowingSuggestions,
} from "../followingRepository";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("followingRepository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
  });

  it("loads followed users from the backend users endpoint in real mode", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          _id: "user-1",
          displayName: "Alerta Bilbao",
          handle: "@BilbaoVigilante",
          initials: "AB",
          avatarUrl: "avatar.jpg",
          stats: {
            following: 1,
            followers: 2,
            news: 3,
            highlights: 4,
          },
        },
      ],
      count: 1,
    });

    const result = await listFollowingProfiles();

    expect(http.get).toHaveBeenCalledWith("/users");
    expect(result).toEqual([
      expect.objectContaining({
        id: "user-1",
        displayName: "Alerta Bilbao",
        handle: "@BilbaoVigilante",
        avatarUrl: "avatar.jpg",
        stats: expect.objectContaining({
          following: 1,
          followers: 2,
          news: 3,
          highlights: 4,
        }),
      }),
    ]);
  });

  it("rejects malformed backend followed-user payloads", async () => {
    http.get.mockResolvedValue({ results: [] });

    await expect(listFollowingProfiles()).rejects.toThrow(
      "La respuesta de usuarios seguidos no es valida"
    );
  });

  it("uses local profiles only in explicit mock mode", async () => {
    isMockApiMode.mockReturnValue(true);

    await expect(listFollowingProfiles()).resolves.toEqual(getFollowingProfiles());
    expect(http.get).not.toHaveBeenCalled();
  });

  it("keeps suggestions local because there is no backend endpoint yet", async () => {
    await expect(listFollowingSuggestions()).resolves.toEqual(expect.any(Array));
    expect(http.get).not.toHaveBeenCalled();
  });
});
