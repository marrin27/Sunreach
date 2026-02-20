export const formatMention = (handle, displayName) => {
  const normalizedHandle = handle?.trim();
  if (normalizedHandle) {
    return normalizedHandle.startsWith("@") ? normalizedHandle : `@${normalizedHandle}`;
  }

  const normalizedName = displayName?.trim();
  return normalizedName ? `@${normalizedName}` : "";
};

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

export const buildReplyTargetKey = (target) => {
  if (!target) return null;
  return `${target.commentId}:${target.replyId ?? "comment"}`;
};
