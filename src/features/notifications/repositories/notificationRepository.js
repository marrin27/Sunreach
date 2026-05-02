// Capa de acceso a dominio para notificaciones.
import { buildMockNews } from "../../../repositories/news/selectors";
import {
  NOTIFICATION_NEWS_SEED_DATE,
  NOTIFICATION_SOURCE_HANDLES,
  NOTIFICATION_TEMPLATES,
} from "../../../mockData/notifications";
import { NOTIFICATION_TABS } from "../config/notificationTabs.config";
import { hydrateProfileCollection } from "../../../repositories/utils/hydration";
import { normalizeNotificationShape } from "../../../repositories/utils/normalizers";
import { getProfileByHandle, hydrateProfileEntry } from "../../../repositories/profile/selectors";
import { resolveNewsedAt } from "../../../repositories/utils/dateContract";

function findNews(news, newsId) {
  if (!newsId) {
    return null;
  }

  return news.find((news) => String(news.id) === String(newsId)) ?? null;
}

function findComment(news, commentId) {
  if (!news || !commentId) {
    return null;
  }

  return (news.comments ?? []).find((comment) => comment.id === commentId) ?? null;
}

function findReply(comment, replyId) {
  if (!comment || !replyId) {
    return null;
  }

  return (comment.replies ?? []).find((reply) => reply.id === replyId) ?? null;
}

function resolveNotificationPayload(template, news) {
  const sourceNews = findNews(news, template.source?.newsId);

  if (template.source?.kind === "reply") {
    const sourceComment = findComment(sourceNews, template.source.commentId);
    const sourceReply = findReply(sourceComment, template.source.replyId);

    return {
      id: template.id,
      type: template.type,
      handle: sourceReply?.handle,
      newsedAt: resolveNewsedAt(sourceReply),
      eventText: template.eventText,
      contentText: sourceReply?.text,
      targetNewsId: sourceNews?.id,
      targetCommentId: sourceComment?.id,
    };
  }

  if (template.type === "foros") {
    return {
      id: template.id,
      type: template.type,
      ...template.actor,
      newsedAt: resolveNewsedAt(sourceNews),
      eventText: template.eventText,
      contentText: sourceNews?.text,
      targetNewsId: null,
    };
  }

  return {
    id: template.id,
    type: template.type,
    handle: sourceNews?.handle,
    newsedAt: resolveNewsedAt(sourceNews),
    eventText: template.eventText,
    contentText: sourceNews?.text,
    targetNewsId: sourceNews?.id,
  };
}

function hydrateNotification(notification) {
  return normalizeNotificationShape({
    ...notification,
    ...hydrateProfileEntry(notification),
  });
}

function isNotificationValid(notification) {
  if (!notification?.handle || !notification?.contentText) {
    return false;
  }

  if (notification.type === "respuestas") {
    return Boolean(notification.targetNewsId && notification.targetCommentId);
  }

  if (notification.type === "foros") {
    return true;
  }

  return Boolean(notification.targetNewsId);
}

export function getNotificationTabs() {
  return NOTIFICATION_TABS;
}

export function getNotificationNews() {
  return buildMockNews(NOTIFICATION_NEWS_SEED_DATE);
}

export function getNotificationItems() {
  const news = getNotificationNews();

  return NOTIFICATION_TEMPLATES.map((template) => resolveNotificationPayload(template, news))
    .filter(isNotificationValid)
    .map(hydrateNotification);
}

export function getNotificationSources() {
  return hydrateProfileCollection(
    NOTIFICATION_SOURCE_HANDLES
      .map((handle) => getProfileByHandle(handle))
      .filter(Boolean)
      .map((profile) => ({
        id: profile.id,
        displayName: profile.displayName,
        handle: profile.handle,
        initials: profile.initials,
        avatarUrl: profile.avatarUrl ?? null,
        avatarColor: profile.avatarColor,
        description: profile.bio,
      })),
    hydrateProfileEntry
  );
}

export function findNotificationById(id) {
  if (!id) return null;
  return getNotificationItems().find((item) => item.id === id) ?? null;
}

export const NOTIFICATION_ITEMS = getNotificationItems();
export const NOTIFICATION_NEWS = getNotificationNews();
export const NOTIFICATION_SOURCES = getNotificationSources();
export { NOTIFICATION_TABS };
