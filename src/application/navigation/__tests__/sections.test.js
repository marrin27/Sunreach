import {
  resolveNavigationId,
  getNavigationPath,
  resolveNavigationSectionIdFromPath,
  resolveNavigationSectionLabelFromPath,
  NAV_ITEMS,
} from "../sections";

describe("resolveNavigationId", () => {
  it("resolves known navigation ids", () => {
    expect(resolveNavigationId("home")).toBe("home");
    expect(resolveNavigationId("explore")).toBe("explore");
    expect(resolveNavigationId("forums")).toBe("forums");
    expect(resolveNavigationId("following")).toBe("following");
    expect(resolveNavigationId("history")).toBe("history");
    expect(resolveNavigationId("notifications")).toBe("notifications");
    expect(resolveNavigationId("lists")).toBe("lists");
    expect(resolveNavigationId("settings")).toBe("settings");
    expect(resolveNavigationId("profile")).toBe("profile");
  });

  it("is case-insensitive", () => {
    expect(resolveNavigationId("HOME")).toBe("home");
    expect(resolveNavigationId("Home")).toBe("home");
  });

  it("returns null for unknown ids", () => {
    expect(resolveNavigationId("unknown")).toBeNull();
  });

  it("returns null for empty input", () => {
    expect(resolveNavigationId("")).toBeNull();
    expect(resolveNavigationId(null)).toBeNull();
    expect(resolveNavigationId(undefined)).toBeNull();
  });

  it("trims whitespace", () => {
    expect(resolveNavigationId("  home  ")).toBe("home");
  });
});

describe("getNavigationPath", () => {
  it("returns path for known ids", () => {
    expect(getNavigationPath("home")).toBe("/home");
    expect(getNavigationPath("explore")).toBe("/explore");
  });

  it("returns home for unknown ids", () => {
    expect(getNavigationPath("unknown")).toBe("/home");
  });

  it("returns home for empty input", () => {
    expect(getNavigationPath("")).toBe("/home");
  });
});

describe("resolveNavigationSectionLabelFromPath", () => {
  it("resolves label for known paths", () => {
    const label = resolveNavigationSectionLabelFromPath("/home");
    expect(label).toBeTruthy();
  });

  it("returns empty string for unknown paths", () => {
    expect(resolveNavigationSectionLabelFromPath("/unknown")).toBe("");
  });

  it("strips query string from path", () => {
    const label = resolveNavigationSectionLabelFromPath("/home?tab=latest");
    expect(label).toBeTruthy();
  });
});

describe("forum route section matching", () => {
  it.each(["/forums", "/forums/search", "/f/Gridsandbar", "/f/Gridsandbar/tabs/news"])(
    "keeps forum page %s in the Forums section",
    (path) => {
      expect(resolveNavigationSectionIdFromPath(path)).toBe("forums");
    }
  );

  it("does not classify forum-scoped post routes as forum pages", () => {
    expect(resolveNavigationSectionIdFromPath("/f/Gridsandbar/news/post-1")).toBe("");
    expect(
      resolveNavigationSectionIdFromPath("/f/Gridsandbar/news/post-1/image/post-1-media-main")
    ).toBe("");
  });
});

describe("NAV_ITEMS", () => {
  it("is a non-empty array", () => {
    expect(NAV_ITEMS.length).toBeGreaterThan(0);
  });

  it("has items with required fields", () => {
    NAV_ITEMS.forEach((item) => {
      expect(item.destinationId).toBeTruthy();
      expect(item.icon).toBeTruthy();
      expect(item.label).toBeTruthy();
    });
  });
});
