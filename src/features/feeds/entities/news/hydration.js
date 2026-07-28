import { hydrateCommentThread, hydrateNewsCollection } from "../../../../contracts/hydration";
import { normalizeNewsShape } from "../../../../contracts/normalizers";
import { hydrateUserEntry } from "../../../user/repositories/selectors";
import { buildNewsReputation } from "./normalizers";

/**
 * Hydrates one news record into the canonical feed shape.
 *
 * This combines global news normalization, profile identity hydration,
 * deterministic reputation data, route ids, comments, and optional page entries.
 *
 * @param {Object} news - Raw news record.
 * @param {Object} [config={}] - Hydration config.
 * @param {number} [config.index=0] - Position used for deterministic reputation fallback.
 * @param {string|Date} config.referenceTime - Reference time for reputation timestamps.
 * @returns {Object} Hydrated news record.
 */
export function hydrateNews(news, { index = 0, referenceTime } = {}) {
  return {
    ...normalizeNewsShape(news),
    routeId: String(news.routeId ?? news.id),
    reputation: buildNewsReputation(news, index, referenceTime),
    ...hydrateUserEntry(news),
    comments: hydrateCommentThread(news.comments, hydrateUserEntry),
    pages: Array.isArray(news.pages)
      ? hydrateNewsCollection(news.pages, hydrateUserEntry).map((page, pageIndex) => ({
          ...page,
          ...normalizeNewsShape(page),
          routeId: String(page.routeId ?? page.id),
          reputation: buildNewsReputation(page, pageIndex, referenceTime),
          comments: hydrateCommentThread(page.comments, hydrateUserEntry),
        }))
      : [],
  };
}
