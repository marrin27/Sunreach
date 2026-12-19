import http from "@/api/httpClient";
import { listSearchNewsPage, listSearchPeoplePage } from "../search.repository";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

describe("search repository pagination", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns an empty page without calling the backend for an empty query", async () => {
    await expect(listSearchNewsPage({ query: " " })).resolves.toEqual({
      items: [],
      nextCursor: null,
      hasMore: false,
    });
    expect(http.get).not.toHaveBeenCalled();
  });

  it("sends the cursor and exposes the next cursor for people", async () => {
    http.get.mockResolvedValue({
      items: [{ id: "user-1", handle: "reporter", displayName: "Reporter One" }],
      nextCursor: "next-people",
      hasMore: true,
    });

    const page = await listSearchPeoplePage({ query: "reporter", cursor: "prev-people" });

    expect(http.get).toHaveBeenCalledWith(expect.stringContaining("cursor=prev-people"));
    expect(page.nextCursor).toBe("next-people");
    expect(page.hasMore).toBe(true);
    expect(page.items).toHaveLength(1);
  });

  it("reports no more news when the backend sends no cursor", async () => {
    http.get.mockResolvedValue({ items: [], nextCursor: null, hasMore: false });

    const page = await listSearchNewsPage({ query: "news" });

    expect(http.get).toHaveBeenCalledWith(expect.not.stringContaining("cursor="));
    expect(page).toEqual({ items: [], nextCursor: null, hasMore: false });
  });
});
