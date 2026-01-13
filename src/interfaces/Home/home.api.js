import http from "../../shared/api/http";
import { buildMockPosts } from "../../shared/api/mocks/posts.mock";
// IMPORTANTE: reutilizamos el mismo usuario que la interfaz.
import { CURRENT_USER } from "./Home.data";

function simulateLatency(result, delay = 400) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(result), delay);
  });
}

export async function fetchStatus() {
  return http.get("/status");
}

export async function listPosts() {
  try {
    const data = await http.get("/posts");
    if (!Array.isArray(data)) {
      throw new Error("La respuesta de la API no es válida");
    }

    return data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Falling back to mock posts list", error);
    }

    return simulateLatency(buildMockPosts());
  }
}

export async function createPost(payload) {
  try {
    const data = await http.post("/posts", payload);
    if (!data) {
      throw new Error("La respuesta de la API no es válida");
    }

    return data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Using mock createPost implementation", error);
    }

    const createdAt = new Date().toISOString();
    const mockPost = {
      id: `mock-post-${Date.now()}`,
      displayName: CURRENT_USER.displayName,
      handle: CURRENT_USER.handle,
      initials: CURRENT_USER.initials,
      avatarUrl: CURRENT_USER.avatarUrl,
      tone: payload?.topic ?? null,
      text: payload?.text ?? "",
      postedAt: createdAt,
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
            id: page.id ?? `mock-post-${Date.now()}-page-${index}`,
            displayName: CURRENT_USER.displayName,
            handle: CURRENT_USER.handle,
            initials: CURRENT_USER.initials,
            avatarUrl: CURRENT_USER.avatarUrl,
            tone: page?.topic ?? null,
            text: page?.text ?? "",
            postedAt: createdAt,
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

    return simulateLatency(mockPost);
  }
}

export async function createPostComment(postId, payload) {
  try {
    const data = await http.post(`/posts/${postId}/comments`, payload);
    if (!data) {
      throw new Error("La respuesta de la API no es válida");
    }

    return data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Using mock createPostComment implementation", error);
    }

    const createdAt = new Date().toISOString();

    const mockComment = {
      id: `mock-comment-${Date.now()}`,
      displayName: CURRENT_USER.displayName,
      handle: CURRENT_USER.handle,
      initials: CURRENT_USER.initials,
      avatarUrl: CURRENT_USER.avatarUrl,
      text: payload?.text ?? "",
      postedAt: createdAt,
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
}
