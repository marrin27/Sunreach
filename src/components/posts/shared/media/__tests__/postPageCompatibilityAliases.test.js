import {
  applyPostEntityMediaContract,
  normalizeMediaCollection,
  normalizeMediaItem,
  normalizePostMediaCollection,
  normalizePostMediaItem,
} from "../normalizeMediaItem";
import {
  getPostAuthorInitials,
  renderPostAvatar,
} from "../../avatar/renderPostAvatar";

describe("post presentation helper compatibility aliases", () => {
  it("exposes the shared media contract under post-prefixed names", () => {
    expect(normalizePostMediaCollection).toBe(normalizeMediaCollection);
    expect(normalizePostMediaItem).toBe(normalizeMediaItem);
    expect(applyPostEntityMediaContract).toEqual(expect.any(Function));
  });

  it("exposes the shared avatar helpers", () => {
    expect(getPostAuthorInitials).toEqual(expect.any(Function));
    expect(renderPostAvatar).toEqual(expect.any(Function));
  });
});
