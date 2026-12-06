import { listExploreTrendPosts } from "@/features/explore/repositories/explore.repository";
import { listTrendNews } from "../trendDetail.news";

jest.mock("@/features/explore/repositories/explore.repository", () => ({
  listExploreTrendPosts: jest.fn(),
}));

describe("listTrendNews", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns no news without a trend id", async () => {
    await expect(listTrendNews({ topic: "Elections" })).resolves.toEqual([]);
    expect(listExploreTrendPosts).not.toHaveBeenCalled();
  });

  it("returns the posts supplied by the trend endpoint unchanged", async () => {
    const posts = [
      { id: "news-1", media: null },
      { id: "news-2", media: "news-2.jpg" },
    ];
    listExploreTrendPosts.mockResolvedValue(posts);

    const result = await listTrendNews({
      id: "trend-1",
      topic: "Elections",
      media: "trend.jpg",
      mediaAlt: "Trend",
    });

    expect(listExploreTrendPosts).toHaveBeenCalledWith("trend-1");
    expect(result).toEqual(posts);
  });
});
