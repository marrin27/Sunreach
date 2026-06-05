import {
  canCreateOrJoinMoreForums,
  getForosByMemberHandle,
} from "../forums.selectors";

describe("forums repository selectors", () => {
  it("resolves forum memberships with normalized profile handles", () => {
    const directMatches = getForosByMemberHandle("@tu_redaccion");
    const normalizedMatches = getForosByMemberHandle("  @TU_REDACCION  ");

    expect(normalizedMatches.map((forum) => forum.id)).toEqual(
      directMatches.map((forum) => forum.id)
    );
    expect(normalizedMatches.length).toBeGreaterThan(0);
  });

  it("uses normalized handles when checking the membership limit", () => {
    expect(canCreateOrJoinMoreForums("  @TU_REDACCION  ")).toBe(
      canCreateOrJoinMoreForums("@tu_redaccion")
    );
  });
});
