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

export function hydratePostCollection(posts = [], hydrateProfileEntry, options = {}) {
  const { withRouteId = true } = options;

  return toArray(posts).map((post) => ({
    ...post,
    ...(withRouteId ? { routeId: String(post.routeId ?? post.id ?? "") } : {}),
    ...hydrateProfileEntry(post),
    comments: hydrateCommentThread(post.comments, hydrateProfileEntry),
  }));
}
