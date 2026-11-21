import { hydrateCommentThread } from "@/contracts/hydration";
import { normalizeNewsShape } from "@/contracts/normalizers";
import { hydrateUserEntry } from "../../../user/repositories/selectors";

/**
 * Hydrates one news record into the canonical post shape.
 *
 * Post and page author identity is preserved from the normalized backend
 * payload; there is no local identity resolution. Comment thread hydration
 * keeps its current behavior.
 *
 * @param {Object} news - Raw news record.
 * @returns {Object} Hydrated news record.
 */
export function hydrateNews(news) {
  return {
    ...normalizeNewsShape(news),
    routeId: String(news.routeId ?? news.id),
    comments: hydrateCommentThread(news.comments, hydrateUserEntry),
    pages: Array.isArray(news.pages)
      ? news.pages.map((page) => ({
          ...page,
          ...normalizeNewsShape(page),
          routeId: String(page.routeId ?? page.id),
          comments: hydrateCommentThread(page.comments, hydrateUserEntry),
        }))
      : [],
  };
}
