/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const COMMAND_TOKEN_REGEX = /(\\[^\s]+)/g;

/**
 * Splits search input into plain text and slash-command-like segments.
 *
 * The search bar uses this lightweight tokenization only for presentation; it
 * does not parse or execute commands here.
 *
 * @param {string} [value=""] Raw search input.
 * @returns {Array<{text: string, isCommand: boolean}>} Ordered display segments.
 */
export const buildSearchSegments = (value = "") =>
  value
    .split(COMMAND_TOKEN_REGEX)
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      isCommand: segment.startsWith("\\"),
    }));

/**
 * Checks whether a tokenized search value contains a command segment.
 *
 * @param {Array<{isCommand: boolean}>} [segments=[]] Segments from `buildSearchSegments`.
 * @returns {boolean} True when at least one segment starts with a backslash.
 */
export const hasCommandSegments = (segments = []) =>
  segments.some((segment) => segment.isCommand);
