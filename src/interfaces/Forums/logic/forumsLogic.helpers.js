import { formatRelativeTime } from "../../../shared/utils/date";

export const normalizeForosTab = (tabId) => {
  if (tabId === "para-ti") {
    return "suggested";
  }
  return tabId === "home" || tabId === "suggested" || tabId === "my-forums" ? tabId : "home";
};

export const decorateComment = (comment, nowRef) => ({
  ...comment,
  time: formatRelativeTime(comment.postedAt, { now: nowRef }),
  replies: (comment.replies ?? []).map((reply) => ({
    ...reply,
    time: formatRelativeTime(reply.postedAt, { now: nowRef }),
  })),
});

export const decorateNews = (news, nowRef) => ({
  ...news,
  time: formatRelativeTime(news.postedAt, { now: nowRef }),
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
