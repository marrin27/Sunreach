import http, { isMockApiMode } from "@/api/httpClient";
import { normalizeUserShape } from "@/contracts/normalizers";
import { CANONICAL_USERS } from "@/dataSource/canonicalUsers";
import {
  getFollowingSuggestions,
  getFollowingUsers,
  listFollowingUsers,
  listFollowingSuggestions,
} from "../following.repository";
import { hydrateUserEntry } from "../../../user/repositories/selectors";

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

    const result = await listFollowingUsers();

    expect(http.get).toHaveBeenCalledWith("/users");
    expect(result).toEqual([
      expect.objectContaining({
        id: "user-1",
        displayName: "Alerta Bilbao",
        handle: "BilbaoVigilante",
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

    await expect(listFollowingUsers()).rejects.toThrow(
      "La respuesta de usuarios seguidos no es valida"
    );
  });

  it("uses local profiles only in explicit mock mode", async () => {
    isMockApiMode.mockReturnValue(true);

    await expect(listFollowingUsers()).resolves.toEqual(getFollowingUsers());
    expect(http.get).not.toHaveBeenCalled();
  });

  it("stores canonical user handles without the backend @ prefix", () => {
    const bilbaoUser = CANONICAL_USERS.find((user) => user.handle === "BilbaoVigilante");

    expect(bilbaoUser).toBeDefined();
    expect(bilbaoUser.handle).not.toMatch(/^@/);
    expect(bilbaoUser.handle).toBe("BilbaoVigilante");
  });

  it("derives initials for canonical users so aside and profile surfaces share the same avatar fallback", () => {
    const bilbaoUser = CANONICAL_USERS.find((user) => user.handle === "BilbaoVigilante");

    expect(bilbaoUser).toBeDefined();
    expect(bilbaoUser.initials).toBe("AC");
  });

  it("hydrates canonical profile text for user-backed surfaces", () => {
    const hydrated = {
      handle: "BilbaoVigilante",
      displayName: "MonitorCiudad",
      initials: "MC",
      avatarUrl: "avatar.jpg",
    };
    const canonicalUser = CANONICAL_USERS.find((user) => user.handle === "BilbaoVigilante");
    const resolved = hydrateUserEntry(hydrated);

    expect(canonicalUser).toBeDefined();
    expect(resolved.displayName).toBe(canonicalUser.displayName);
    expect(resolved.initials).toBe(canonicalUser.initials);
  });

  it("strips the @ prefix from normalized user handles", () => {
    const normalized = normalizeUserShape({
      id: "user-1",
      displayName: "Alerta Bilbao",
      handle: "@BilbaoVigilante",
    });

    expect(normalized.handle).toBe("BilbaoVigilante");
  });

  it("hydrates suggestions with canonical summaries from the docs-backed dataset", () => {
    const suggestions = getFollowingSuggestions();
    const firstSuggestion = suggestions[0];

    expect(firstSuggestion).toBeDefined();
    expect(firstSuggestion.displayName).toBeTruthy();
    expect(firstSuggestion.handle).toBeTruthy();
  });

  it("keeps suggestions local because there is no backend endpoint yet", async () => {
    await expect(listFollowingSuggestions()).resolves.toEqual(expect.any(Array));
    expect(http.get).not.toHaveBeenCalled();
  });
});
