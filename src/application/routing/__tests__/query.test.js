import {
  resolveSafeReturnPath,
  buildPathWithQuery,
  appendReturnToQuery,
  readNavigationContext,
} from "../query";

describe("resolveSafeReturnPath", () => {
  it("returns valid internal paths", () => {
    expect(resolveSafeReturnPath("/home")).toBe("/home");
    expect(resolveSafeReturnPath("/explore/search?q=test")).toBe("/explore/search?q=test");
  });

  it("returns fallback for absolute URLs", () => {
    expect(resolveSafeReturnPath("https://evil.com")).toBe("/home");
    expect(resolveSafeReturnPath("http://evil.com")).toBe("/home");
  });

  it("returns fallback for protocol-relative URLs", () => {
    expect(resolveSafeReturnPath("//evil.com")).toBe("/home");
  });

  it("returns fallback for non-string values", () => {
    expect(resolveSafeReturnPath(null)).toBe("/home");
    expect(resolveSafeReturnPath(undefined)).toBe("/home");
    expect(resolveSafeReturnPath(123)).toBe("/home");
  });

  it("returns custom fallback", () => {
    expect(resolveSafeReturnPath("https://evil.com", "/explore")).toBe("/explore");
  });

  it("trims whitespace", () => {
    expect(resolveSafeReturnPath("  /home  ")).toBe("/home");
  });
});

describe("buildPathWithQuery", () => {
  it("adds query params to path", () => {
    expect(buildPathWithQuery("/home", { tab: "latest" })).toBe("/home?tab=latest");
  });

  it("preserves existing query params", () => {
    expect(buildPathWithQuery("/home?tab=latest", { page: "2" })).toBe("/home?tab=latest&page=2");
  });

  it("updates existing query params", () => {
    expect(buildPathWithQuery("/home?tab=latest", { tab: "popular" })).toBe("/home?tab=popular");
  });

  it("removes params with null value", () => {
    expect(buildPathWithQuery("/home?tab=latest", { tab: null })).toBe("/home");
  });

  it("removes params with empty string value", () => {
    expect(buildPathWithQuery("/home?tab=latest", { tab: "" })).toBe("/home");
  });

  it("handles empty query object", () => {
    expect(buildPathWithQuery("/home", {})).toBe("/home");
  });

  it("handles empty base path", () => {
    expect(buildPathWithQuery("", { tab: "latest" })).toBe("/?tab=latest");
  });

  it("converts values to strings", () => {
    expect(buildPathWithQuery("/home", { page: 2 })).toBe("/home?page=2");
  });
});

describe("appendReturnToQuery", () => {
  it("appends valid return path", () => {
    expect(appendReturnToQuery("/login", "/home")).toBe("/login?returnTo=%2Fhome");
  });

  it("does not append invalid return path", () => {
    expect(appendReturnToQuery("/login", "https://evil.com")).toBe("/login");
  });

  it("does not append protocol-relative URLs", () => {
    expect(appendReturnToQuery("/login", "//evil.com")).toBe("/login");
  });
});

describe("readNavigationContext", () => {
  it("reads returnTo from query string", () => {
    const result = readNavigationContext({ search: "?returnTo=%2Fhome" });
    expect(result.returnTo).toBe("/home");
  });

  it("reads nonMediaReturnTo from query string", () => {
    const result = readNavigationContext({ search: "?nonMediaReturnTo=%2Fexplore" });
    expect(result.nonMediaReturnTo).toBe("/explore");
  });

  it("falls back to state when query is absent", () => {
    const result = readNavigationContext({
      search: "",
      state: { returnTo: "/home" },
    });
    expect(result.returnTo).toBe("/home");
  });

  it("prefers query over state", () => {
    const result = readNavigationContext({
      search: "?returnTo=%2Fexplore",
      state: { returnTo: "/home" },
    });
    expect(result.returnTo).toBe("/explore");
  });

  it("returns null for missing values", () => {
    const result = readNavigationContext({ search: "" });
    expect(result.returnTo).toBeNull();
    expect(result.nonMediaReturnTo).toBeNull();
  });

  it("ignores invalid return paths", () => {
    const result = readNavigationContext({ search: "?returnTo=https://evil.com" });
    expect(result.returnTo).toBeNull();
  });
});
