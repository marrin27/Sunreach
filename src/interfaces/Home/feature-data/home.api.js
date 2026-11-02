import http, { isMockApiMode } from "@/api/httpClient";
import { buildMockNews } from "@/features/posts/entities/news";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { buildPostListPath } from "@/features/posts/repositories/postPaginationApi";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { getCurrentUser } from "./home.data";
import { HOME_LIMITS } from "./home.limits";

const HOME_POST_SOURCE = "users";
const HOME_POST_TYPES = ["news"];

/**
 * Adapts a backend post envelope item to the current Home news contract.
 *
 * Backend owns entity data and author identity. Frontend only maps transport
 * fields (`entityId`, `_id`) into the UI shape expected by existing post cards.
 *
 * @param {Object} item Post item returned by `GET /api/v1/posts`.
 * @returns {Object} Normalized news entity.
 */
export function adaptPostItemToNews(item = {}) {
  return adaptPostEnvelopeItemToNews(item);
}

/**
 * Fetches backend health/status for Home.
 *
 * @returns {Promise<Object|null>} Status payload returned by the configured API.
 */
export async function fetchStatus() {
  return http.get("/status");
}

/**
 * Lists Home news.
 *
 * Mock mode uses canonical mock news. Real mode calls the backend post endpoint
 * and surfaces backend/contract failures to the Home loading state.
 *
 * @returns {Promise<Array<Object>>} News entities for the Home post.
 */
export async function listNews(options = {}) {
  if (isMockApiMode()) {
    return buildMockNews();
  }

  const data = await http.get(
    buildPostListPath({
      source: HOME_POST_SOURCE,
      types: HOME_POST_TYPES,
      limit: HOME_LIMITS.newsPostMaxNews,
      ...options,
    })
  );
  if (!Array.isArray(data?.items)) {
    throw new Error("Invalid posts response");
  }

  return data.items.filter(isPublicPost).map(adaptPostItemToNews);
}

/**
 * Creates a news item through the configured API, or through local data only
 * when mock mode is explicitly enabled.
 *
 * Mock creation preserves the global news shape, including `publishedAt`,
 * attachment buckets, stats, and optional multi-page composer payloads.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created news entity.
 */
export async function createNews(payload) {
  if (!isMockApiMode()) {
    throw new Error("La creacion de posts no esta conectada a un endpoint backend vigente.");
  }

  const currentUser = getCurrentUser();
  const publishedAt = new Date().toISOString();
  // Keep mock-created records aligned with the repository contract so they can
  // be rendered by any post surface without adapter-specific branches.
  const mockNews = {
    id: `mock-news-${Date.now()}`,
    displayName: currentUser.displayName,
    handle: currentUser.handle,
    initials: currentUser.initials,
    avatarUrl: currentUser.avatarUrl,
    tone: payload?.topic ?? null,
    text: payload?.text ?? "",
    publishedAt,
    updatedAt: publishedAt,
    media: null,
    stats: {
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
    comments: [],
    attachments: {
      media: payload?.media ?? [],
      links: payload?.links ?? [],
    },
    pages: Array.isArray(payload?.pages)
      ? payload.pages.map((page, index) => ({
          id: page.id ?? `mock-news-${Date.now()}-page-${index}`,
          displayName: currentUser.displayName,
          handle: currentUser.handle,
          initials: currentUser.initials,
          avatarUrl: currentUser.avatarUrl,
          tone: page?.topic ?? null,
          text: page?.text ?? "",
          publishedAt,
          updatedAt: publishedAt,
          media: null,
          stats: {
            replies: 0,
            retweets: 0,
            likes: 0,
            dislikes: 0,
            views: 0,
          },
          comments: [],
          attachments: {
            media: page?.media ?? [],
            links: page?.links ?? [],
          },
        }))
      : [],
  };

  return mockNews;
}

/**
 * Creates a comment for a news item through the configured API or mock mode.
 *
 * @param {string} newsId Target news identifier.
 * @param {Object} payload Comment composer payload.
 * @returns {Promise<Object>} Created comment entity.
 */
export async function createNewsComment(newsId, payload) {
  if (!isMockApiMode()) {
    throw new Error("La creacion de comments no esta conectada a un endpoint backend vigente.");
  }

  const currentUser = getCurrentUser();
  const publishedAt = new Date().toISOString();
  const mockComment = {
    id: `mock-comment-${Date.now()}`,
    displayName: currentUser.displayName,
    handle: currentUser.handle,
    initials: currentUser.initials,
    avatarUrl: currentUser.avatarUrl,
    text: payload?.text ?? "",
    publishedAt,
    updatedAt: publishedAt,
    intent: payload?.intent,
    mode: payload?.mode ?? "comments",
    likes: 0,
    dislikes: 0,
    replies: [],
    attachments: {
      media: payload?.attachments?.media ?? [],
      links: payload?.attachments?.links ?? [],
    },
  };

  return mockComment;
}
