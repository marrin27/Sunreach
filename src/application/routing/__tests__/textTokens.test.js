import { buildRouteTextToken, parseRouteTextToken, buildRouteQueryString } from "../textTokens";

describe("buildRouteTextToken", () => {
  it("encodes spaces as hyphens by default", () => {
    expect(buildRouteTextToken("hello world")).toBe("hello-world");
  });

  it("lowercases when option set", () => {
    expect(buildRouteTextToken("Hello World", { lowercase: true })).toBe("hello-world");
  });

  it("preserves case by default", () => {
    expect(buildRouteTextToken("Hello World")).toBe("Hello-World");
  });

  it("normalizes diacritics when option set", () => {
    expect(buildRouteTextToken("café", { normalizeDiacritics: true })).toBe("cafe");
  });

  it("strips invalid chars when option set", () => {
    expect(buildRouteTextToken("hello!world", { stripInvalidChars: true })).toBe("hello-world");
  });

  it("replaces slashes with spaces by default", () => {
    expect(buildRouteTextToken("path/to/thing")).toBe("path-to-thing");
  });

  it("preserves slashes when option set", () => {
    expect(buildRouteTextToken("path/to", { preserveSlash: true })).toBe("path%2Fto");
  });

  it("returns empty string for empty input", () => {
    expect(buildRouteTextToken("")).toBe("");
    expect(buildRouteTextToken(null)).toBe("");
    expect(buildRouteTextToken(undefined)).toBe("");
  });

  it("collapses multiple spaces", () => {
    expect(buildRouteTextToken("hello    world")).toBe("hello-world");
  });

  it("trims whitespace", () => {
    expect(buildRouteTextToken("  hello world  ")).toBe("hello-world");
  });
});

describe("parseRouteTextToken", () => {
  it("decodes the default hyphen token as spaces", () => {
    expect(parseRouteTextToken("hello-world")).toBe("hello world");
  });

  it("decodes + when configured as the space token", () => {
    expect(parseRouteTextToken("hello+world", { spaceToken: "+" })).toBe("hello world");
  });

  it("decodes %20 as spaces", () => {
    expect(parseRouteTextToken("hello%20world")).toBe("hello world");
  });

  it("trims whitespace", () => {
    expect(parseRouteTextToken("  hello world  ")).toBe("hello world");
  });

  it("returns empty string for empty input", () => {
    expect(parseRouteTextToken("")).toBe("");
    expect(parseRouteTextToken(null)).toBe("");
  });
});

describe("buildRouteQueryString", () => {
  it("builds query string from params", () => {
    expect(buildRouteQueryString({ q: "hello world" })).toBe("q=hello-world");
  });

  it("encodes multiple params", () => {
    const result = buildRouteQueryString({ q: "search", page: "2" });
    expect(result).toContain("q=search");
    expect(result).toContain("page=2");
  });

  it("skips null and empty values", () => {
    expect(buildRouteQueryString({ q: "", page: null })).toBe("");
  });

  it("returns empty string for empty params", () => {
    expect(buildRouteQueryString({})).toBe("");
  });

  it("uses raw encodeURIComponent for non-text keys", () => {
    const result = buildRouteQueryString(
      { q: "hello world", tab: "for you" },
      { textParamKeys: ["q"] }
    );
    expect(result).toContain("q=hello-world");
    expect(result).toContain("tab=for%20you");
  });

  it("encodes keys with encodeURIComponent", () => {
    const result = buildRouteQueryString({ "search query": "value" });
    expect(result).toContain("search%20query=value");
  });
});
