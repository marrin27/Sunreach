import http from "@/api/httpClient";

/**
 * Records that the authenticated user viewed a post.
 *
 * Lives in its own leaf module (it only depends on the HTTP client) so the posts
 * feature can record views without importing the whole history repository, which
 * itself depends on the posts feature.
 *
 * Callers should not wait for it or fail when it fails, because history is a
 * side effect of opening a post.
 *
 * @param {string|number} postId - Post `_id` (the envelope `entityId`).
 * @returns {Promise<void>}
 */
export async function recordHistoryView(postId) {
  if (!postId) {
    return;
  }

  await http.post("/history", { postId: String(postId) });
}
