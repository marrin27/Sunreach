import http, { isMockApiMode } from "./home.http";
import { normalizeNewsShape } from "../../../repositories/shared/normalizers";
import { buildMockNews } from "../../../repositories/news/selectors";
import { CURRENT_USER } from "./home.data";
import { HOME_LIMITS } from "./home.limits";

const HOME_FEED_SOURCE = "users";
const HOME_FEED_TYPES = ["news"];

function buildFeedPath({
  source = HOME_FEED_SOURCE,
  types = HOME_FEED_TYPES,
  limit = HOME_LIMITS.newsFeedMaxNews,
  cursor,
} = {}) {
  const params = new URLSearchParams();
  params.set("source", source);
  params.set("limit", String(limit));

  const safeTypes = Array.isArray(types) ? types : [];
  safeTypes.forEach((type) => {
    params.append("types", type);
  });

  if (cursor) {
    params.set("cursor", cursor);
  }

  return `/feeds?${params.toString()}`;
}

function normalizeFeedForum(forum = null) {
  if (!forum || typeof forum !== "object" || Array.isArray(forum)) {
    return null;
  }

  return {
    ...forum,
    id: String(forum.id ?? forum._id ?? ""),
    title: forum.title ?? "",
    routeSlug: forum.routeSlug ?? "",
    bannerUrl: forum.bannerUrl ?? null,
    bannerAlt: forum.bannerAlt ?? "",
  };
}

/**
 * Adapts a backend feed envelope item to the current Home news contract.
 *
 * Backend owns entity data and author identity. Frontend only maps transport
 * fields (`entityId`, `_id`) into the UI shape expected by existing feed cards.
 *
 * @param {Object} item Feed item returned by `GET /api/v1/feeds`.
 * @returns {Object} Normalized news entity.
 */
export function adaptFeedItemToNews(item = {}) {
  const entity =
    item?.entity && typeof item.entity === "object" && !Array.isArray(item.entity)
      ? item.entity
      : {};
  const author =
    item?.author && typeof item.author === "object" && !Array.isArray(item.author)
      ? item.author
      : {};

  return normalizeNewsShape({
    ...entity,
    id: String(entity.id ?? entity._id ?? item.entityId ?? ""),
    newsedAt: entity.newsedAt ?? item.newsedAt ?? null,
    displayName: entity.displayName ?? author.displayName ?? "",
    handle: entity.handle ?? author.handle ?? "",
    initials: entity.initials ?? author.initials ?? "",
    avatarUrl: entity.avatarUrl ?? author.avatarUrl ?? null,
    avatarColor: entity.avatarColor ?? author.avatarColor ?? null,
    isVerified: entity.isVerified ?? author.isVerified ?? false,
    forum: normalizeFeedForum(item.forum ?? entity.forum),
  });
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
 * Mock mode uses canonical mock news. Real mode calls the backend feed endpoint
 * and surfaces backend/contract failures to the Home loading state.
 *
 * @returns {Promise<Array<Object>>} News entities for the Home feed.
 */
export async function listNews(options = {}) {
  if (isMockApiMode()) {
    return buildMockNews();
  }

  const data = await http.get(buildFeedPath(options));
  if (!Array.isArray(data?.items)) {
    throw new Error("La respuesta de feeds no es valida");
  }

  return data.items.map(adaptFeedItemToNews);
}

/**
 * Creates a news item through the configured API or mock implementation.
 *
 * Mock creation preserves the global news shape, including `newsedAt`,
 * attachment buckets, stats, and optional multi-page composer payloads.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created news entity.
 */
export async function createNews(payload) {
  if (!isMockApiMode()) {
    try {
      const data = await http.post("/news", payload);
      if (!data) {
        throw new Error("La respuesta de la API no es valida");
      }

      return data;
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Using mock createNews implementation", error);
      }
    }
  }

  const newsedAt = new Date().toISOString();
  // Keep mock-created records aligned with the repository contract so they can
  // be rendered by any feed surface without adapter-specific branches.
  const mockNews = {
    id: `mock-news-${Date.now()}`,
    displayName: CURRENT_USER.displayName,
    handle: CURRENT_USER.handle,
    initials: CURRENT_USER.initials,
    avatarUrl: CURRENT_USER.avatarUrl,
    tone: payload?.topic ?? null,
    text: payload?.text ?? "",
    newsedAt,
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
          displayName: CURRENT_USER.displayName,
          handle: CURRENT_USER.handle,
          initials: CURRENT_USER.initials,
          avatarUrl: CURRENT_USER.avatarUrl,
          tone: page?.topic ?? null,
          text: page?.text ?? "",
          newsedAt,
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
    try {
      const data = await http.post(`/news/${newsId}/comments`, payload);
      if (!data) {
        throw new Error("La respuesta de la API no es valida");
      }

      return data;
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Using mock createNewsComment implementation", error);
      }
    }
  }

  const newsedAt = new Date().toISOString();
  const mockComment = {
    id: `mock-comment-${Date.now()}`,
    displayName: CURRENT_USER.displayName,
    handle: CURRENT_USER.handle,
    initials: CURRENT_USER.initials,
    avatarUrl: CURRENT_USER.avatarUrl,
    text: payload?.text ?? "",
    newsedAt,
    intent: payload?.intent,
    mode: payload?.mode ?? "comentarios",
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
