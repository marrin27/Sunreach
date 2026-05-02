import { NEWS_REFERENCE_DATE } from "../../mockData/feed/news";
import { resolveNewsedAt } from "../utils/dateContract";

export const NEWS_REPUTATION_STATES = ["veraz", "no-verificada", "dudosa", "falsa"];

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export function buildNewsReputation(news, index = 0, referenceTime = NEWS_REFERENCE_DATE) {
  if (!news) {
    return { status: "no-verificada", updatedAt: null };
  }

  const rawStatus =
    news.reputation?.status ??
    news.reputationStatus ??
    news.trustStatus ??
    NEWS_REPUTATION_STATES[index % NEWS_REPUTATION_STATES.length];
  const status = NEWS_REPUTATION_STATES.includes(rawStatus) ? rawStatus : "no-verificada";
  const updatedAt =
    status === "no-verificada"
      ? null
      : news.reputation?.updatedAt ??
        news.reputationUpdatedAt ??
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
  const shiftedDate = shiftIsoDate(resolveNewsedAt(comment), offsetMs);
  return {
    ...comment,
    postedAt: shiftedDate,
    newsedAt: shiftedDate,
    replies: Array.isArray(comment.replies)
      ? comment.replies.map((reply) => shiftComment(reply, offsetMs))
      : [],
  };
}

function shiftPage(page = {}, offsetMs = 0) {
  const shiftedDate = shiftIsoDate(resolveNewsedAt(page), offsetMs);
  return {
    ...page,
    postedAt: shiftedDate,
    newsedAt: shiftedDate,
    comments: Array.isArray(page.comments)
      ? page.comments.map((comment) => shiftComment(comment, offsetMs))
      : [],
  };
}

export function shiftNewsDates(news = {}, offsetMs = 0) {
  const shiftedDate = shiftIsoDate(resolveNewsedAt(news), offsetMs);
  return {
    ...news,
    postedAt: shiftedDate,
    newsedAt: shiftedDate,
    comments: Array.isArray(news.comments)
      ? news.comments.map((comment) => shiftComment(comment, offsetMs))
      : [],
    pages: Array.isArray(news.pages)
      ? news.pages.map((page) => shiftPage(page, offsetMs))
      : [],
  };
}

export function resolveNewsDateOffset(referenceDate = NEWS_REFERENCE_DATE) {
  return new Date(referenceDate).getTime() - new Date(NEWS_REFERENCE_DATE).getTime();
}

export { DAY_MS, HOUR_MS, MINUTE_MS };
