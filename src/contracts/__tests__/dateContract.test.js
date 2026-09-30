import { resolvePublishedAt, withPublishedAt, toPublishedTimestamp } from "../dateResolution";

describe("resolvePublishedAt", () => {
  it("returns publishedAt when present", () => {
    expect(resolvePublishedAt({ publishedAt: "2026-05-20" })).toBe("2026-05-20");
  });

  it("returns null when publishedAt is absent", () => {
    expect(resolvePublishedAt({ createdAt: "2026-05-20" })).toBeNull();
  });

  it("returns null when updatedAt is absent", () => {
    expect(resolvePublishedAt({ updatedAt: "2026-05-20" })).toBeNull();
  });

  it("returns null for null input", () => {
    expect(resolvePublishedAt(null)).toBeNull();
  });

  it("returns null for empty object", () => {
    expect(resolvePublishedAt({})).toBeNull();
  });

  it("returns null for non-object input", () => {
    expect(resolvePublishedAt("string")).toBeNull();
    expect(resolvePublishedAt(123)).toBeNull();
  });
});

describe("withPublishedAt", () => {
  it("adds publishedAt to entry with publishedAt", () => {
    const entry = { text: "Hello", publishedAt: "2026-05-20" };
    expect(withPublishedAt(entry)).toEqual({ text: "Hello", publishedAt: "2026-05-20" });
  });

  it("adds null publishedAt when absent", () => {
    const entry = { text: "Hello" };
    expect(withPublishedAt(entry)).toEqual({ text: "Hello", publishedAt: null });
  });

  it("returns entry as-is for non-object input", () => {
    expect(withPublishedAt(null)).toBeNull();
    expect(withPublishedAt("string")).toBe("string");
  });
});

describe("toPublishedTimestamp", () => {
  it("converts entry with publishedAt to timestamp", () => {
    const timestamp = toPublishedTimestamp({ publishedAt: "2026-05-20T00:00:00.000Z" });
    expect(timestamp).toBeGreaterThan(0);
  });

  it("converts date string to timestamp", () => {
    const timestamp = toPublishedTimestamp("2026-05-20T00:00:00.000Z");
    expect(timestamp).toBeGreaterThan(0);
  });

  it("returns 0 for null input", () => {
    expect(toPublishedTimestamp(null)).toBe(0);
  });

  it("returns 0 for invalid date", () => {
    expect(toPublishedTimestamp("not a date")).toBe(0);
  });

  it("returns 0 for empty object", () => {
    expect(toPublishedTimestamp({})).toBe(0);
  });
});