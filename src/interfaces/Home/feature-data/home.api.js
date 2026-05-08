import http, { isMockApiMode } from "./home.http";
import { buildMockNews } from "../../../repositories/news/selectors";
import { CURRENT_USER } from "./home.data";

/**
 * Simulates network latency for mock-mode Home API calls.
 *
 * @param {*} result Value to resolve.
 * @param {number} [delay=400] Delay in milliseconds.
 * @returns {Promise<*>}
 */
function simulateLatency(result, delay = 400) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(result), delay);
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
 * Lists Home news with a mock fallback.
 *
 * Real API mode is allowed to fall back to canonical mock news during local
 * development so the app remains usable while the backend is absent.
 *
 * @returns {Promise<Array<Object>>} News entities for the Home feed.
 */
export async function listNews() {
  if (isMockApiMode()) {
    return simulateLatency(buildMockNews());
  }

  try {
    const data = await http.get("/news");
    if (!Array.isArray(data)) {
      throw new Error("La respuesta de la API no es válida");
    }

    return data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Falling back to mock news list", error);
    }

    return simulateLatency(buildMockNews());
  }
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
        throw new Error("La respuesta de la API no es válida");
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

  return simulateLatency(mockNews);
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
        throw new Error("La respuesta de la API no es válida");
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

  return simulateLatency(mockComment);
}
