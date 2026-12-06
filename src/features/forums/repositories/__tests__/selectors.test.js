import {
  canCreateOrJoinMoreForums,
  getAllForums,
  getForumMemberLimit,
  getForumsByMemberHandle,
} from "../forums.selectors";

describe("forums repository selectors", () => {
  it("returns only cached forums marked as memberships", () => {
    expect(getForumsByMemberHandle()).toEqual(
      getAllForums().filter((forum) => forum.isMember)
    );
  });

  it("checks the membership limit from the authenticated user's cached forums", () => {
    expect(canCreateOrJoinMoreForums()).toBe(
      getForumsByMemberHandle().length < getForumMemberLimit()
    );
  });
});
