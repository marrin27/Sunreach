jest.mock("@/api/apiRepository", () => ({
  isArrayPayload: (data) => Array.isArray(data),
  isObjectPayload: (data) => data && typeof data === "object" && !Array.isArray(data),
  resolveApiOrMock: jest.fn(({ mockResolver }) => Promise.resolve(mockResolver())),
}));

import { resolveApiOrMock } from "@/api/apiRepository";
import {
  getListsOverview,
  findListById,
  getFeaturedSources,
  listFeaturedSources,
  LISTS_OVERVIEW,
} from "../lists.repository";
import { getAllUsers } from "@/features/user/repositories";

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
    expect(lists.length).toBeGreaterThan(0);
    const result = findListById(lists[0].id);
    expect(result).toBeTruthy();
    expect(result.id).toBe(lists[0].id);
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

  it("selects three distinct users from the registered user collection", () => {
    const sources = getFeaturedSources();
    const registeredHandles = new Set(getAllUsers().map((user) => user.handle));

    expect(sources).toHaveLength(3);
    expect(new Set(sources.map((source) => source.handle)).size).toBe(3);
    sources.forEach((source) => {
      expect(registeredHandles.has(source.handle)).toBe(true);
    });
  });

  it("uses the featured sources endpoint boundary", async () => {
    await expect(listFeaturedSources()).resolves.toHaveLength(3);
    expect(resolveApiOrMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/featured-sources" })
    );
  });
});

describe("LISTS_OVERVIEW", () => {
  it("is a non-empty array", () => {
    expect(LISTS_OVERVIEW.length).toBeGreaterThan(0);
  });
});
