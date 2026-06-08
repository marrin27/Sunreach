import { normalizeForumDetailTab, normalizeForumsTab } from "../forumsTabs";

describe("forumsTabs navigation normalizers", () => {
  it("normalizes overview forum tabs", () => {
    expect(normalizeForumsTab("inicio")).toBe("home");
    expect(normalizeForumsTab("mis-foros")).toBe("my-forums");
    expect(normalizeForumsTab("suggested")).toBe("suggested");
    expect(normalizeForumsTab("unknown")).toBe("home");
  });

  it("normalizes forum detail tabs from route aliases", () => {
    expect(normalizeForumDetailTab("opiniones")).toBe("opinions");
    expect(normalizeForumDetailTab("noticias")).toBe("news");
    expect(normalizeForumDetailTab("comunicaciones")).toBe("communications");
    expect(normalizeForumDetailTab("miembros")).toBe("members");
    expect(normalizeForumDetailTab("unknown")).toBe("opinions");
  });
});

