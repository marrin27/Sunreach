import { listCanonicalLists } from "../canonicalLists";
import { isOwnerActive } from "../canonicalPosts";
import { normalizeCanonicalHandle } from "../canonicalUsers";
import { CURRENT_USER_HANDLE } from "@/features/user/repositories/user.mock";

describe("listCanonicalLists", () => {
  it("returns an array of lists", () => {
    const result = listCanonicalLists();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("has lists with required fields", () => {
    const lists = listCanonicalLists();
    lists.forEach((list) => {
      expect(list.id).toBeTruthy();
      expect(list.routeId).toBeTruthy();
      expect(list.name).toBeTruthy();
      expect(list.createdBy).toBeTruthy();
      expect(list.createdBy.handle).toBeDefined();
    });
  });

  it("has lists with news array", () => {
    const lists = listCanonicalLists();
    lists.forEach((list) => {
      expect(Array.isArray(list.news)).toBe(true);
      list.news.forEach((post) => {
        expect(["draft", "removed"]).not.toContain(post.status);
        expect(isOwnerActive(post)).toBe(true);
      });
    });
  });

  it("has visibility field", () => {
    const lists = listCanonicalLists();
    lists.forEach((list) => {
      expect(list.visibility).toBeTruthy();
    });
  });

  it("marks only the mock current user's lists as current user", () => {
    const lists = listCanonicalLists();
    const currentHandle = normalizeCanonicalHandle(CURRENT_USER_HANDLE);
    const ownLists = lists.filter(
      (list) => normalizeCanonicalHandle(list.createdBy.handle) === currentHandle
    );

    expect(ownLists.length).toBeGreaterThan(0);
    lists.forEach((list) => {
      expect(list.createdBy.isCurrentUser).toBe(ownLists.includes(list));
    });
  });
});
