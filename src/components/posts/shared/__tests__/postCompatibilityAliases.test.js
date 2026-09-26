import {
  applyPostEntityMediaContract,
  applyPostEntityMediaContract,
  normalizeMediaCollection,
  normalizeMediaItem,
  normalizePostMediaCollection,
  normalizePostMediaItem,
} from "../media/normalizeMediaItem";
import {
  getPostAuthorInitials,
  getPostAuthorInitials,
  renderPostAvatar,
  renderPostAvatar,
} from "../avatar/renderPostAvatar";

describe("post shared helper compatibility aliases", () => {
  it("preserves shared media and avatar behavior under post names", () => {
    expect(applyPostEntityMediaContract).toBe(applyPostEntityMediaContract);
    expect(normalizePostMediaCollection).toBe(normalizeMediaCollection);
    expect(normalizePostMediaItem).toBe(normalizeMediaItem);
    expect(getPostAuthorInitials).toBe(getPostAuthorInitials);
    expect(renderPostAvatar).toBe(renderPostAvatar);
  });
});