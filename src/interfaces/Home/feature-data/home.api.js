import http, { isMockApiMode } from "./http";
import { buildMockNews } from "../../../shared/repositories/news/selectors";
import { CURRENT_USER } from "./home.data";

function simulateLatency(result, delay = 400) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(result), delay);
  });
}

export async function fetchStatus() {
  return http.get("/status");
}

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
  const mockNews = {
    id: `mock-news-${Date.now()}`,
    displayName: CURRENT_USER.displayName,
    handle: CURRENT_USER.handle,
    initials: CURRENT_USER.initials,
    avatarUrl: CURRENT_USER.avatarUrl,
    tone: payload?.topic ?? null,
    text: payload?.text ?? "",
    newsedAt,
    postedAt: newsedAt,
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
          postedAt: newsedAt,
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
    postedAt: newsedAt,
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
