import { normalizeUserHandle } from "../normalizers";

describe("normalizeUserHandle", () => {
  it("adds @ prefix and lowercases", () => {
    expect(normalizeUserHandle("BilbaoVigilante")).toBe("@bilbaovigilante");
  });

  it("keeps @ prefix and lowercases", () => {
    expect(normalizeUserHandle("@BilbaoVigilante")).toBe("@bilbaovigilante");
  });

  it("uses fallbackId when handle is empty", () => {
    expect(normalizeUserHandle("", "fallback")).toBe("@fallback");
  });

  it("returns null for empty handle and no fallback", () => {
    expect(normalizeUserHandle("")).toBeNull();
    expect(normalizeUserHandle(null)).toBeNull();
  });

  it("trims whitespace", () => {
    expect(normalizeUserHandle("  BilbaoVigilante  ")).toBe("@bilbaovigilante");
  });

  it("applies length constraints", () => {
    const longHandle = "a".repeat(150);
    const result = normalizeUserHandle(longHandle);
    expect(result.length).toBeLessThanOrEqual(101);
  });
});
