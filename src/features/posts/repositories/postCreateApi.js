import http from "@/api/httpClient";
import { RENDER_LIMITS } from "@/config/rendering.config";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { adaptPostEnvelopeItemToNews } from "./postEnvelopeAdapter";

const NEWS_TEXT_MAX_LENGTH = RENDER_LIMITS.newsTextMaxLength;

function normalizeComposerText(value) {
  return String(value ?? "").trim();
}

function mapOpinionTone(tone) {
  const normalized = normalizeComposerText(tone).toLowerCase();

  if (!normalized || ["default", "ama", "debate", "poll"].includes(normalized)) {
    return "Opinion";
  }

  return normalized;
}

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
 * Builds the backend post-create request for a composer payload.
 *
 * @param {Object} payload Composer payload.
 * @param {Object} [context]
 * @param {string} [context.currentUserId] Authenticated user id.
 * @returns {Object} Backend post-create request.
 */
export function buildPostCreateRequest(payload = {}, { currentUserId } = {}) {
  const currentUser = getCurrentUser();
  const userId = String(currentUserId ?? currentUser?.id ?? currentUser?._id ?? "").trim();

  if (!userId) {
    throw new Error("A backend user id is required to publish a post.");
  }

  const isOpinion = payload?.mode === "opinion";
  const text = normalizeComposerText(payload?.text);

  if (!text) {
    throw new Error("Post text is required.");
  }

  if (text.length > NEWS_TEXT_MAX_LENGTH) {
    throw new Error(`Post text must be at most ${NEWS_TEXT_MAX_LENGTH} characters.`);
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

  const pages = (Array.isArray(payload?.pages) ? payload.pages : []).map((page, index) => ({
    text: normalizeComposerText(page?.text),
    tone: mapOpinionTone(page?.topic ?? payload?.topic),
    attachments: buildPostAttachments(page),
    position: index + 1,
  }));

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

async function createPost(payload) {
  const response = await http.post("/posts", buildPostCreateRequest(payload));
  const item = response?.item ?? response;

  if (!item) {
    throw new Error("Invalid post creation response");
  }

  return adaptPostEnvelopeItemToNews(item);
}

/**
 * Creates a news post through `POST /posts`.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created news entity.
 */
export function createNews(payload) {
  return createPost(payload);
}

/**
 * Creates an opinion through `POST /posts`.
 *
 * @param {Object} payload Composer payload.
 * @returns {Promise<Object>} Created opinion entity.
 */
export function createOpinion(payload) {
  return createPost({ ...payload, mode: "opinion" });
}
