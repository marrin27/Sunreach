import { buildListMetaLabel, getListPermissions } from "../listPermissionsModel";

describe("getListPermissions", () => {
  it("allows removing another user's saved list", () => {
    expect(
      getListPermissions({
        id: "saved-list",
        createdBy: { isCurrentUser: false },
      })
    ).toEqual({
      isWatchLater: false,
      canEdit: false,
      canDelete: false,
      canRemoveSaved: true,
      canAddNews: false,
    });
  });

  it("allows deleting owned lists but protects Watch Later", () => {
    expect(
      getListPermissions({
        id: "owned-list",
        createdBy: { isCurrentUser: true },
      })
    ).toMatchObject({ canDelete: true, canRemoveSaved: false });
    expect(
      getListPermissions({
        id: "ver-mas-tarde",
        createdBy: { isCurrentUser: true },
      })
    ).toMatchObject({ canDelete: false, canRemoveSaved: false });
  });
});

describe("buildListMetaLabel", () => {
  const baseList = {
    visibility: "public",
    news: [{ id: "n1" }, { id: "n2" }],
    createdBy: { displayName: "Ana Ruiz", handle: "ana_ruiz", isCurrentUser: false },
  };

  it("shows only the creator handle in the metadata", () => {
    expect(buildListMetaLabel(baseList)).toBe("@ana_ruiz · Public · 2 posts");
  });

  it("says the list is the user's own instead of showing their handle", () => {
    const list = { ...baseList, createdBy: { ...baseList.createdBy, isCurrentUser: true } };

    expect(buildListMetaLabel(list)).toBe("Yours · Public · 2 posts");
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