import http, { isMockApiMode } from "@/api/httpClient";

import { adaptFeedEnvelopeItemToNews } from "./postEnvelopeAdapter";
import {
  DEFAULT_COMMENT_PAGE_LIMIT,
  DEFAULT_FEED_PAGE_LIMIT,
  DEFAULT_REPLY_PAGE_LIMIT,
  normalizeCursor,
  normalizePageLimit,
  normalizePaginatedResponse,
} from "../pagination";
import { buildFeedDetailPath } from "./postDetailApi";

function appendCursorParams(path, { cursor, limit } = {}) {
  const params = new URLSearchParams();
  const safeCursor = normalizeCursor(cursor);

  if (limit) {
    params.set("limit", String(limit));
  }

  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function buildFeedListPath({
  source = "users",
  types = ["news"],
  cursor,
  limit = DEFAULT_FEED_PAGE_LIMIT,
} = {}) {
  const params = new URLSearchParams();
  params.set("source", source);
  params.set("limit", String(normalizePageLimit(limit, DEFAULT_FEED_PAGE_LIMIT)));

  const safeTypes = Array.isArray(types) ? types : [];
  safeTypes.forEach((type) => {
    if (type) params.append("types", type);
  });

  const safeCursor = normalizeCursor(cursor);
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  return `/posts?${params.toString()}`;
}

function buildFeedCommentsPath(routeParams = {}, options = {}) {
  const detailPath = buildFeedDetailPath(routeParams);
  if (!detailPath) return null;

  return appendCursorParams(`${detailPath}/comments`, {
    cursor: options.cursor,
    limit: normalizePageLimit(options.limit, DEFAULT_COMMENT_PAGE_LIMIT),
  });
}

function buildCommentRepliesPath(routeParams = {}, commentId, options = {}) {
  const detailPath = buildFeedDetailPath(routeParams);
  const safeCommentId = String(commentId ?? "").trim();
  if (!detailPath || !safeCommentId) return null;

  return appendCursorParams(`${detailPath}/comments/${encodeURIComponent(safeCommentId)}/replies`, {
    cursor: options.cursor,
    limit: normalizePageLimit(options.limit, DEFAULT_REPLY_PAGE_LIMIT),
  });
}

function adaptComment(comment = {}) {
  const createdAt = comment.createdAt ?? comment.updatedAt ?? comment.newsedAt ?? null;
  return {
    ...comment,
    id: String(comment.id ?? comment._id ?? ""),
    newsedAt: createdAt,
    displayName: comment.displayName ?? "",
    handle: comment.handle ?? "",
    avatarUrl: comment.avatarUrl ?? null,
    text: comment.text ?? "",
    likes: Number(comment.likes ?? 0),
    dislikes: Number(comment.dislikes ?? 0),
    replies: Array.isArray(comment.replies) ? comment.replies : [],
    attachments: {
      media: Array.isArray(comment.attachments?.media) ? comment.attachments.media : [],
      links: Array.isArray(comment.attachments?.links) ? comment.attachments.links : [],
    },
  };
}

export async function fetchFeedPage(options = {}) {
  if (isMockApiMode()) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(buildFeedListPath(options));
  return normalizePaginatedResponse(data, adaptFeedEnvelopeItemToNews);
}

export async function fetchFeedParentCommentsPage(routeParams = {}, options = {}) {
  if (isMockApiMode()) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const path = buildFeedCommentsPath(routeParams, options);
  if (!path) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return normalizePaginatedResponse(data, adaptComment);
}

export async function fetchFeedCommentRepliesPage(routeParams = {}, commentId, options = {}) {
  if (isMockApiMode()) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const path = buildCommentRepliesPath(routeParams, commentId, options);
  if (!path) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return normalizePaginatedResponse(data, adaptComment);
}

export const buildPostCommentsPath = buildFeedCommentsPath;
export const buildPostCommentRepliesPath = buildCommentRepliesPath;
export const fetchPostParentCommentsPage = fetchFeedParentCommentsPage;
export const fetchPostCommentRepliesPage = fetchFeedCommentRepliesPage;

export {
  adaptComment as adaptPaginatedComment,
  appendCursorParams,
  buildCommentRepliesPath,
  buildFeedCommentsPath,
  buildFeedListPath,
};
