import { buildTrendNews } from "../trendDetail.news";

describe("buildTrendNews", () => {
  it("adapts canonical post documents before returning them to the post cards", () => {
    const posts = buildTrendNews({ id: "trend-author-hydration" });

    expect(posts).toHaveLength(3);
    posts.forEach((post) => {
      expect(post.id).toBeTruthy();
      expect(post.authorId).toBeTruthy();
      expect(post.displayName).toBeTruthy();
      expect(post.handle).toBeTruthy();
      expect(post.createdBy).toEqual(
        expect.objectContaining({
          id: post.authorId,
          displayName: post.displayName,
          handle: post.handle,
        })
      );
    });
  });

});
