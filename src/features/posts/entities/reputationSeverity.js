/**
 * Visual severity shared by the news reputation status and the opinion
 * integrity status. Each domain keeps its own vocabulary/enum; this is only
 * the shared "how alarming is this" scale used to pick a color/icon.
 */
export const REPUTATION_SEVERITY = Object.freeze({
  POSITIVE: "positive",
  NEUTRAL: "neutral",
  WARNING: "warning",
  DANGER: "danger",
  INFO: "info",
});