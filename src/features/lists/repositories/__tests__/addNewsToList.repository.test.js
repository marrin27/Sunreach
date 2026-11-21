import http from "@/api/httpClient";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { listSearchNewsResults } from "@/features/search/repositories/search.repository";
import {
  EMPTY_ADD_NEWS_DATASET,
  listAddNewsDefaultDataset,
  listAddNewsSearchDataset,
} from "../addNewsToList.repository";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

jest.mock("@/features/user/repositories/currentUser", () => ({
  getCurrentUser: jest.fn(),
}));

jest.mock("@/features/search/repositories/search.repository", () => ({
  listSearchNewsResults: jest.fn(),
}));

describe("add news to list repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns the empty dataset when there is no authenticated user", async () => {
    getCurrentUser.mockReturnValue(null);

    await expect(listAddNewsDefaultDataset()).resolves.toBe(EMPTY_ADD_NEWS_DATASET);
    expect(http.get).not.toHaveBeenCalled();
  });

  it("loads the news of the authenticated user", async () => {
    getCurrentUser.mockReturnValue({ id: "user-1" });
    http.get.mockResolvedValue({ items: [], nextCursor: null, hasMore: false });

    const result = await listAddNewsDefaultDataset();

    expect(http.get).toHaveBeenCalledWith("/users/user-1/posts?limit=50&types=news");
    expect(result.top.news).toEqual([]);
    expect(result.recientes.news).toEqual([]);
  });

  it("sorts search results by engagement and by recency", async () => {
    listSearchNewsResults.mockResolvedValue([
      { id: "old-popular", publishedAt: "2026-01-01T00:00:00.000Z", stats: { likes: 10, retweets: 5 } },
      { id: "new-quiet", publishedAt: "2026-02-01T00:00:00.000Z", stats: { likes: 1, retweets: 0 } },
    ]);

    const result = await listAddNewsSearchDataset("news");

    expect(listSearchNewsResults).toHaveBeenCalledWith({ query: "news" });
    expect(result.top.news.map((item) => item.id)).toEqual(["old-popular", "new-quiet"]);
    expect(result.recientes.news.map((item) => item.id)).toEqual(["new-quiet", "old-popular"]);
  });
});
