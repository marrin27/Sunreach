import { hydrateCommentThread, hydrateNewsCollection } from "@/contracts/hydration";
import { normalizeNewsShape } from "@/contracts/normalizers";
import { hydrateUserEntry } from "../../../user/repositories/selectors";
import { getUserIdentity } from "@/dataSource/canonicalUsers";

/**
 * Resolves display identity for a news record from its canonical author id.
 *
 * Post documents reference authors by `authorId`, not by `handle`, so the
 * generic `hydrateUserEntry` (which keys off `entry.handle`) returns empty
 * identity for posts. This resolves through the canonical user map instead,
 * keeping the post card and the post detail panel on the same author data.
 *
 * When no author id is present the record's own identity fields are preserved
 * untouched, so fixtures that carry identity inline still render correctly.
 *
 * @param {Object} news - Raw or normalized news record.
 * @returns {Object} Identity fields for the post author.
 */
function resolvePostAuthorIdentity(news) {
  const authorId = news?.authorId;
  if (!authorId) {
    return {};
  }
  const identity = getUserIdentity(authorId);
  return Object.fromEntries(
    Object.entries(identity).filter(
      ([, value]) => value !== null && value !== undefined && String(value).trim() !== ""
    )
  );
}

/**
 * Hydrates one news record into the canonical post shape.
 *
 * This combines global news normalization, profile identity hydration,
 * route ids, comments, and optional page entries. Reputation is resolved
 * upstream by `adaptPostDocumentToUiEntity` — the single shared adapter used
 * by both mock news lists and the routed detail resolver — and is preserved
 * here via spread, not recomputed.
 *
 * @param {Object} news - Raw news record.
 * @returns {Object} Hydrated news record.
 */
export function hydrateNews(news) {
  return {
    ...normalizeNewsShape(news),
    routeId: String(news.routeId ?? news.id),
    ...resolvePostAuthorIdentity(news),
    comments: hydrateCommentThread(news.comments, hydrateUserEntry),
    pages: Array.isArray(news.pages)
      ? hydrateNewsCollection(news.pages, hydrateUserEntry).map((page) => ({
          ...page,
          ...normalizeNewsShape(page),
          routeId: String(page.routeId ?? page.id),
          ...resolvePostAuthorIdentity(page),
          comments: hydrateCommentThread(page.comments, hydrateUserEntry),
        }))
      : [],
  };
}