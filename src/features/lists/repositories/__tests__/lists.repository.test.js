import { normalizeListShape } from "@/contracts/normalizers";
import { hydrateUserEntry } from "@/features/user/repositories/selectors";

jest.mock("@/api/apiRepository", () => ({
  isArrayPayload: (data) => Array.isArray(data),
  isObjectPayload: (data) => data && typeof data === "object" && !Array.isArray(data),
  resolveApiOrMock: ({ mockResolver }) => Promise.resolve(mockResolver()),
}));

import {
  getListsOverview,
  findListById,
  getFeaturedSources,
  LISTS_OVERVIEW,
} from "../lists.repository";

describe("getListsOverview", () => {
  it("returns an array of lists", () => {
    const result = getListsOverview();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns lists with required fields", () => {
    const lists = getListsOverview();
    lists.forEach((list) => {
      expect(list.id).toBeTruthy();
      expect(list.routeId).toBeTruthy();
      expect(list.name).toBeTruthy();
      expect(list.createdBy).toBeTruthy();
    });
  });

  it("hydrates createdBy with user data", () => {
    const lists = getListsOverview();
    lists.forEach((list) => {
      expect(list.createdBy.handle).toBeDefined();
    });
  });

  it("hydrates saved posts from list item relationships", () => {
    const lists = getListsOverview();

    expect(lists.length).toBeGreaterThan(0);
    lists.forEach((list) => {
      expect(list.news.length).toBeGreaterThan(0);
      expect(list.news[0].id).toBeTruthy();
      expect(list.news[0].text).toBeTruthy();
    });
  });
});

describe("findListById", () => {
  it("returns null for empty id", () => {
    expect(findListById("")).toBeNull();
    expect(findListById(null)).toBeNull();
  });

  it("finds list by id", () => {
    const lists = getListsOverview();
    if (lists.length > 0) {
      const result = findListById(lists[0].id);
      expect(result).toBeTruthy();
      expect(result.id).toBe(lists[0].id);
    }
  });

  it("returns null for unknown id", () => {
    expect(findListById("unknown-id")).toBeNull();
  });
});

describe("getFeaturedSources", () => {
  it("returns an array of users", () => {
    const result = getFeaturedSources();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns users with hydrated identity", () => {
    const sources = getFeaturedSources();
    sources.forEach((source) => {
      expect(source.displayName).toBeTruthy();
      expect(source.handle).toBeTruthy();
    });
  });
});

describe("LISTS_OVERVIEW", () => {
  it("is a non-empty array", () => {
    expect(LISTS_OVERVIEW.length).toBeGreaterThan(0);
  });
});
