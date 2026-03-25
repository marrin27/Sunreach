import { formatRelativeTime } from "../../shared/utils/date";

const MAX_PREVIEW_LENGTH = 160;

export function getPreviewText(value) {
  if (!value) {
    return "";
  }

  const firstLine = value.split("\n")[0] ?? "";
  if (firstLine.length <= MAX_PREVIEW_LENGTH) {
    return firstLine;
  }

  return `${firstLine.slice(0, MAX_PREVIEW_LENGTH)}…`;
}

export function buildNotifications(items, now) {
  return items.map((notification) => ({
    ...notification,
    time: formatRelativeTime(notification.postedAt, { now }),
    previewText: getPreviewText(notification.contentText),
  }));
}

export function filterNotificationsByTab(items, activeTab) {
  if (activeTab === "todos") {
    return items;
  }

  return items.filter((notification) => notification.type === activeTab);
}

export function buildPostsById(posts) {
  const map = new Map();
  posts.forEach((post) => {
    map.set(String(post.id), post);
  });
  return map;
}
