import { formatRelativeTime } from "../../../utils/date";
import {
  normalizeForumDetailTab,
  normalizeForumsTab,
} from "../../../shared/navigation/forumsTabs";
import { resolveNewsedAt } from "../../../repositories/utils/dateContract";

export const normalizeForumsOverviewTab = (tabId) => normalizeForumsTab(tabId);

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


export { normalizeForumDetailTab };
