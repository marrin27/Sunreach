/**
 * Maximum number of rules stored and displayed for a forum.
 *
 * Forum creation and update flows trim incoming rule lists to this limit so
 * the mock repository preserves the same contract across all consumers.
 *
 * @type {number}
 */
export const MAX_FORUM_RULES = 10;

