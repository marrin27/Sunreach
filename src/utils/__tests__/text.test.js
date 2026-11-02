import { getInitials, formatDisplayHandle } from "../text";

describe("getInitials", () => {
  it("returns up to two uppercase initials from a display name", () => {
    expect(getInitials("Alerta Ciudadana Bilbao")).toBe("AC");
  });

  it("returns a single initial for a single-word name", () => {
    expect(getInitials("Bilbao")).toBe("B");
  });

  it("returns an empty string for an empty name", () => {
    expect(getInitials("")).toBe("");
  });

  it("returns an empty string for undefined input", () => {
    expect(getInitials()).toBe("");
  });

  it("ignores extra whitespace between words", () => {
    expect(getInitials("  Maria   Rincon  ")).toBe("MR");
  });

  it("handles names with more than two words", () => {
    expect(getInitials("Juan Perez Garcia Lopez")).toBe("JP");
  });

  it("handles lowercase input", () => {
    expect(getInitials("alerta bilbao")).toBe("AB");
  });
});

describe("formatDisplayHandle", () => {
  it("adds @ prefix to a bare handle", () => {
    expect(formatDisplayHandle("BilbaoVigilante")).toBe("@BilbaoVigilante");
  });

  it("keeps @ prefix if already present", () => {
    expect(formatDisplayHandle("@BilbaoVigilante")).toBe("@BilbaoVigilante");
  });

  it("normalizes repeated leading @ prefixes to one", () => {
    expect(formatDisplayHandle("@@BilbaoVigilante")).toBe("@BilbaoVigilante");
  });

  it("returns an empty string for an empty handle", () => {
    expect(formatDisplayHandle("")).toBe("");
  });

  it("returns an empty string for undefined input", () => {
    expect(formatDisplayHandle()).toBe("");
  });

  it("trims whitespace before adding prefix", () => {
    expect(formatDisplayHandle("  BilbaoVigilante  ")).toBe("@BilbaoVigilante");
  });

  it("handles null input", () => {
    expect(formatDisplayHandle(null)).toBe("");
  });
});
