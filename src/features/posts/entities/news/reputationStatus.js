import { REPUTATION_SEVERITY } from "../reputationSeverity";

/**
 * Canonical news reputation statuses.
 *
 * Single source of truth for reputation status ids. Both the data layer
 * (entities/news/normalizers.js) and the presentation layer
 * (components/posts/news/reputationState.js) read from here so a new status
 * can't be added in one place and forgotten in the other.
 * 
 * This is a permanent, discrete presentation layer for a 0-120 numeric
 * reliability score (algorithm and thresholds not yet designed) - not a
 * temporary placeholder. Users see this label/color at a glance; the raw
 * score (with its scales) will be exposed separately through an
 * interaction not yet decided. Whoever designs the scoring system should
 * resolve a raw score down to one of these ids - this file should not need
 * to change to accommodate that, only whatever function performs the
 * score-to-status mapping.
 *
 * All values below are mutually exclusive outcomes of the SAME check, not
 * independent axes: PENDING means nothing is known about the item yet,
 * including whether it's disguised content - a news item cannot be PENDING
 * and DISGUISED_AS_OPINION at once, it resolves to exactly one of these.
 */
export const NEWS_REPUTATION_STATUS = Object.freeze({
  VERIFIED: "verified",
  PENDING: "pending",
  DISPUTED: "disputed",
  FALSE: "false",
  DISGUISED_AS_OPINION: "disguised-as-opinion",
  DEVELOPING: "developing",
  UNAVAILABLE: "unavailable",
});

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const NEWS_REPUTATION_STATUS_VALUES = Object.freeze(
  Object.values(NEWS_REPUTATION_STATUS)
);

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const DEFAULT_NEWS_REPUTATION_STATUS = NEWS_REPUTATION_STATUS.PENDING;

/**
 * Statuses that represent a finished verification check and can carry a real
 * `updatedAt` timestamp. PENDING (not checked yet) and UNAVAILABLE (checked,
 * but the result could not be loaded) never do.
 */
export const COMPLETED_NEWS_REPUTATION_STATUSES = Object.freeze([
  NEWS_REPUTATION_STATUS.VERIFIED,
  NEWS_REPUTATION_STATUS.DISPUTED,
  NEWS_REPUTATION_STATUS.FALSE,
  NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION,
  // NOT included: a developing story is, by definition, still unresolved —
  // it never carries a meaningful "verification completed at" timestamp.
]);

/**
 * Statuses whose verification outcome is negative: the item is actively
 * disputed or debunked. Surfaces that highlight reader context for
 * questionable items (community notes) check membership in this set
 * instead of importing news vocabulary themselves.
 */
export const NEGATIVE_NEWS_REPUTATION_STATUSES = Object.freeze([
  NEWS_REPUTATION_STATUS.DISPUTED,
  NEWS_REPUTATION_STATUS.FALSE,
]);

/**
 * @param {string} status
 * @returns {boolean} Whether the status represents a finished check.
 */
export function isCompletedReputationStatus(status) {
  return COMPLETED_NEWS_REPUTATION_STATUSES.includes(status);
}

/**
 * @param {string} status
 * @returns {boolean} Whether the status is a recognized reputation status id.
 */
export function isValidReputationStatus(status) {
  return NEWS_REPUTATION_STATUS_VALUES.includes(status);
}


export const NEWS_REPUTATION_SEVERITY_BY_STATUS = Object.freeze({
  [NEWS_REPUTATION_STATUS.VERIFIED]: REPUTATION_SEVERITY.POSITIVE,
  [NEWS_REPUTATION_STATUS.PENDING]: REPUTATION_SEVERITY.NEUTRAL,
  [NEWS_REPUTATION_STATUS.DISPUTED]: REPUTATION_SEVERITY.WARNING,
  [NEWS_REPUTATION_STATUS.FALSE]: REPUTATION_SEVERITY.DANGER,
  [NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION]: REPUTATION_SEVERITY.DANGER,
  [NEWS_REPUTATION_STATUS.DEVELOPING]: REPUTATION_SEVERITY.INFO,
  [NEWS_REPUTATION_STATUS.UNAVAILABLE]: REPUTATION_SEVERITY.NEUTRAL,
});

export function getNewsReputationSeverity(status) {
  return NEWS_REPUTATION_SEVERITY_BY_STATUS[status] ?? REPUTATION_SEVERITY.NEUTRAL;
}

/**
 * TODO: replace this bridge once score thresholds ("baremos") are designed.
 * For now, status is still read directly from stored data (legacy path)
 * because no scoring algorithm exists yet to produce a score to derive from.
 * When it does: this function's signature is where score-to-status mapping
 * belongs, and NEWS_REPUTATION_STATUS.status should stop being stored data
 * entirely - the score becomes the only field written by the algorithm.
 */
export function resolveNewsReputationStatusFromScore(_score, _thresholds) {
  throw new Error("Score thresholds not yet defined — see reputationStatus.js TODO");
}
