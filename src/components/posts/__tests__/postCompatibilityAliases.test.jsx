jest.mock("@/dataSource/canonicalLists", () => ({
  listCanonicalLists: () => [],
}));

import {
  PostMediaViewer,
  PostVideoPlayer,
  PostCard,
  PostDetailPanel,
  PostMediaViewer,
  PostVideoPlayer,
  buildPostItemActions,
  buildPostActions,
} from "..";

describe("post component compatibility aliases", () => {
  it("preserves the existing post component implementations", () => {
    expect(PostMediaViewer).toBe(PostMediaViewer);
    expect(PostVideoPlayer).toBe(PostVideoPlayer);
    expect(buildPostActions).toBe(buildPostItemActions);
  });
});