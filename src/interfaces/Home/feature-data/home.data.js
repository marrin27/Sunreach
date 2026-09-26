import { LISTS_FEATURED_SOURCES } from "@/features/lists/repositories/lists.repository";
export { getCurrentUser } from "@/features/user/repositories/currentUser";

/**
 * Featured source rail used by Home.
 *
 * Home reuses the list repository projection because these source rows are
 * already hydrated from real profiles and should remain consistent with Lists.
 *
 * @type {Array<Object>}
 */
export const HOME_SOURCES = LISTS_FEATURED_SOURCES;

/**
 * Builds source rows from backend post authors.
 *
 * This keeps Home's aside aligned with real post data: when the app is in real
 * API mode, profile navigation needs backend user ids, not mock-only handles.
 *
 * @param {Array<Object>} newsItems Normalized post news entities.
 * @param {number} [limit=4] Maximum source rows.
 * @returns {Array<Object>} Featured source rows with backend `userId` when available.
 */
export function buildHomeSourcesFromPost(newsItems = [], limit = 4) {
  const sourcesByHandle = new Map();

  newsItems.forEach((item) => {
    const handle = String(item?.handle ?? item?.createdBy?.handle ?? "").trim();
    if (!handle || sourcesByHandle.has(handle.toLowerCase())) {
      return;
    }

    const userId =
      item?.userId ??
      item?.authorId ??
      item?.createdBy?.userId ??
      item?.createdBy?._id ??
      item?.createdBy?.id ??
      null;

    sourcesByHandle.set(handle.toLowerCase(), {
      id: userId ?? handle,
      userId,
      displayName: item?.displayName ?? item?.createdBy?.displayName ?? handle,
      handle,
      avatarUrl: item?.avatarUrl ?? item?.createdBy?.avatarUrl ?? null,
      bio: item?.bio ?? item?.createdBy?.bio ?? "",
    });
  });

  return Array.from(sourcesByHandle.values()).slice(0, limit);
}
