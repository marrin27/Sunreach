import http, { isMockApiMode } from "@/api/httpClient";
import { buildMockNews } from "@/features/posts/entities/news";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { buildPostListPath } from "@/features/posts/repositories/postPaginationApi";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { getCurrentUser } from "./home.data";
import { HOME_LIMITS } from "./home.limits";

const HOME_POST_SOURCE = "users";
const HOME_POST_TYPES = ["news"];

const NEWS_TEXT_MAX_LENGTH = 280;

/**
 * Normalizes composer text.
 *
 * @param {unknown} value - Raw text.
 * @returns {string} Trimmed text.
 */
function normalizeComposerText(value) {
  return String(value ?? "").trim();
}

/**
 * Maps a composer subtype to the backend opinion tone.
 *
 * `ama`, `debate` and `poll` are UI subtypes without a backend counterpart, so
 * they are stored as the generic `Opinion` tone.
 *
 * @param {unknown} tone - Composer subtype.
 * @returns {string} Backend opinion tone.
 */
function mapOpinionTone(tone) {
  const normalized = normalizeComposerText(tone).toLowerCase();

  if (!normalized || ["default", "ama", "debate", "poll"].includes(normalized)) {
    return "Opinion";
  }

  return normalized;
}

/**
 * Builds the attachment buckets accepted by `POST /posts`.
 *
 * @param {Object} payload - Composer payload.
 * @returns {{links: Array<Object>, media: Array<Object>}} Backend attachments.
 */
function buildPostAttachments(payload = {}) {
  const links = (Array.isArray(payload?.links) ? payload.links : [])
    .map((link) => String(link ?? "").trim())
    .filter(Boolean)
    .map((url) => ({ url }));

  const media = (Array.isArray(payload?.media) ? payload.media : [])
    .map((item) => String(item?.mediaId ?? item?.metadata?.id ?? "").trim())
    .filter(Boolean)
    .map((mediaId) => ({ mediaId }));

  return { links, media };
}

/**
 * Builds the `POST /posts` body for a composer payload.
 *
 * Backend rules: news are always global and require `newsData`; opinions use
 * followers visibility, require `opinionData` and belong to the author's user
 * container.
 *
 * @param {Object} payload - Composer payload.
 * @param {Object} [context]
 * @param {string} [context.currentUserId] - Authenticated user id.
 * @returns {Object} `PostCreateRequest` body.
 */
export function buildPostCreateRequest(payload = {}, { currentUserId } = {}) {
  const userId = String(
    currentUserId ?? getCurrentUser()?.id ?? getCurrentUser()?._id ?? ""
  ).trim();

  if (!userId) {
    throw new Error("A backend user id is required to publish a post.");
  }

  const isOpinion = payload?.mode === "opinion";
  const text = normalizeComposerText(payload?.text);

  if (!text) {
    throw new Error("Post text is required.");
  }

  if (text.length > NEWS_TEXT_MAX_LENGTH) {
    throw new Error(
      `Post text must be at most ${NEWS_TEXT_MAX_LENGTH} characters.`
    );
  }

  const attachments = buildPostAttachments(payload);
  const container = { type: "user", id: userId };

  if (isOpinion) {
    return {
      type: "opinion",
      text,
      container,
      visibility: { scope: "followers" },
      attachments,
      opinionData: {
        tone: mapOpinionTone(payload?.opinion?.type),
      },
    };
  }

  const pages = (Array.isArray(payload?.pages) ? payload.pages : []).map(
    (page, index) => ({
      text: normalizeComposerText(page?.text),
      tone: mapOpinionTone(page?.topic ?? payload?.topic),
      attachments: buildPostAttachments(page),
      position: index + 1,
    })
  );

  return {
    type: "news",
    text,
    container,
    visibility: { scope: "global" },
    attachments,
    newsData: {
      tone: mapOpinionTone(payload?.topic),
      pages,
    },
  };
}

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
 * Creates a news post through `POST /posts`, or through local data only when
 * mock mode is explicitly enabled.
 *
 * Real mode maps the composer payload to the backend `PostCreateRequest` and
 * adapts the returned envelope with the shared post adapter, so the author
 * identity always comes from the response.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created news entity.
 */
export async function createNews(payload) {
  if (!isMockApiMode()) {
    const requestBody = buildPostCreateRequest(payload);
    const response = await http.post("/posts", requestBody);
    const item = response?.item ?? response;

    if (!item) {
      throw new Error("Invalid post creation response");
    }

    return adaptPostEnvelopeItemToNews(item);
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
 * Creates an opinion through `POST /posts`, or through local data only when
 * mock mode is explicitly enabled.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created opinion entity.
 */
export async function createOpinion(payload) {
  if (!isMockApiMode()) {
    const requestBody = buildPostCreateRequest({ ...payload, mode: "opinion" });
    const response = await http.post("/posts", requestBody);
    const item = response?.item ?? response;

    if (!item) {
      throw new Error("Invalid post creation response");
    }

    return adaptPostEnvelopeItemToNews(item);
  }

  const currentUser = getCurrentUser();
  const publishedAt = new Date().toISOString();

  return {
    id: `draft-opinion-${Date.now()}`,
    displayName: currentUser.displayName,
    handle: currentUser.handle,
    avatarUrl: currentUser.avatarUrl,
    context: payload?.text ?? "",
    publishedAt,
    updatedAt: publishedAt,
    format: payload?.opinion?.type ?? "default",
    status: "active",
    participantCount: 0,
    comments: [],
    stats: {
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
    media: payload?.media ?? [],
    links: payload?.links ?? [],
  };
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
