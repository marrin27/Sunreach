import { formatRelativeTime } from "../../../shared/utils/date";
import { normalizeForumsTab } from "../../../app/next/navigation/forumsTabs";
import { resolveNewsedAt } from "../../../shared/repositories/utils/dateContract";

export const normalizeForosTab = (tabId) => normalizeForumsTab(tabId);

export const decorateComment = (comment, nowRef) => ({
  ...comment,
  time: formatRelativeTime(resolveNewsedAt(comment), { now: nowRef }),
  replies: (comment.replies ?? []).map((reply) => ({
    ...reply,
    time: formatRelativeTime(resolveNewsedAt(reply), { now: nowRef }),
  })),
});

export const decorateNews = (news, nowRef) => ({
  ...news,
  time: formatRelativeTime(resolveNewsedAt(news), { now: nowRef }),
  comments: (news.comments ?? []).map((comment) => decorateComment(comment, nowRef)),
});

export const EMPTY_FORUM_DRAFT = {
  title: "",
  description: "",
  rules: [],
  bannerUrl: null,
  bannerPreview: null,
  bannerCrop: null,
};


export const normalizeForumDetailTab = (tabId) =>
  tabId === "opinions" || tabId === "news" || tabId === "communications" || tabId === "members"
    ? tabId
    : tabId === "opiniones"
      ? "opinions"
      : tabId === "noticias"
        ? "news"
        : tabId === "comunicaciones"
          ? "communications"
          : tabId === "miembros"
            ? "members"
            : "opinions";
