function toArray(value) {
  return Array.isArray(value) ? value : [];
}

export function hydrateProfileCollection(entries = [], hydrateProfileEntry) {
  return toArray(entries).map((entry) => ({
    ...entry,
    ...hydrateProfileEntry(entry),
  }));
}

export function hydrateCommentThread(comments = [], hydrateProfileEntry) {
  return toArray(comments).map((comment) => ({
    ...comment,
    ...hydrateProfileEntry(comment),
    replies: hydrateCommentThread(comment.replies, hydrateProfileEntry),
  }));
}

export function hydrateNewsCollection(news = [], hydrateProfileEntry, options = {}) {
  const { withRouteId = true } = options;

  return toArray(news).map((news) => ({
    ...news,
    ...(withRouteId ? { routeId: String(news.routeId ?? news.id ?? "") } : {}),
    ...hydrateProfileEntry(news),
    comments: hydrateCommentThread(news.comments, hydrateProfileEntry),
  }));
}
