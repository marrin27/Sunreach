import { buildMockPosts } from "../api/mocks/posts.mock";
import { hydrateProfileCollection } from "./hydration";
import { normalizeNotificationShape } from "./normalizers";
import { getProfileByHandle, hydrateProfileEntry } from "./profiles";
import { FORUM_NOTIFICATION_ACTORS } from "./entities/notifications";

export const NOTIFICATION_TABS = [
  { id: "todos", label: "Todos" },
  { id: "suscripciones", label: "Siguiendo" },
  { id: "respuestas", label: "Respuestas" },
  { id: "menciones", label: "Menciones" },
  { id: "foros", label: "foros" },
];

const notificationPostsBase = buildMockPosts("2024-10-18T10:15:00.000Z");
const postById = new Map(notificationPostsBase.map((post) => [String(post.id), post]));

const findPost = (postId) => {
  if (!postId) {
    return null;
  }

  return postById.get(String(postId)) ?? null;
};

const findComment = (post, commentId) => {
  if (!post || !commentId) {
    return null;
  }

  return (post.comments ?? []).find((comment) => comment.id === commentId) ?? null;
};

const findReply = (comment, replyId) => {
  if (!comment || !replyId) {
    return null;
  }

  return (comment.replies ?? []).find((reply) => reply.id === replyId) ?? null;
};

const postEnergySummit = findPost(1);
const postInvestigacion = findPost(3);
const postClima = findPost(4);
const postTecnologia = findPost(5);
const postCultura = findPost(6);
const postAgencia = findPost(7);

const commentEnergy = findComment(postEnergySummit, "1-1");
const replyEnergy = findReply(commentEnergy, "1-1-1");
const commentInvestigacion = findComment(postInvestigacion, "3-2");
const replyInvestigacion = findReply(commentInvestigacion, "3-2-1");
const commentAgencia = findComment(postAgencia, "7-1");
const replyAgencia = findReply(commentAgencia, "7-1-1");
const notificationsRaw = [
  {
    id: "notif-001",
    type: "suscripciones",
    handle: postEnergySummit?.handle,
    postedAt: postEnergySummit?.postedAt,
    eventText: "Nueva publicación",
    contentText: postEnergySummit?.text,
    targetPostId: postEnergySummit?.id,
  },
  {
    id: "notif-002",
    type: "suscripciones",
    handle: postCultura?.handle,
    postedAt: postCultura?.postedAt,
    eventText: "Nueva publicación",
    contentText: postCultura?.text,
    targetPostId: postCultura?.id,
  },
  {
    id: "notif-003",
    type: "suscripciones",
    handle: postInvestigacion?.handle,
    postedAt: postInvestigacion?.postedAt,
    eventText: "Nueva publicación",
    contentText: postInvestigacion?.text,
    targetPostId: postInvestigacion?.id,
  },
  {
    id: "notif-004",
    type: "respuestas",
    handle: replyEnergy?.handle,
    postedAt: replyEnergy?.postedAt,
    eventText: "Respondió a tu comentario",
    contentText: replyEnergy?.text,
    targetPostId: postEnergySummit?.id,
    targetCommentId: commentEnergy?.id,
  },
  {
    id: "notif-005",
    type: "respuestas",
    handle: replyInvestigacion?.handle,
    postedAt: replyInvestigacion?.postedAt,
    eventText: "Respondió a tu comentario",
    contentText: replyInvestigacion?.text,
    targetPostId: postInvestigacion?.id,
    targetCommentId: commentInvestigacion?.id,
  },
  {
    id: "notif-006",
    type: "respuestas",
    handle: replyAgencia?.handle,
    postedAt: replyAgencia?.postedAt,
    eventText: "Respondió a tu comentario",
    contentText: replyAgencia?.text,
    targetPostId: postAgencia?.id,
    targetCommentId: commentAgencia?.id,
  },
  {
    id: "notif-007",
    type: "menciones",
    handle: postClima?.handle,
    postedAt: postClima?.postedAt,
    eventText: "Te mencionó en una publicación",
    contentText: postClima?.text,
    targetPostId: postClima?.id,
  },
  {
    id: "notif-008",
    type: "menciones",
    handle: postTecnologia?.handle,
    postedAt: postTecnologia?.postedAt,
    eventText: "Te mencionó en una publicación",
    contentText: postTecnologia?.text,
    targetPostId: postTecnologia?.id,
  },
  {
    id: "notif-009",
    type: "suscripciones",
    handle: postAgencia?.handle,
    postedAt: postAgencia?.postedAt,
    eventText: "Nueva publicación",
    contentText: postAgencia?.text,
    targetPostId: postAgencia?.id,
  },
  {
    id: "notif-010",
    type: "foros",
    ...FORUM_NOTIFICATION_ACTORS.salaSituacion,
    postedAt: postCultura?.postedAt,
    eventText: "Nueva actualización en tu foro",
    contentText: postCultura?.text,
    targetPostId: null,
  },
  {
    id: "notif-011",
    type: "foros",
    ...FORUM_NOTIFICATION_ACTORS.monitorCiudad,
    postedAt: postClima?.postedAt,
    eventText: "Nuevo aviso en tu foro",
    contentText: postClima?.text,
    targetPostId: null,
  },
];

const hydrateNotification = (notification) => normalizeNotificationShape({
  ...notification,
  ...hydrateProfileEntry(notification),
});

const isNotificationValid = (notification) => {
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
};

export const NOTIFICATION_ITEMS = notificationsRaw.filter(isNotificationValid).map(hydrateNotification);

export const NOTIFICATION_POSTS = notificationPostsBase;

const notificationSourcesHandles = [
  "@agenciaglobal",
  "@RadioCosta",
  "@SevillaMueve",
  "@MonitorCiudad",
  "@SaludMetro",
];

export const NOTIFICATION_SOURCES = hydrateProfileCollection(
  notificationSourcesHandles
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
