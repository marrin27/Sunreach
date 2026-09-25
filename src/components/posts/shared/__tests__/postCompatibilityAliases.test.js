import {
  applyFeedEntityMediaContract,
  applyPostEntityMediaContract,
  normalizeMediaCollection,
  normalizeMediaItem,
  normalizePostMediaCollection,
  normalizePostMediaItem,
} from "../media/normalizeMediaItem";
import {
  getFeedAuthorInitials,
  getPostAuthorInitials,
  renderFeedAvatar,
  renderPostAvatar,
} from "../avatar/renderFeedAvatar";

describe("post shared helper compatibility aliases", () => {
  it("preserves shared media and avatar behavior under post names", () => {
    expect(applyPostEntityMediaContract).toBe(applyFeedEntityMediaContract);
    expect(normalizePostMediaCollection).toBe(normalizeMediaCollection);
    expect(normalizePostMediaItem).toBe(normalizeMediaItem);
    expect(getPostAuthorInitials).toBe(getFeedAuthorInitials);
    expect(renderPostAvatar).toBe(renderFeedAvatar);
  });
});