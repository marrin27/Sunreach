import { normalizeForumDetailTab, normalizeForumsTab } from "../forumsTabs";

describe("forumsTabs navigation normalizers", () => {
  it("normalizes overview forum tabs", () => {
    expect(normalizeForumsTab("home")).toBe("home");
    expect(normalizeForumsTab("mis-forums")).toBe("my-forums");
    expect(normalizeForumsTab("suggested")).toBe("suggested");
    expect(normalizeForumsTab("unknown")).toBe("home");
  });

  it("normalizes forum detail tabs from route aliases", () => {
    expect(normalizeForumDetailTab("opinions")).toBe("opinions");
    expect(normalizeForumDetailTab("news")).toBe("news");
    expect(normalizeForumDetailTab("communications")).toBe("communications");
    expect(normalizeForumDetailTab("members")).toBe("members");
    expect(normalizeForumDetailTab("unknown")).toBe("opinions");
  });
});

