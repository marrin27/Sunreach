import { filterPublicPosts, isPublicPost } from "../postVisibility";

describe("post visibility", () => {
  it.each(["draft", "removed", "unrecognized"])("hides explicit %s status", (status) => {
    expect(isPublicPost({ status })).toBe(false);
  });

  it("allows published posts and published opinion UI status", () => {
    expect(isPublicPost({ status: "published" })).toBe(true);
    expect(isPublicPost({ status: "active" })).toBe(true);
  });

  it("allows legacy post payloads that omit status", () => {
    expect(isPublicPost({ id: "legacy-post" })).toBe(true);
  });

  it("reads status from post envelopes", () => {
    expect(isPublicPost({ entity: { status: "draft" } })).toBe(false);
  });

  it("filters non-public posts without reordering public items", () => {
    const posts = [
      { id: "first", status: "published" },
      { id: "draft", status: "draft" },
      { id: "legacy" },
      { id: "removed", status: "removed" },
    ];

    expect(filterPublicPosts(posts).map(({ id }) => id)).toEqual(["first", "legacy"]);
  });
});
