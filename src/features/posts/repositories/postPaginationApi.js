import http from "@/api/httpClient";

import { adaptPostEnvelopeItemToNews } from "./postEnvelopeAdapter";
import { adaptPostComment } from "./postCommentAdapter";
import { filterPublicPosts } from "../model/postVisibility";
import {
  DEFAULT_COMMENT_PAGE_LIMIT,
  DEFAULT_POST_PAGE_LIMIT,
  DEFAULT_REPLY_PAGE_LIMIT,
  normalizeCursor,
  normalizePageLimit,
  normalizePaginatedResponse,
} from "../pagination";
import { buildPostDetailPath } from "./postDetailApi";

/**
 * Appends normalized cursor and limit query parameters.
 *
 * @param {string} path - API path.
 * @param {Object} [options] - Pagination options.
 * @returns {string} Path with an optional query string.
 */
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

/**
 * Loads one public post feed page.
 *
 * @param {Object} [options] Feed and pagination options.
 * @returns {Promise<{items:Array<Object>,nextCursor:string|null,hasMore:boolean}>}
 */
export async function fetchPostPage(options = {}) {
  const data = await http.get(buildPostListPath(options));
  const publicData = Array.isArray(data?.items)
    ? { ...data, items: filterPublicPosts(data.items) }
    : data;
  const page = normalizePaginatedResponse(publicData, adaptPostEnvelopeItemToNews);
  return { ...page, items: filterPublicPosts(page.items) };
}

/**
 * Loads one page of parent comments for a canonical post route.
 *
 * @param {Object} [routeParams={}] Canonical post route parameters.
 * @param {Object} [options={}] Cursor and limit options.
 * @returns {Promise<{items:Array<Object>,nextCursor:string|null,hasMore:boolean}>}
 */
export async function fetchPostParentCommentsPage(routeParams = {}, options = {}) {
  const path = buildPostCommentsPath(routeParams, options);
  if (!path) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return normalizePaginatedResponse(data, adaptPostComment);
}

/**
 * Loads one page of replies for a specific parent comment.
 *
 * @param {Object} [routeParams={}] Canonical post route parameters.
 * @param {string|number} commentId Parent comment id.
 * @param {Object} [options={}] Cursor and limit options.
 * @returns {Promise<{items:Array<Object>,nextCursor:string|null,hasMore:boolean}>}
 */
export async function fetchPostCommentRepliesPage(routeParams = {}, commentId, options = {}) {
  const path = buildPostCommentRepliesPath(routeParams, commentId, options);
  if (!path) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return normalizePaginatedResponse(data, adaptPostComment);
}

export {
  adaptPostComment as adaptPaginatedComment,
  appendCursorParams,
  buildPostCommentRepliesPath,
  buildPostCommentsPath,
  buildPostListPath,
};
