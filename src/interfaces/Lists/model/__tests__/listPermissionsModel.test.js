import { buildListMetaLabel } from "../listPermissionsModel";

describe("buildListMetaLabel", () => {
  const baseList = {
    visibility: "public",
    news: [{ id: "n1" }, { id: "n2" }],
    createdBy: { displayName: "Ana Ruiz", handle: "ana_ruiz", isCurrentUser: false },
  };

  it("shows only the creator handle in the metadata", () => {
    expect(buildListMetaLabel(baseList)).toBe("@ana_ruiz · Public · 2 posts");
  });

  it("normalizes prefixed creator handles", () => {
    const list = { ...baseList, createdBy: { ...baseList.createdBy, handle: "@@ana_ruiz" } };

    expect(buildListMetaLabel(list)).toBe("@ana_ruiz · Public · 2 posts");
  });

  it("falls back to the creator name when no handle exists", () => {
    const list = { ...baseList, createdBy: { displayName: "Ana Ruiz", isCurrentUser: false } };

    expect(buildListMetaLabel(list)).toBe("Ana Ruiz · Public · 2 posts");
  });

  it("uses the private label for non-public lists", () => {
    expect(buildListMetaLabel({ ...baseList, visibility: "private" })).toBe(
      "@ana_ruiz · Private · 2 posts"
    );
  });
});