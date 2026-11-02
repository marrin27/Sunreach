import { buildMockNews } from "../selectors";

describe("buildMockNews", () => {
  it("returns an array of news items", () => {
    const result = buildMockNews();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("returns news with required fields", () => {
    const news = buildMockNews();
    news.forEach((item) => {
      expect(item.id).toBeTruthy();
      expect(item.type).toBe("news");
      expect(item.displayName).toBeTruthy();
      expect(item.handle).toBeTruthy();
      expect(["draft", "removed"]).not.toContain(item.status);
    });
  });

  it("shifts dates based on reference date", () => {
    const original = buildMockNews("2024-10-18T12:00:00.000Z");
    const shifted = buildMockNews("2024-10-19T12:00:00.000Z");

    if (original.length > 0 && shifted.length > 0) {
      expect(original[0].publishedAt).not.toBe(shifted[0].publishedAt);
    }
  });

  it("includes comments array", () => {
    const news = buildMockNews();
    news.forEach((item) => {
      expect(Array.isArray(item.comments)).toBe(true);
    });
  });
});
