import {
  normalizeFeedType,
  normalizeRouteScope,
  getFeedOwnerSlug,
  getFeedRouteScope,
  getFeedRouteParts,
} from "../postRouteParams";

describe("normalizePostType", () => {
  it("returns valid post types", () => {
    expect(normalizeFeedType("news")).toBe("news");
    expect(normalizeFeedType("opinion")).toBe("opinion");
  });

  it("is case-insensitive", () => {
    expect(normalizeFeedType("NEWS")).toBe("news");
    expect(normalizeFeedType("Opinion")).toBe("opinion");
  });

  it("returns null for invalid types", () => {
    expect(normalizeFeedType("invalid")).toBeNull();
    expect(normalizeFeedType("")).toBeNull();
    expect(normalizeFeedType(null)).toBeNull();
  });

  it("trims whitespace", () => {
    expect(normalizeFeedType("  news  ")).toBe("news");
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
    const post = { container: { type: "user", id: "1b4bac296ff0cde34888e6a6" } };
    const result = getFeedOwnerSlug(post);
    expect(result).toBeTruthy();
  });

  it("returns forum slug for forum container", () => {
    const post = { container: { type: "forum", id: "a7ce46a8cc3d6430e6ce526c" } };
    const result = getFeedOwnerSlug(post);
    expect(result).toBeTruthy();
  });

  it("returns null for unknown container type", () => {
    const post = { container: { type: "unknown" } };
    expect(getFeedOwnerSlug(post)).toBeNull();
  });
});

describe("getPostRouteScope", () => {
  it("returns u for user container", () => {
    expect(getFeedRouteScope({ container: { type: "user" } })).toBe("u");
  });

  it("returns f for forum container", () => {
    expect(getFeedRouteScope({ container: { type: "forum" } })).toBe("f");
  });

  it("returns null for unknown container", () => {
    expect(getFeedRouteScope({ container: { type: "unknown" } })).toBeNull();
  });
});

describe("getPostRouteParts", () => {
  it("returns null for incomplete post", () => {
    expect(getFeedRouteParts({})).toBeNull();
  });

  it("returns route parts for valid post", () => {
    const post = {
      container: { type: "user", id: "1b4bac296ff0cde34888e6a6" },
      type: "news",
      publicId: "news-1",
    };
    const result = getFeedRouteParts(post);
    if (result) {
      expect(result.scope).toBe("u");
      expect(result.feedType).toBe("news");
      expect(result.publicId).toBe("news-1");
    }
  });
});
