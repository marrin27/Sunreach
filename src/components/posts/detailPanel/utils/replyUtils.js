/**
 * Formats a reply mention from handle or display name.
 *
 * @param {string} handle - Target profile handle.
 * @param {string} displayName - Target display name fallback.
 * @returns {string} Mention text including `@`, or empty string.
 */
export const formatMention = (handle, displayName) => {
  const normalizedHandle = handle?.trim();
  if (normalizedHandle) {
    return normalizedHandle.startsWith("@") ? normalizedHandle : `@${normalizedHandle}`;
  }

  const normalizedName = displayName?.trim();
  return normalizedName ? `@${normalizedName}` : "";
};

/**
 * Ensures a reply draft starts with the selected target mention.
 *
 * Existing leading mentions are replaced so changing reply target does not stack
 * multiple mentions in the composer.
 *
 * @param {string} value - Current draft value.
 * @param {Object|null} target - Reply target metadata.
 * @returns {string} Draft text with normalized mention prefix.
 */
export const normalizeReplyDraft = (value, target) => {
  const mention = target ? formatMention(target.handle, target.displayName) : "";
  const baseValue = typeof value === "string" ? value : "";

  if (!mention) return baseValue;

  const trimmedValue = baseValue.replace(/^\s+/, "");
  const withoutExistingMention = trimmedValue.replace(/^@\S+\s*/, "").trimStart();

  if (!withoutExistingMention) {
    return `${mention} `;
  }

  return `${mention} ${withoutExistingMention}`;
};

/**
 * Builds a stable key for the selected reply target.
 *
 * @param {Object|null} target - Reply target metadata.
 * @returns {string|null} Target key or null.
 */
export const buildReplyTargetKey = (target) => {
  if (!target) return null;
  return `${target.commentId}:${target.replyId ?? "comment"}`;
};
