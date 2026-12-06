import {
  normalizePostType,
  normalizeRouteScope,
  getPostOwnerSlug,
  getPostRouteScope,
  getPostRouteParts,
} from "../postRouteParams";

describe("normalizePostType", () => {
  it("returns valid post types", () => {
    expect(normalizePostType("news")).toBe("news");
    expect(normalizePostType("opinion")).toBe("opinion");
  });

  it("is case-insensitive", () => {
    expect(normalizePostType("NEWS")).toBe("news");
    expect(normalizePostType("Opinion")).toBe("opinion");
  });

  it("returns null for invalid types", () => {
    expect(normalizePostType("invalid")).toBeNull();
    expect(normalizePostType("")).toBeNull();
    expect(normalizePostType(null)).toBeNull();
  });

  it("trims whitespace", () => {
    expect(normalizePostType("  news  ")).toBe("news");
  });
});

describe("normalizeRouteScope", () => {
  it("returns valid scopes", () => {
    expect(normalizeRouteScope("u")).toBe("u");
    expect(normalizeRouteScope("f")).toBe("f");
  });

  it("is case-insensitive", () => {
    expect(normalizeRouteScope("U")).toBe("u");
    expect(normalizeRouteScope("F")).toBe("f");
  });

  it("returns null for invalid scopes", () => {
    expect(normalizeRouteScope("invalid")).toBeNull();
    expect(normalizeRouteScope("")).toBeNull();
  });
});

describe("getPostOwnerSlug", () => {
  it("returns user handle for user container", () => {
    const post = {
      container: { type: "user", id: "1b4bac296ff0cde34888e6a6" },
      createdBy: { handle: "@newsroom" },
    };
    const result = getPostOwnerSlug(post);
    expect(result).toBe("newsroom");
  });

  it("returns forum slug for forum container", () => {
    const post = {
      container: { type: "forum", id: "a7ce46a8cc3d6430e6ce526c" },
      forum: { routeId: "forum-tech" },
    };
    const result = getPostOwnerSlug(post);
    expect(result).toBe("forum-tech");
  });

  it("returns null for unknown container type", () => {
    const post = { container: { type: "unknown" } };
    expect(getPostOwnerSlug(post)).toBeNull();
  });
});

describe("getPostRouteScope", () => {
  it("returns u for user container", () => {
    expect(getPostRouteScope({ container: { type: "user" } })).toBe("u");
  });

  it("returns f for forum container", () => {
    expect(getPostRouteScope({ container: { type: "forum" } })).toBe("f");
  });

  it("returns null for unknown container", () => {
    expect(getPostRouteScope({ container: { type: "unknown" } })).toBeNull();
  });
});

describe("getPostRouteParts", () => {
  it("returns null for incomplete post", () => {
    expect(getPostRouteParts({})).toBeNull();
  });

  it("returns route parts for valid post", () => {
    const post = {
      container: { type: "user", id: "1b4bac296ff0cde34888e6a6" },
      createdBy: { handle: "@newsroom" },
      type: "news",
      publicId: "news-1",
    };
    const result = getPostRouteParts(post);
    expect(result).toEqual(
      expect.objectContaining({ scope: "u", postType: "news", publicId: "news-1" })
    );
  });
});
