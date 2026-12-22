import { normalizeForumScope, normalizeHandleScope } from "../scopes";

describe("normalizeForumScope", () => {
  it("returns routeId for registered forum", () => {
    const result = normalizeForumScope("alertas-urbanas-en-tiempo-real");
    expect(result).toBeTruthy();
  });

  it("slugifies unknown forum names", () => {
    const result = normalizeForumScope("My Custom Forum");
    expect(result).toBe("my-custom-forum");
  });

  it("handles empty input", () => {
    expect(normalizeForumScope("")).toBeNull();
    expect(normalizeForumScope(null)).toBeNull();
  });

  it("lowercases result", () => {
    const result = normalizeForumScope("UPPERCASE FORUM");
    expect(result).toBe(result?.toLowerCase());
  });
});

describe("normalizeHandleScope", () => {
  it("normalizes handle", () => {
    const result = normalizeHandleScope("BilbaoVigilante");
    expect(result).toBe("@bilbaovigilante");
  });

  it("returns null for empty input", () => {
    expect(normalizeHandleScope("")).toBeNull();
    expect(normalizeHandleScope(null)).toBeNull();
  });
});
