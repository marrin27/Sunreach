import { REPUTATION_SEVERITY } from "../../shared/reputationSeverity";

/**
 * Canonical opinion integrity statuses.
 *
 * Opinions have no verification pipeline like news does - this only flags
 * whether an opinion is genuinely disguised news content published under
 * the opinion format to bypass news-level moderation/verification.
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