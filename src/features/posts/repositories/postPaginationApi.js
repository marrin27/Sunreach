import http, { isMockApiMode } from "@/api/httpClient";

import { adaptPostEnvelopeItemToNews } from "./postEnvelopeAdapter";
import {
  DEFAULT_COMMENT_PAGE_LIMIT,
  DEFAULT_POST_PAGE_LIMIT,
  DEFAULT_REPLY_PAGE_LIMIT,
  normalizeCursor,
  normalizePageLimit,
  normalizePaginatedResponse,
} from "../pagination";
import { buildPostDetailPath } from "./postDetailApi";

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

function buildPostListPath({
  source = "users",
  types = ["news"],
  cursor,
  limit = DEFAULT_POST_PAGE_LIMIT,
} = {}) {
  const params = new URLSearchParams();
  params.set("source", source);
  params.set("limit", String(normalizePageLimit(limit, DEFAULT_POST_PAGE_LIMIT)));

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

function buildPostCommentsPath(routeParams = {}, options = {}) {
  const detailPath = buildPostDetailPath(routeParams);
  if (!detailPath) return null;

  return appendCursorParams(`${detailPath}/comments`, {
    cursor: options.cursor,
    limit: normalizePageLimit(options.limit, DEFAULT_COMMENT_PAGE_LIMIT),
  });
}

function buildPostCommentRepliesPath(routeParams = {}, commentId, options = {}) {
  const detailPath = buildPostDetailPath(routeParams);
  const safeCommentId = String(commentId ?? "").trim();
  if (!detailPath || !safeCommentId) return null;

  return appendCursorParams(`${detailPath}/comments/${encodeURIComponent(safeCommentId)}/replies`, {
    cursor: options.cursor,
    limit: normalizePageLimit(options.limit, DEFAULT_REPLY_PAGE_LIMIT),
  });
}

function adaptComment(comment = {}) {
  const { createdAt: _createdAt, publishedAt: _publishedAt, ...safeComment } = comment;
  return {
    ...safeComment,
    id: String(comment.id ?? comment._id ?? ""),
    publishedAt: comment.publishedAt ?? null,
    updatedAt: comment.updatedAt ?? null,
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

export async function fetchPostPage(options = {}) {
  if (isMockApiMode()) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(buildPostListPath(options));
  return normalizePaginatedResponse(data, adaptPostEnvelopeItemToNews);
}

export async function fetchPostParentCommentsPage(routeParams = {}, options = {}) {
  if (isMockApiMode()) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const path = buildPostCommentsPath(routeParams, options);
  if (!path) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return normalizePaginatedResponse(data, adaptComment);
}

export async function fetchPostCommentRepliesPage(routeParams = {}, commentId, options = {}) {
  if (isMockApiMode()) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const path = buildPostCommentRepliesPath(routeParams, commentId, options);
  if (!path) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return normalizePaginatedResponse(data, adaptComment);
}

export {
  adaptComment as adaptPaginatedComment,
  appendCursorParams,
  buildPostCommentRepliesPath,
  buildPostCommentsPath,
  buildPostListPath,
};
