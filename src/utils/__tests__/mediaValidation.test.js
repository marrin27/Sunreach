import { getMediaValidationMessage } from "../mediaValidation";

jest.mock("@/i18n/translateStatic", () => ({
  translateStatic: (key, vars, fallback) => {
    if (key === "media.validation.defaultFileName") return "The file";
    if (vars && vars.name) {
      return `${vars.name} ${key}`;
    }
    return fallback || key;
  },
}));

describe("getMediaValidationMessage", () => {
  it("returns format error message", () => {
    const file = { name: "photo.gif", type: "image/gif" };
    const result = getMediaValidationMessage(file, "format");
    expect(result).toContain("photo.gif");
    expect(result).toContain("format");
  });

  it("returns size-min error message", () => {
    const file = { name: "small.jpg", type: "image/jpeg" };
    const result = getMediaValidationMessage(file, "size-min");
    expect(result).toContain("small.jpg");
    expect(result).toContain("sizeMin");
  });

  it("returns size-max error message", () => {
    const file = { name: "large.jpg", type: "image/jpeg" };
    const result = getMediaValidationMessage(file, "size-max");
    expect(result).toContain("large.jpg");
    expect(result).toContain("sizeMax");
  });

  it("returns ratio error message", () => {
    const file = { name: "wide.jpg", type: "image/jpeg" };
    const result = getMediaValidationMessage(file, "ratio");
    expect(result).toContain("wide.jpg");
    expect(result).toContain("ratio");
  });

  it("returns resolution-min error message", () => {
    const file = { name: "tiny.jpg", type: "image/jpeg" };
    const result = getMediaValidationMessage(file, "resolution-min");
    expect(result).toContain("tiny.jpg");
    expect(result).toContain("resolutionMin");
  });

  it("returns duration-max error message for videos", () => {
    const file = { name: "long.mp4", type: "video/mp4" };
    const result = getMediaValidationMessage(file, "duration-max");
    expect(result).toContain("long.mp4");
    expect(result).toContain("durationMax");
  });

  it("returns default message for unknown reason", () => {
    const file = { name: "file.jpg", type: "image/jpeg" };
    const result = getMediaValidationMessage(file, "unknown");
    expect(result).toContain("file.jpg");
    expect(result).toContain("default");
  });

  it("uses default file name when file has no name", () => {
    const file = { type: "image/jpeg" };
    const result = getMediaValidationMessage(file, "format");
    expect(result).toContain("The file");
  });

  it("handles null file gracefully", () => {
    const result = getMediaValidationMessage(null, "format");
    expect(result).toBeTruthy();
  });
});
