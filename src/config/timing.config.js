/**
 * Durations and delays used by the interface, in milliseconds.
 *
 * Change a value here to make a visual behavior faster or slower.
 */
export const UI_TIMING = Object.freeze({
  /** How long a toast notice stays visible when no duration is given. */
  feedbackDurationMs: 4200,
  /** How long a deep-linked reply stays highlighted after scrolling to it. */
  deepLinkHighlightMs: 1800,
  /** How long scroll restoration keeps retrying while content is loading. */
  scrollRestoreRetryMs: 1500,
  /** How long short-lived button feedback (for example "followed") shows. */
  transientFeedbackMs: 700,
});
