const LEGACY_NEWS_FIELDS = ["createdAt", "minutesAgo", "time"];

function toObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function withoutLegacyNewsFields(entry = {}) {
  const next = { ...entry };
  LEGACY_NEWS_FIELDS.forEach((field) => {
    delete next[field];
  });
  return next;
}

function normalizeNewsStats(stats = {}) {
  const safeStats = toObject(stats);
  return {
    replies: Number(safeStats.replies ?? 0),
    retweets: Number(safeStats.retweets ?? 0),
    likes: Number(safeStats.likes ?? 0),
    dislikes: Number(safeStats.dislikes ?? 0),
    views: Number(safeStats.views ?? 0),
  };
}

function normalizeAttachments(attachments = {}) {
  const safeAttachments = toObject(attachments);

  return {
    media: toArray(safeAttachments.media),
    links: toArray(safeAttachments.links),
  };
}

export function normalizeCommentShape(comment = {}) {
  const safeComment = toObject(comment);
  const normalizedNewsedAt = safeComment.newsedAt ?? safeComment.postedAt ?? null;
  const normalized = {
    ...safeComment,
    id: String(safeComment.id ?? ""),
    displayName: safeComment.displayName ?? "",
    handle: safeComment.handle ?? "",
    initials: safeComment.initials ?? "",
    avatarUrl: safeComment.avatarUrl ?? null,
    text: safeComment.text ?? "",
    postedAt: normalizedNewsedAt,
    newsedAt: normalizedNewsedAt,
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

export function normalizeNewsShape(news = {}) {
  const safeNews = withoutLegacyNewsFields(toObject(news));
  const normalizedNewsedAt = safeNews.newsedAt ?? safeNews.postedAt ?? null;
  return {
    ...safeNews,
    id: String(safeNews.id ?? ""),
    displayName: safeNews.displayName ?? "",
    handle: safeNews.handle ?? "",
    initials: safeNews.initials ?? "",
    avatarUrl: safeNews.avatarUrl ?? null,
    tone: safeNews.tone ?? "",
    text: safeNews.text ?? "",
    postedAt: normalizedNewsedAt,
    newsedAt: normalizedNewsedAt,
    media: safeNews.media ?? null,
    stats: normalizeNewsStats(safeNews.stats),
    comments: toArray(safeNews.comments).map(normalizeCommentShape),
    attachments: normalizeAttachments(safeNews.attachments),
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
      news: Number(safeProfile.stats?.news ?? 0),
      highlights: Number(safeProfile.stats?.highlights ?? 0),
      forumMemberships: Number(safeProfile.stats?.forumMemberships ?? 0),
    },
    highlights: toArray(safeProfile.highlights),
    mutualConnections: toArray(safeProfile.mutualConnections),
    recommendedProfiles: toArray(safeProfile.recommendedProfiles),
    timeline: toArray(safeProfile.timeline).map(normalizeNewsShape),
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
    news: toArray(safeList.news).map(normalizeNewsShape),
  };
}

export function normalizeNotificationShape(notification = {}) {
  const safeNotification = toObject(notification);
  const normalizedNewsedAt = safeNotification.newsedAt ?? safeNotification.postedAt ?? null;
  return {
    ...safeNotification,
    id: String(safeNotification.id ?? ""),
    type: safeNotification.type ?? "all",
    handle: safeNotification.handle ?? "",
    postedAt: normalizedNewsedAt,
    newsedAt: normalizedNewsedAt,
    eventText: safeNotification.eventText ?? "",
    contentText: safeNotification.contentText ?? "",
    targetNewsId: safeNotification.targetNewsId ?? null,
    targetCommentId: safeNotification.targetCommentId ?? null,
  };
}
