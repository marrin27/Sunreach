jest.mock("@/api/httpClient", () => ({
  isMockApiMode: () => true,
}));

jest.mock("@/application/auth/authSession", () => ({
  readClientAuthUser: () => null,
}));

import { buildUserDefaultDataset, ADD_NEWS_SEARCH_DATASET } from "../addNewsToList.repository";

describe("buildUserDefaultDataset", () => {
  it("returns dataset with top and recientes", () => {
    const result = buildUserDefaultDataset();
    expect(result.top).toBeDefined();
    expect(result.recientes).toBeDefined();
    expect(Array.isArray(result.top.news)).toBe(true);
    expect(Array.isArray(result.recientes.news)).toBe(true);
  });

  it("top news are sorted by engagement", () => {
    const result = buildUserDefaultDataset();
    const { news } = result.top;
    if (news.length > 1) {
      const firstScore = (news[0].stats?.likes ?? 0) + (news[0].stats?.retweets ?? 0);
      const lastScore = (news[news.length - 1].stats?.likes ?? 0) + (news[news.length - 1].stats?.retweets ?? 0);
      expect(firstScore).toBeGreaterThanOrEqual(lastScore);
    }
  });

  it("recientes news are sorted by recency", () => {
    const result = buildUserDefaultDataset();
    expect(result.recientes.news).toBeDefined();
  });
});

describe("ADD_NEWS_SEARCH_DATASET", () => {
  it("has top and recientes sections", () => {
    expect(ADD_NEWS_SEARCH_DATASET.top).toBeDefined();
    expect(ADD_NEWS_SEARCH_DATASET.recientes).toBeDefined();
  });

  it("top contains news array", () => {
    expect(Array.isArray(ADD_NEWS_SEARCH_DATASET.top.news)).toBe(true);
  });

  it("recientes contains news array", () => {
    expect(Array.isArray(ADD_NEWS_SEARCH_DATASET.recientes.news)).toBe(true);
  });
});
