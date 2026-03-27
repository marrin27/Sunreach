import { formatRelativeTime } from "../../../shared/utils/date";

export const normalizeForosTab = (tabId) => {
  if (tabId === "para-ti") {
    return "sugeridos";
  }
  return tabId === "inicio" || tabId === "sugeridos" || tabId === "mis-foros" ? tabId : "inicio";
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
  tabId === "opiniones" || tabId === "noticias" || tabId === "comunicaciones" || tabId === "miembros"
    ? tabId
    : "opiniones";
