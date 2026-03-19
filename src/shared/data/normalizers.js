const LEGACY_POST_FIELDS = ["createdAt", "minutesAgo", "time"];

function toObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function withoutLegacyPostFields(entry = {}) {
  const next = { ...entry };
  LEGACY_POST_FIELDS.forEach((field) => {
    delete next[field];
  });
  return next;
}

function normalizePostStats(stats = {}) {
  const safeStats = toObject(stats);
  return {
    replies: Number(safeStats.replies ?? 0),
    retweets: Number(safeStats.retweets ?? 0),
    likes: Number(safeStats.likes ?? 0),
    dislikes: Number(safeStats.dislikes ?? 0),
    views: Number(safeStats.views ?? 0),
  };
}

function normalizeAttachments(attachments = {}, mediaFallback = null) {
  const safeAttachments = toObject(attachments);
  const media = [];

  if (mediaFallback) {
    media.push(mediaFallback);
  }

  return {
    media: [...media, ...toArray(safeAttachments.media)],
    links: toArray(safeAttachments.links),
  };
}

export function normalizeCommentShape(comment = {}) {
  const safeComment = toObject(comment);
  const normalized = {
    ...safeComment,
    id: String(safeComment.id ?? ""),
    displayName: safeComment.displayName ?? "",
    handle: safeComment.handle ?? "",
    initials: safeComment.initials ?? "",
    avatarUrl: safeComment.avatarUrl ?? null,
    text: safeComment.text ?? "",
    postedAt: safeComment.postedAt ?? null,
    likes: Number(safeComment.likes ?? 0),
    dislikes: Number(safeComment.dislikes ?? 0),
    replies: toArray(safeComment.replies).map(normalizeCommentShape),
  };

  if (safeComment.attachments) {
    normalized.attachments = {
      media: toArray(safeComment.attachments.media),
      links: toArray(safeComment.attachments.links),
    };
  }

  return normalized;
}

export function normalizePostShape(post = {}) {
  const safePost = withoutLegacyPostFields(toObject(post));
  return {
    ...safePost,
    id: String(safePost.id ?? ""),
    displayName: safePost.displayName ?? "",
    handle: safePost.handle ?? "",
    initials: safePost.initials ?? "",
    avatarUrl: safePost.avatarUrl ?? null,
    tone: safePost.tone ?? "",
    text: safePost.text ?? "",
    postedAt: safePost.postedAt ?? null,
    media: safePost.media ?? null,
    stats: normalizePostStats(safePost.stats),
    comments: toArray(safePost.comments).map(normalizeCommentShape),
    attachments: normalizeAttachments(safePost.attachments, safePost.media ?? null),
  };
}

export function normalizeProfileShape(profile = {}) {
  const safeProfile = toObject(profile);
  return {
    ...safeProfile,
    id: String(safeProfile.id ?? ""),
    displayName: safeProfile.displayName ?? "",
    handle: safeProfile.handle ?? "",
    initials: safeProfile.initials ?? "",
    avatarUrl: safeProfile.avatarUrl ?? null,
    avatarColor: safeProfile.avatarColor ?? null,
    coverImage: safeProfile.coverImage ?? null,
    coverAlt: safeProfile.coverAlt ?? "",
    bio: safeProfile.bio ?? "",
    location: safeProfile.location ?? "",
    website: safeProfile.website ?? "",
    joined: safeProfile.joined ?? "",
    stats: {
      following: Number(safeProfile.stats?.following ?? 0),
      followers: Number(safeProfile.stats?.followers ?? 0),
      posts: Number(safeProfile.stats?.posts ?? 0),
      highlights: Number(safeProfile.stats?.highlights ?? 0),
      forumMemberships: Number(safeProfile.stats?.forumMemberships ?? 0),
    },
    highlights: toArray(safeProfile.highlights),
    mutualConnections: toArray(safeProfile.mutualConnections),
    recommendedProfiles: toArray(safeProfile.recommendedProfiles),
    timeline: toArray(safeProfile.timeline).map(normalizePostShape),
  };
}

export function normalizeListShape(list = {}) {
  const safeList = toObject(list);
  return {
    ...safeList,
    id: String(safeList.id ?? ""),
    routeId: String(safeList.routeId ?? safeList.id ?? ""),
    name: safeList.name ?? "",
    description: safeList.description ?? "",
    visibility: safeList.visibility ?? "public",
    createdBy: toObject(safeList.createdBy),
    posts: toArray(safeList.posts).map(normalizePostShape),
  };
}

export function normalizeNotificationShape(notification = {}) {
  const safeNotification = toObject(notification);
  return {
    ...safeNotification,
    id: String(safeNotification.id ?? ""),
    type: safeNotification.type ?? "todos",
    handle: safeNotification.handle ?? "",
    postedAt: safeNotification.postedAt ?? null,
    eventText: safeNotification.eventText ?? "",
    contentText: safeNotification.contentText ?? "",
    targetPostId: safeNotification.targetPostId ?? null,
    targetCommentId: safeNotification.targetCommentId ?? null,
  };
}
