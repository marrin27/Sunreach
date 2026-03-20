// Capa de acceso a dominio para notificaciones.
import { buildMockPosts } from "../domain/feed/posts";
import {
  NOTIFICATION_POSTS_SEED_DATE,
  NOTIFICATION_SOURCE_HANDLES,
  NOTIFICATION_TABS,
  NOTIFICATION_TEMPLATES,
} from "../domain/notifications";
import { hydrateProfileCollection } from "../domain/hydration";
import { normalizeNotificationShape } from "../domain/normalizers";
import { getProfileByHandle, hydrateProfileEntry } from "./profileRepository";

function findPost(posts, postId) {
  if (!postId) {
    return null;
  }

  return posts.find((post) => String(post.id) === String(postId)) ?? null;
}

function findComment(post, commentId) {
  if (!post || !commentId) {
    return null;
  }

  return (post.comments ?? []).find((comment) => comment.id === commentId) ?? null;
}

function findReply(comment, replyId) {
  if (!comment || !replyId) {
    return null;
  }

  return (comment.replies ?? []).find((reply) => reply.id === replyId) ?? null;
}

function resolveNotificationPayload(template, posts) {
  const sourcePost = findPost(posts, template.source?.postId);

  if (template.source?.kind === "reply") {
    const sourceComment = findComment(sourcePost, template.source.commentId);
    const sourceReply = findReply(sourceComment, template.source.replyId);

    return {
      id: template.id,
      type: template.type,
      handle: sourceReply?.handle,
      postedAt: sourceReply?.postedAt,
      eventText: template.eventText,
      contentText: sourceReply?.text,
      targetPostId: sourcePost?.id,
      targetCommentId: sourceComment?.id,
    };
  }

  if (template.type === "foros") {
    return {
      id: template.id,
      type: template.type,
      ...template.actor,
      postedAt: sourcePost?.postedAt,
      eventText: template.eventText,
      contentText: sourcePost?.text,
      targetPostId: null,
    };
  }

  return {
    id: template.id,
    type: template.type,
    handle: sourcePost?.handle,
    postedAt: sourcePost?.postedAt,
    eventText: template.eventText,
    contentText: sourcePost?.text,
    targetPostId: sourcePost?.id,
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
    return Boolean(notification.targetPostId && notification.targetCommentId);
  }

  if (notification.type === "foros") {
    return true;
  }

  return Boolean(notification.targetPostId);
}

export function getNotificationTabs() {
  return NOTIFICATION_TABS;
}

export function getNotificationPosts() {
  return buildMockPosts(NOTIFICATION_POSTS_SEED_DATE);
}

export function getNotificationItems() {
  const posts = getNotificationPosts();

  return NOTIFICATION_TEMPLATES.map((template) => resolveNotificationPayload(template, posts))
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
export const NOTIFICATION_POSTS = getNotificationPosts();
export const NOTIFICATION_SOURCES = getNotificationSources();
export { NOTIFICATION_TABS };
