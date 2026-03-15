import { resolveViewStateScopeInitials } from "../viewStateScope.helpers";

describe("resolveViewStateScopeInitials", () => {
  it("prioritizes scoped values over fallback initials when they exist", () => {
    const result = resolveViewStateScopeInitials(
      {
        initialActiveTab: "mis-foros",
        initialActiveForumId: "foro-alertas",
      },
      {
        initialActiveTab: "inicio",
        initialActiveForumId: null,
        initialSelectedPostId: null,
      }
    );

    expect(result).toEqual({
      initialActiveTab: "mis-foros",
      initialActiveForumId: "foro-alertas",
      initialSelectedPostId: null,
    });
  });

  it("keeps fallback initials when scope has undefined values", () => {
    const result = resolveViewStateScopeInitials(
      {
        initialActiveTab: undefined,
      },
      {
        initialActiveTab: "inicio",
      }
    );

    expect(result.initialActiveTab).toBe("inicio");
  });
});
