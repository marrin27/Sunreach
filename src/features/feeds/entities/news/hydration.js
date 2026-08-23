import { hydrateCommentThread, hydrateNewsCollection } from "@/contracts/hydration";
import { normalizeNewsShape } from "@/contracts/normalizers";
import { hydrateUserEntry } from "../../../user/repositories/selectors";

/**
 * Hydrates one news record into the canonical feed shape.
 *
 * This combines global news normalization, profile identity hydration,
 * route ids, comments, and optional page entries. Reputation is resolved
 * upstream by `adaptFeedDocumentToUiEntity` — the single shared adapter used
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
    ...hydrateUserEntry(news),
    comments: hydrateCommentThread(news.comments, hydrateUserEntry),
    pages: Array.isArray(news.pages)
      ? hydrateNewsCollection(news.pages, hydrateUserEntry).map((page, pageIndex) => ({
          ...page,
          ...normalizeNewsShape(page),
          routeId: String(page.routeId ?? page.id),
          comments: hydrateCommentThread(page.comments, hydrateUserEntry),
        }))
      : [],
  };
}
