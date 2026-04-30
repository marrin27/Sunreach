// Datos canónicos simulados para notificaciones.
export const NOTIFICATION_TABS = [
  { id: "all", labelKey: "notifications.tabs.all" },
  { id: "subscriptions", labelKey: "notifications.tabs.subscriptions" },
  { id: "replies", labelKey: "notifications.tabs.replies" },
  { id: "mentions", labelKey: "notifications.tabs.mentions" },
  { id: "forums", labelKey: "notifications.tabs.forums" },
];

export const NOTIFICATION_NEWS_SEED_DATE = "2024-10-18T10:15:00.000Z";

export const NOTIFICATION_TEMPLATES = [
  { id: "notif-001", type: "subscriptions", source: { kind: "news", newsId: 1 }, eventText: "Nueva publicación" },
  { id: "notif-002", type: "subscriptions", source: { kind: "news", newsId: 6 }, eventText: "Nueva publicación" },
  { id: "notif-003", type: "subscriptions", source: { kind: "news", newsId: 3 }, eventText: "Nueva publicación" },
  { id: "notif-004", type: "replies", source: { kind: "reply", newsId: 1, commentId: "1-1", replyId: "1-1-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-005", type: "replies", source: { kind: "reply", newsId: 3, commentId: "3-2", replyId: "3-2-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-006", type: "replies", source: { kind: "reply", newsId: 7, commentId: "7-1", replyId: "7-1-1" }, eventText: "Respondió a tu comentario" },
  { id: "notif-007", type: "mentions", source: { kind: "news", newsId: 4 }, eventText: "Te mencionó en una publicación" },
  { id: "notif-008", type: "mentions", source: { kind: "news", newsId: 5 }, eventText: "Te mencionó en una publicación" },
  { id: "notif-009", type: "subscriptions", source: { kind: "news", newsId: 7 }, eventText: "Nueva publicación" },
  { id: "notif-010", type: "forums", actor: { handle: "@SalaSituacion" }, source: { kind: "news", newsId: 6 }, eventText: "Nueva actualización en tu foro" },
  { id: "notif-011", type: "forums", actor: { handle: "@MonitorCiudad" }, source: { kind: "news", newsId: 4 }, eventText: "Nuevo aviso en tu foro" },
];

export const NOTIFICATION_SOURCE_HANDLES = [
  "@agenciaglobal",
  "@RadioCosta",
  "@SevillaMueve",
  "@MonitorCiudad",
  "@SaludMetro",
];
