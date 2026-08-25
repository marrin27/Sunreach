import { REPUTATION_SEVERITY } from "../../shared/reputationSeverity";

/**
 * Canonical opinion integrity statuses.
 *
 * Unlike news, opinions are not judged by a numeric reliability score - the
 * 0-120 score system is reserved for news only. This status is closer to a
 * boolean (is this opinion actually disguised news, or not) than a
 * simplification of a continuous measure. A badge is only ever shown to the
 * user for the DISGUISED_AS_NEWS case - NORMAL resolves to an empty label
 * by design (see opinionIntegrityState.js's STATUS_CONFIG), so genuinely
 * "normal" opinions render no badge at all.
 */
export const OPINION_INTEGRITY_STATUS = Object.freeze({
  NORMAL: "normal",
  DISGUISED_AS_NEWS: "disguised-as-news",
});

export const OPINION_INTEGRITY_STATUS_VALUES = Object.freeze(
  Object.values(OPINION_INTEGRITY_STATUS)
);

export const DEFAULT_OPINION_INTEGRITY_STATUS = OPINION_INTEGRITY_STATUS.NORMAL;

export const OPINION_INTEGRITY_SEVERITY_BY_STATUS = Object.freeze({
  [OPINION_INTEGRITY_STATUS.NORMAL]: REPUTATION_SEVERITY.NEUTRAL,
  [OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS]: REPUTATION_SEVERITY.DANGER,
});

export function getOpinionIntegritySeverity(status) {
  return OPINION_INTEGRITY_SEVERITY_BY_STATUS[status] ?? REPUTATION_SEVERITY.NEUTRAL;
}

/**
 * @param {string} status
 * @returns {boolean} Whether the status is a recognized opinion integrity status id.
 */
export function isValidOpinionIntegrityStatus(status) {
  return OPINION_INTEGRITY_STATUS_VALUES.includes(status);
}