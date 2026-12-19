import { listExploreTrendPostsPage } from "@/features/explore/repositories/explore.repository";
import { listTrendNews } from "../trendDetail.news";

jest.mock("@/features/explore/repositories/explore.repository", () => ({
  listExploreTrendPostsPage: jest.fn(),
}));

describe("listTrendNews", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns no news without a trend id", async () => {
    await expect(listTrendNews({ topic: "Elections" })).resolves.toEqual([]);
    expect(listExploreTrendPostsPage).not.toHaveBeenCalled();
  });

  it("returns the posts supplied by the trend endpoint unchanged", async () => {
    const posts = [
      { id: "news-1", media: null },
      { id: "news-2", media: "news-2.jpg" },
    ];
    listExploreTrendPostsPage.mockResolvedValue({ items: posts, nextCursor: null, hasMore: false });

    const result = await listTrendNews({
      id: "trend-1",
      topic: "Elections",
      media: "trend.jpg",
      mediaAlt: "Trend",
    });

    expect(listExploreTrendPostsPage).toHaveBeenCalledWith("trend-1", { cursor: null });
    expect(result).toEqual(posts);
  });
});
