import { listSearchNewsResults } from "@/features/search/repositories/search.repository";
import { listTrendNews } from "../trendDetail.news";

jest.mock("@/features/search/repositories/search.repository", () => ({
  listSearchNewsResults: jest.fn(),
}));

describe("listTrendNews", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns no news without a trend topic", async () => {
    await expect(listTrendNews({ id: "trend-1" })).resolves.toEqual([]);
    expect(listSearchNewsResults).not.toHaveBeenCalled();
  });

  it("searches the trend topic and gives the trend media to the first row", async () => {
    listSearchNewsResults.mockResolvedValue([
      { id: "news-1", media: null },
      { id: "news-2", media: "news-2.jpg" },
    ]);

    const result = await listTrendNews({ topic: "Elections", media: "trend.jpg", mediaAlt: "Trend" });

    expect(listSearchNewsResults).toHaveBeenCalledWith({ query: "Elections" });
    expect(result[0]).toEqual(expect.objectContaining({ id: "news-1", media: "trend.jpg", mediaAlt: "Trend" }));
    expect(result[1]).toEqual({ id: "news-2", media: "news-2.jpg" });
  });
});
