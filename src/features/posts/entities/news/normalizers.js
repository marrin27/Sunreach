import { resolvePublishedAt } from "@/contracts/dateResolution";
import {
  DEFAULT_NEWS_REPUTATION_STATUS,
  isCompletedReputationStatus,
  isValidReputationStatus,
} from "./reputationStatus";


/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const NEWS_REFERENCE_DATE = "2024-10-18T12:00:00.000Z";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Builds deterministic reputation metadata for a news item.
 *
 * Existing reputation fields win. When no real reputation data is present on
 * the entity, this returns the honest "no-verificada" (unverified) state
 * instead of fabricating a specific status — silently inventing "true" or
 * "false" for an item with no backing data would be actively misleading for * a trust/verification feature, and would mask missing reputation data from
 * a real backend integration instead of surfacing it.
 *
 * @param {Object} news - Raw or normalized news item.
 * @param {number} [index=0] - Item position used for fallback status.
 * @param {string|Date} [referenceTime=NEWS_REFERENCE_DATE] - Reference time for fallback update dates.
 * @returns {Object} Reputation metadata with `status`, `updatedAt`, and an
 * optional `score` (0-120) when the source already carries one.
 *
 * `score` is a pass-through only: this function never computes or invents a
 * score (the scoring algorithm and its thresholds do not exist yet). When the
 * source already provides `news.reputation.score` it is carried forward after
 * clamping to the 0-120 range; otherwise the field is omitted so the legacy
 * status-only path is untouched. This keeps `news.reputation` able to hold a
 * future `score` without breaking existing readers, which only ever look at
 * `status`/`updatedAt`.
 */
export function buildNewsReputation(news, index = 0, referenceTime = NEWS_REFERENCE_DATE) {
  if (!news) {
    return { status: DEFAULT_NEWS_REPUTATION_STATUS, updatedAt: null, score: null };
  }

  const rawStatus =
    news.reputation?.status ??
    news.reputationStatus ??
    news.trustStatus;
  const status = isValidReputationStatus(rawStatus) ? rawStatus : DEFAULT_NEWS_REPUTATION_STATUS
  const updatedAt =
    !isCompletedReputationStatus(status)
      ? null
      : news.reputation?.updatedAt ??
        news.reputationUpdatedAt ??
        new Date(new Date(referenceTime).getTime() - (6 + index * 3) * HOUR_MS).toISOString();

  const rawScore = news.reputation?.score;
  const score =
    typeof rawScore === "number" && Number.isFinite(rawScore)
      ? Math.min(120, Math.max(0, rawScore))
      : null;

  return {
    status,
    updatedAt,
    ...(score !== null ? { score } : {}),
  };
}

/**
 * Shifts an ISO date by a millisecond offset.
 *
 * Preserves null dates to avoid introducing invalid timestamps in mock data.
 * Only applies offset when both value and offset are valid.
 *
 * @param {string|null} value - ISO date candidate.
 * @param {number} offsetMs - Millisecond offset.
 * @returns {string|null} Shifted ISO date or null.
 */
function shiftIsoDate(value, offsetMs) {
  if (!value || offsetMs === 0) {
    return value ?? null;
  }

  return new Date(new Date(value).getTime() + offsetMs).toISOString();
}

/**
 * Shifts a comment and its replies by a date offset.
 *
 * Recursively processes nested reply trees to ensure all timestamps in the
 * conversation thread are shifted consistently. This maintains relative timing
 * within discussions while adjusting absolute dates.
 *
 * @param {Object} [comment={}] - Raw comment.
 * @param {number} [offsetMs=0] - Millisecond offset.
 * @returns {Object} Comment with shifted `publishedAt` values.
 */
function shiftComment(comment = {}, offsetMs = 0) {
  const shiftedDate = shiftIsoDate(resolvePublishedAt(comment), offsetMs);
  return {
    ...comment,
    publishedAt: shiftedDate,
    // Nested replies keep the same offset so thread chronology remains intact.
    replies: Array.isArray(comment.replies)
      ? comment.replies.map((reply) => shiftComment(reply, offsetMs))
      : [],
  };
}

/**
 * Shifts a multi-page news entry and comments by a date offset.
 *
 * @param {Object} [page={}] - Raw page entry.
 * @param {number} [offsetMs=0] - Millisecond offset.
 * @returns {Object} Page with shifted `publishedAt` values.
 */
function shiftPage(page = {}, offsetMs = 0) {
  const shiftedDate = shiftIsoDate(resolvePublishedAt(page), offsetMs);
  return {
    ...page,
    publishedAt: shiftedDate,
    comments: Array.isArray(page.comments)
      ? page.comments.map((comment) => shiftComment(comment, offsetMs))
      : [],
  };
}

/**
 * Shifts a news item, comments, replies, and pages by a date offset.
 *
 * This function recursively shifts all `publishedAt` timestamps in the news hierarchy:
 * news → comments → replies, and news → pages → page comments → replies.
 * Null dates are preserved as null to avoid introducing invalid timestamps.
 * Used for creating varied mock data with relative time differences.
 *
 * @param {Object} [news={}] - Raw news item.
 * @param {number} [offsetMs=0] - Millisecond offset.
 * @returns {Object} News item with shifted `publishedAt` values.
 */
export function shiftNewsDates(news = {}, offsetMs = 0) {
  const shiftedDate = shiftIsoDate(resolvePublishedAt(news), offsetMs);
  return {
    ...news,
    publishedAt: shiftedDate,
    // Comments and pages shift together so relative ordering stays realistic.
    comments: Array.isArray(news.comments)
      ? news.comments.map((comment) => shiftComment(comment, offsetMs))
      : [],
    pages: Array.isArray(news.pages)
      ? news.pages.map((page) => shiftPage(page, offsetMs))
      : [],
  };
}

/**
 * Resolves the offset between a reference date and the dataset seed date.
 *
 * @param {string|Date} [referenceDate=NEWS_REFERENCE_DATE] - Target reference date.
 * @returns {number} Millisecond offset from the dataset seed date.
 */
export function resolveNewsDateOffset(referenceDate = NEWS_REFERENCE_DATE) {
  return new Date(referenceDate).getTime() - new Date(NEWS_REFERENCE_DATE).getTime();
}

/**
 * Date duration constants used by news mock normalizers.
 */
export { DAY_MS, HOUR_MS, MINUTE_MS };
