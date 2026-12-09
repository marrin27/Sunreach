import http from "@/api/httpClient";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { buildPostListPath } from "@/features/posts/repositories/postPaginationApi";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { getCurrentUser } from "./home.data";
import { HOME_LIMITS } from "./home.limits";
import { RENDER_LIMITS } from "@/config/rendering.config";

const HOME_POST_SOURCE = "users";
const HOME_POST_TYPES = ["news"];

const NEWS_TEXT_MAX_LENGTH = RENDER_LIMITS.newsTextMaxLength;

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
 * Calls the backend post endpoint and surfaces backend/contract failures to the
 * Home loading state.
 *
 * @returns {Promise<Array<Object>>} News entities for the Home post.
 */
export async function listNews(options = {}) {
  const page = await listNewsPage(options);
  return page.items;
}

/**
 * Loads one page of Home posts together with its pagination cursor.
 *
 * @param {Object} [options={}] Query overrides (`source`, `types`, `limit`, `cursor`).
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>}
 * Adapted public posts and the cursor of the next page.
 */
export async function listNewsPage(options = {}) {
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

  const nextCursor = typeof data.nextCursor === "string" && data.nextCursor ? data.nextCursor : null;

  return {
    items: data.items.filter(isPublicPost).map(adaptPostItemToNews),
    nextCursor,
    hasMore: Boolean(data.hasMore && nextCursor),
  };
}

/**
 * Creates a news post through `POST /posts`.
 *
 * Maps the composer payload to the backend `PostCreateRequest` and adapts the
 * returned envelope with the shared post adapter, so the author identity always
 * comes from the response.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created news entity.
 */
export async function createNews(payload) {
  const requestBody = buildPostCreateRequest(payload);
  const response = await http.post("/posts", requestBody);
  const item = response?.item ?? response;

  if (!item) {
    throw new Error("Invalid post creation response");
  }

  return adaptPostEnvelopeItemToNews(item);
}

/**
 * Creates an opinion through `POST /posts`.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created opinion entity.
 */
export async function createOpinion(payload) {
  const requestBody = buildPostCreateRequest({ ...payload, mode: "opinion" });
  const response = await http.post("/posts", requestBody);
  const item = response?.item ?? response;

  if (!item) {
    throw new Error("Invalid post creation response");
  }

  return adaptPostEnvelopeItemToNews(item);
}
