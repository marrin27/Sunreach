import { listCanonicalLists } from "../canonicalLists";
import { isOwnerActive } from "../canonicalPosts";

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

  it("identifies current user correctly", () => {
    const lists = listCanonicalLists();
    const currentUserList = lists.find((l) => l.createdBy.handle === "@tu_redaccion");
    if (currentUserList) {
      expect(currentUserList.createdBy.isCurrentUser).toBe(true);
    }
  });
});
