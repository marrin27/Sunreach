// Datos canónicos simulados para notificaciones.
export const NOTIFICATION_TABS = [
  { id: "todos", label: "Todos" },
  { id: "suscripciones", label: "Siguiendo" },
  { id: "respuestas", label: "Respuestas" },
  { id: "menciones", label: "Menciones" },
  { id: "foros", label: "foros" },
];

export const NOTIFICATION_NEWS_SEED_DATE = "2024-10-18T10:15:00.000Z";

export const NOTIFICATION_TEMPLATES = [
  { id: "notif-001", type: "suscripciones", source: { kind: "news", newsId: 1 }, eventText: "Nueva publicación" },
  { id: "notif-002", type: "suscripciones", source: { kind: "news", newsId: 6 }, eventText: "Nueva publicación" },
  { id: "notif-003", type: "suscripciones", source: { kind: "news", newsId: 3 }, eventText: "Nueva publicación" },
  { id: "notif-004", type: "respuestas", source: { kind: "reply", newsId: 1, commentId: "1-1", replyId: "1-1-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-005", type: "respuestas", source: { kind: "reply", newsId: 3, commentId: "3-2", replyId: "3-2-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-006", type: "respuestas", source: { kind: "reply", newsId: 7, commentId: "7-1", replyId: "7-1-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-007", type: "menciones", source: { kind: "news", newsId: 4 }, eventText: "Te mencionó en una publicación" },
  { id: "notif-008", type: "menciones", source: { kind: "news", newsId: 5 }, eventText: "Te mencionó en una publicación" },
  { id: "notif-009", type: "suscripciones", source: { kind: "news", newsId: 7 }, eventText: "Nueva publicación" },
  { id: "notif-010", type: "foros", actor: { handle: "@SalaSituacion" }, source: { kind: "news", newsId: 6 }, eventText: "Nueva actualización en tu foro" },
  { id: "notif-011", type: "foros", actor: { handle: "@MonitorCiudad" }, source: { kind: "news", newsId: 4 }, eventText: "Nuevo aviso en tu foro" },
];

export const NOTIFICATION_SOURCE_HANDLES = [
  "@agenciaglobal",
  "@RadioCosta",
  "@SevillaMueve",
  "@MonitorCiudad",
  "@SaludMetro",
];
