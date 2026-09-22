jest.mock("@/dataSource/canonicalLists", () => ({
  listCanonicalLists: () => [],
}));

import {
  FeedDetailPanel,
  FeedItemCard,
  FeedMediaViewer,
  FeedVideoPlayer,
  PostCard,
  PostDetailPanel,
  PostMediaViewer,
  PostVideoPlayer,
  buildFeedItemActions,
  buildPostActions,
} from "..";

describe("post component compatibility aliases", () => {
  it("preserves the existing feed component implementations", () => {
    expect(PostCard).toBe(FeedItemCard);
    expect(PostDetailPanel).toBe(FeedDetailPanel);
    expect(PostMediaViewer).toBe(FeedMediaViewer);
    expect(PostVideoPlayer).toBe(FeedVideoPlayer);
    expect(buildPostActions).toBe(buildFeedItemActions);
  });
});