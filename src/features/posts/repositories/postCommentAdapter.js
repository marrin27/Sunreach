function toObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function firstValue(...values) {
  return values.find((value) => value !== null && value !== undefined && String(value).trim() !== "");
}

function normalizeCommentAuthor(author) {
  const safeAuthor = toObject(author);
  if (!Object.keys(safeAuthor).length) return null;

  return {
    ...safeAuthor,
    id: String(safeAuthor.id ?? safeAuthor._id ?? safeAuthor.userId ?? ""),
  };
}

/**
 * Normalizes a comment and its replies while preserving any author summary
 * returned by the API. Account IDs are never inferred from comment IDs.
 */
export function adaptPostComment(comment = {}) {
  const safeComment = toObject(comment);
  const author =
    normalizeCommentAuthor(safeComment.author) ??
    normalizeCommentAuthor(safeComment.authorSummary) ??
    normalizeCommentAuthor(safeComment.user);
  const createdBy = normalizeCommentAuthor(safeComment.createdBy);
  const authorId = firstValue(
    safeComment.authorId,
    safeComment.userId,
    author?.id,
    createdBy?.id
  );
  const topLevelAuthor =
    !author && !createdBy && firstValue(safeComment.displayName, safeComment.handle)
      ? {
          id: String(authorId ?? ""),
          displayName: safeComment.displayName ?? "",
          handle: safeComment.handle ?? "",
          avatarUrl: safeComment.avatarUrl ?? safeComment.avatar ?? null,
        }
      : null;
  const resolvedAuthor =
    author || createdBy || topLevelAuthor
      ? {
          ...topLevelAuthor,
          ...createdBy,
          ...author,
          id: String(authorId ?? author?.id ?? createdBy?.id ?? ""),
          displayName:
            firstValue(author?.displayName, createdBy?.displayName, topLevelAuthor?.displayName) ?? "",
          handle:
            firstValue(author?.handle, createdBy?.handle, topLevelAuthor?.handle) ?? "",
          avatarUrl:
            firstValue(
              author?.avatarUrl,
              author?.avatar,
              createdBy?.avatarUrl,
              createdBy?.avatar,
              topLevelAuthor?.avatarUrl
            ) ?? null,
        }
      : null;

  return {
    ...safeComment,
    id: String(safeComment.id ?? safeComment._id ?? ""),
    ...(authorId ? { authorId: String(authorId) } : {}),
    ...(resolvedAuthor ? { author: resolvedAuthor } : {}),
    publishedAt: safeComment.publishedAt ?? safeComment.createdAt ?? null,
    updatedAt: safeComment.updatedAt ?? null,
    displayName:
      firstValue(
        safeComment.displayName,
        resolvedAuthor?.displayName
      ) ?? "",
    handle:
      firstValue(
        safeComment.handle,
        resolvedAuthor?.handle
      ) ?? "",
    avatarUrl:
      firstValue(
        safeComment.avatarUrl,
        resolvedAuthor?.avatarUrl,
        resolvedAuthor?.avatar
      ) ?? null,
    text: safeComment.text ?? "",
    likes: Number(safeComment.likes ?? 0),
    dislikes: Number(safeComment.dislikes ?? 0),
    mode: safeComment.mode ?? "comments",
    intent: safeComment.intent ?? null,
    replies: Array.isArray(safeComment.replies)
      ? safeComment.replies.map(adaptPostComment)
      : [],
    repliesLimit: Number(safeComment.repliesLimit ?? 0),
    repliesCount: Number(safeComment.repliesCount ?? 0),
    repliesNextCursor: safeComment.repliesNextCursor ?? safeComment.nextRepliesCursor ?? null,
    hasMoreReplies: Boolean(safeComment.hasMoreReplies),
    attachments: {
      media: Array.isArray(safeComment.attachments?.media) ? safeComment.attachments.media : [],
      links: Array.isArray(safeComment.attachments?.links) ? safeComment.attachments.links : [],
    },
  };
}

export default adaptPostComment;