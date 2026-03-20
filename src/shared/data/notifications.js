import { FORUM_NOTIFICATION_ACTORS } from "./entities/notifications";

// Datos mock crudos para notificaciones.
// La resolución contra posts/comentarios y la hidratación viven en `shared/repositories/notificationRepository`.
export const NOTIFICATION_TABS = [
  { id: "todos", label: "Todos" },
  { id: "suscripciones", label: "Siguiendo" },
  { id: "respuestas", label: "Respuestas" },
  { id: "menciones", label: "Menciones" },
  { id: "foros", label: "foros" },
];

export const NOTIFICATION_POSTS_SEED_DATE = "2024-10-18T10:15:00.000Z";

export const NOTIFICATION_TEMPLATES = [
  { id: "notif-001", type: "suscripciones", source: { kind: "post", postId: 1 }, eventText: "Nueva publicación" },
  { id: "notif-002", type: "suscripciones", source: { kind: "post", postId: 6 }, eventText: "Nueva publicación" },
  { id: "notif-003", type: "suscripciones", source: { kind: "post", postId: 3 }, eventText: "Nueva publicación" },
  { id: "notif-004", type: "respuestas", source: { kind: "reply", postId: 1, commentId: "1-1", replyId: "1-1-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-005", type: "respuestas", source: { kind: "reply", postId: 3, commentId: "3-2", replyId: "3-2-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-006", type: "respuestas", source: { kind: "reply", postId: 7, commentId: "7-1", replyId: "7-1-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-007", type: "menciones", source: { kind: "post", postId: 4 }, eventText: "Te mencionó en una publicación" },
  { id: "notif-008", type: "menciones", source: { kind: "post", postId: 5 }, eventText: "Te mencionó en una publicación" },
  { id: "notif-009", type: "suscripciones", source: { kind: "post", postId: 7 }, eventText: "Nueva publicación" },
  { id: "notif-010", type: "foros", actor: FORUM_NOTIFICATION_ACTORS.salaSituacion, source: { kind: "post", postId: 6 }, eventText: "Nueva actualización en tu foro" },
  { id: "notif-011", type: "foros", actor: FORUM_NOTIFICATION_ACTORS.monitorCiudad, source: { kind: "post", postId: 4 }, eventText: "Nuevo aviso en tu foro" },
];

export const NOTIFICATION_SOURCE_HANDLES = [
  "@agenciaglobal",
  "@RadioCosta",
  "@SevillaMueve",
  "@MonitorCiudad",
  "@SaludMetro",
];
