import { resolveNewsedAt, withNewsedAt, toNewsTimestamp } from "../dateResolution";

describe("resolveNewsedAt", () => {
  it("returns newsedAt when present", () => {
    expect(resolveNewsedAt({ newsedAt: "2026-05-20" })).toBe("2026-05-20");
  });

  it("falls back to publishedAt when newsedAt is absent", () => {
    expect(resolveNewsedAt({ publishedAt: "2026-05-20" })).toBe("2026-05-20");
  });

  it("falls back to createdAt when newsedAt and publishedAt are absent", () => {
    expect(resolveNewsedAt({ createdAt: "2026-05-20" })).toBe("2026-05-20");
  });

  it("returns null for null input", () => {
    expect(resolveNewsedAt(null)).toBeNull();
  });

  it("returns null for empty object", () => {
    expect(resolveNewsedAt({})).toBeNull();
  });

  it("returns null for non-object input", () => {
    expect(resolveNewsedAt("string")).toBeNull();
    expect(resolveNewsedAt(123)).toBeNull();
  });
});

describe("withNewsedAt", () => {
  it("adds newsedAt to entry with newsedAt", () => {
    const entry = { text: "Hello", newsedAt: "2026-05-20" };
    expect(withNewsedAt(entry)).toEqual({ text: "Hello", newsedAt: "2026-05-20" });
  });

  it("resolves newsedAt from publishedAt fallback", () => {
    const entry = { text: "Hello", publishedAt: "2026-05-20" };
    expect(withNewsedAt(entry)).toEqual({ text: "Hello", newsedAt: "2026-05-20", publishedAt: "2026-05-20" });
  });

  it("returns entry as-is for non-object input", () => {
    expect(withNewsedAt(null)).toBeNull();
    expect(withNewsedAt("string")).toBe("string");
  });
});

describe("toNewsTimestamp", () => {
  it("converts entry with newsedAt to timestamp", () => {
    const timestamp = toNewsTimestamp({ newsedAt: "2026-05-20T00:00:00.000Z" });
    expect(timestamp).toBeGreaterThan(0);
  });

  it("converts date string to timestamp", () => {
    const timestamp = toNewsTimestamp("2026-05-20T00:00:00.000Z");
    expect(timestamp).toBeGreaterThan(0);
  });

  it("returns 0 for null input", () => {
    expect(toNewsTimestamp(null)).toBe(0);
  });

  it("returns 0 for invalid date", () => {
    expect(toNewsTimestamp("not a date")).toBe(0);
  });

  it("returns 0 for empty object", () => {
    expect(toNewsTimestamp({})).toBe(0);
  });
});
