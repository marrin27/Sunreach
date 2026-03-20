export const COMMAND_TOKEN_REGEX = /(\\[^\s]+)/g;

export const buildSearchSegments = (value = "") =>
  value
    .split(COMMAND_TOKEN_REGEX)
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      isCommand: segment.startsWith("\\"),
    }));

export const hasCommandSegments = (segments = []) =>
  segments.some((segment) => segment.isCommand);
