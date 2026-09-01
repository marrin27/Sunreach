import {
  sanitizeRouteSegment,
  normalizeRoutePath,
  normalizeOriginViewKey,
  normalizeUserHandle,
  resolveOriginViewKey,
  buildPathFromOrigin,
} from "../originViewPaths";

describe("sanitizeRouteSegment", () => {
  it("trims wrapping slashes", () => {
    expect(sanitizeRouteSegment("/path/")).toBe("path");
    expect(sanitizeRouteSegment("path")).toBe("path");
    expect(sanitizeRouteSegment("/path/to/thing/")).toBe("path/to/thing");
  });

  it("returns empty string for null/undefined", () => {
    expect(sanitizeRouteSegment(null)).toBe("");
    expect(sanitizeRouteSegment(undefined)).toBe("");
  });

  it("trims whitespace", () => {
    expect(sanitizeRouteSegment("  path  ")).toBe("path");
  });
});

describe("normalizeRoutePath", () => {
  it("returns path as-is when starts with /", () => {
    expect(normalizeRoutePath("/home")).toBe("/home");
  });

  it("prepends / when missing", () => {
    expect(normalizeRoutePath("home")).toBe("/home");
  });

  it("returns fallback for non-string", () => {
    expect(normalizeRoutePath(null)).toBe("/home");
    expect(normalizeRoutePath(123)).toBe("/home");
  });

  it("returns fallback for empty string", () => {
    expect(normalizeRoutePath("")).toBe("/home");
    expect(normalizeRoutePath("   ")).toBe("/home");
  });

  it("uses custom fallback", () => {
    expect(normalizeRoutePath(null, "/explore")).toBe("/explore");
  });
});

describe("normalizeOriginViewKey", () => {
  it("returns view key as-is for valid strings", () => {
    expect(normalizeOriginViewKey("home")).toBe("home");
    expect(normalizeOriginViewKey("explore")).toBe("explore");
  });

  it("returns empty string for non-string", () => {
    expect(normalizeOriginViewKey(null)).toBe("");
    expect(normalizeOriginViewKey(123)).toBe("");
  });

  it("trims whitespace", () => {
    expect(normalizeOriginViewKey("  home  ")).toBe("home");
  });
});

describe("normalizeUserHandle", () => {
  it("adds @ prefix when missing", () => {
    expect(normalizeUserHandle("bilbaovigilante")).toBe("@bilbaovigilante");
  });

  it("keeps @ prefix when present", () => {
    expect(normalizeUserHandle("@bilbaovigilante")).toBe("@bilbaovigilante");
  });

  it("returns empty string for empty input", () => {
    expect(normalizeUserHandle("")).toBe("");
    expect(normalizeUserHandle(null)).toBe("");
  });

  it("trims slashes and whitespace", () => {
    expect(normalizeUserHandle("/bilbaovigilante/")).toBe("@bilbaovigilante");
  });
});

describe("resolveOriginViewKey", () => {
  it("returns home for home section", () => {
    expect(resolveOriginViewKey("home")).toBe("home");
  });

  it("returns forums for forums section", () => {
    expect(resolveOriginViewKey("forums")).toBe("forums");
  });

  it("returns explore for explore section without trend", () => {
    expect(resolveOriginViewKey("explore")).toBe("explore");
  });

  it("returns trend key for explore with trend id", () => {
    expect(resolveOriginViewKey("explore", "", "trend-1")).toBe("trend-trend-1");
  });

  it("returns profile key with handle", () => {
    expect(resolveOriginViewKey("profile", "@user")).toBe("profile:@user");
  });

  it("returns default profile for empty handle", () => {
    expect(resolveOriginViewKey("profile")).toBe("profile:@tu_redaccion");
  });

  it("returns home for unknown section", () => {
    expect(resolveOriginViewKey("unknown")).toBe("home");
  });
});

describe("buildPathFromOrigin", () => {
  it("returns null for empty key", () => {
    expect(buildPathFromOrigin("")).toBeNull();
    expect(buildPathFromOrigin(null)).toBeNull();
  });

  it("returns home path for home key", () => {
    expect(buildPathFromOrigin("home")).toBe("/home");
  });

  it("returns null for unknown key", () => {
    expect(buildPathFromOrigin("unknown-key")).toBeNull();
  });

  it("builds trend path from trend key", () => {
    const result = buildPathFromOrigin("trend-trend-1");
    expect(result).toContain("trend");
  });

  it("builds profile path from profile key", () => {
    const result = buildPathFromOrigin("profile:@user");
    expect(result).toContain("user");
  });
});
