/**
 * Returns whether a post may be shown on a public surface.
 *
 * Older API payloads may omit status, so missing values remain visible for
 * compatibility. Known non-public states and unrecognized explicit states are
 * excluded. "active" is the UI status used for published opinions.
 *
 * @param {Object|null|undefined} post - Post or post-envelope item.
 * @returns {boolean} Whether the post is public.
 */
export function isPublicPost(post) {
  const rawStatus = [post?.status, post?.entity?.status, post?.post?.status].find(
    (value) => value !== null && value !== undefined && String(value).trim() !== ""
  );
  if (rawStatus === undefined) {
    return true;
  }

  const status = String(rawStatus).trim().toLowerCase();
  return status === "published" || status === "active";
}

/**
 * Filters explicit non-public posts from a post collection.
 *
 * @param {Array<Object>} posts - Posts to filter.
 * @returns {Array<Object>} Public posts, preserving their original order.
 */
export function filterPublicPosts(posts) {
  return posts.filter(isPublicPost);
}
