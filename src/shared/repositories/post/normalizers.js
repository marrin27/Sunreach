import { POSTS_REFERENCE_DATE } from "../../domain/feed/posts";

export const POST_REPUTATION_STATES = ["veraz", "no-verificada", "dudosa", "falsa"];

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export function buildPostReputation(post, index = 0, referenceTime = POSTS_REFERENCE_DATE) {
  if (!post) {
    return { status: "no-verificada", updatedAt: null };
  }

  const rawStatus =
    post.reputation?.status ??
    post.reputationStatus ??
    post.trustStatus ??
    POST_REPUTATION_STATES[index % POST_REPUTATION_STATES.length];
  const status = POST_REPUTATION_STATES.includes(rawStatus) ? rawStatus : "no-verificada";
  const updatedAt =
    status === "no-verificada"
      ? null
      : post.reputation?.updatedAt ??
        post.reputationUpdatedAt ??
        new Date(new Date(referenceTime).getTime() - (6 + index * 3) * HOUR_MS).toISOString();

  return {
    status,
    updatedAt,
  };
}

function shiftIsoDate(value, offsetMs) {
  if (!value || offsetMs === 0) {
    return value ?? null;
  }

  return new Date(new Date(value).getTime() + offsetMs).toISOString();
}

function shiftComment(comment = {}, offsetMs = 0) {
  return {
    ...comment,
    postedAt: shiftIsoDate(comment.postedAt, offsetMs),
    replies: Array.isArray(comment.replies)
      ? comment.replies.map((reply) => shiftComment(reply, offsetMs))
      : [],
  };
}

function shiftPage(page = {}, offsetMs = 0) {
  return {
    ...page,
    postedAt: shiftIsoDate(page.postedAt, offsetMs),
    comments: Array.isArray(page.comments)
      ? page.comments.map((comment) => shiftComment(comment, offsetMs))
      : [],
  };
}

export function shiftPostDates(post = {}, offsetMs = 0) {
  return {
    ...post,
    postedAt: shiftIsoDate(post.postedAt, offsetMs),
    comments: Array.isArray(post.comments)
      ? post.comments.map((comment) => shiftComment(comment, offsetMs))
      : [],
    pages: Array.isArray(post.pages)
      ? post.pages.map((page) => shiftPage(page, offsetMs))
      : [],
  };
}

export function resolvePostDateOffset(referenceDate = POSTS_REFERENCE_DATE) {
  return new Date(referenceDate).getTime() - new Date(POSTS_REFERENCE_DATE).getTime();
}

export { DAY_MS, HOUR_MS, MINUTE_MS };
