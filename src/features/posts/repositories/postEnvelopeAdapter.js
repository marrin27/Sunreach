import { normalizeNewsShape } from "@/contracts/normalizers";

function toObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizePostForum(forum = null) {
  const safeForum = toObject(forum);
  if (!Object.keys(safeForum).length) {
    return null;
  }

  return {
    ...safeForum,
    id: String(safeForum.id ?? safeForum._id ?? ""),
    title: safeForum.title ?? "",
    routeSlug: safeForum.routeSlug || safeForum.routeId || safeForum.slug || "",
    bannerUrl: safeForum.bannerUrl ?? null,
    bannerAlt: safeForum.bannerAlt ?? "",
  };
}

function normalizePostAuthor(author = null) {
  const safeAuthor = toObject(author);
  if (!Object.keys(safeAuthor).length) {
    return null;
  }

  return {
    ...safeAuthor,
    id: String(safeAuthor.id ?? safeAuthor._id ?? safeAuthor.userId ?? ""),
    displayName: safeAuthor.displayName ?? "",
    handle: safeAuthor.handle ?? "",
    initials: safeAuthor.initials ?? "",
    avatarUrl: safeAuthor.avatarUrl ?? null,
    isVerified: safeAuthor.isVerified ?? false,
  };
}

function normalizePostStats(stats = {}) {
  const safeStats = toObject(stats);
  return {
    ...safeStats,
    replies: Number(safeStats.replies ?? safeStats.comments ?? 0),
    retweets: Number(safeStats.retweets ?? safeStats.reposts ?? 0),
    likes: Number(safeStats.likes ?? 0),
    dislikes: Number(safeStats.dislikes ?? 0),
    views: Number(safeStats.views ?? 0),
  };
}

function firstNonEmptyText(...values) {
  return values.find((value) => typeof value === "string" && value.trim()) ?? "";
}

/**
 * Adapts a backend post envelope item to the current news UI contract.
 *
 * @param {Object} item Post item returned by a backend post-like endpoint.
 * @returns {Object} Normalized news entity.
 */
export function adaptPostEnvelopeItemToNews(item = {}) {
  const { initials: _legacyInitials, ...entity } = toObject(item?.entity);
  const entityType = item?.entityType ?? entity.type ?? "news";
  const opinionData = toObject(entity.opinionData);
  const authorCandidates = [
    normalizePostAuthor(item?.author),
    normalizePostAuthor(entity.author),
    normalizePostAuthor(entity.createdBy),
  ].filter(Boolean);
  const firstValue = (...values) =>
    values.find((value) => value !== null && value !== undefined && String(value).trim() !== "");
  const authorId = firstValue(
    entity.authorId,
    entity.userId,
    ...authorCandidates.map((candidate) => candidate.id)
  );
  const author = authorCandidates[0] ?? null;
  const publishedAt = entity.publishedAt ?? item.publishedAt ?? null;
  const entityId = String(entity.id ?? entity._id ?? item.entityId ?? "");
  const publicId = String(entity.publicId ?? item.publicId ?? "");
  const pages = Array.isArray(entity.pages)
    ? entity.pages
    : Array.isArray(entity.newsData?.pages)
      ? entity.newsData.pages
      : Array.isArray(entity.opinionData?.pages)
        ? entity.opinionData.pages
        : [];
  const normalizePage = (page = {}) => {
    const pageAuthor =
      normalizePostAuthor(page.author) ??
      normalizePostAuthor(page.createdBy);
    const pageAuthorId = firstValue(
      page.authorId,
      page.userId,
      pageAuthor?.id,
      authorId
    );

    return {
      ...page,
      ...(pageAuthor ? { author: pageAuthor } : author ? { author } : {}),
      ...(pageAuthorId ? { authorId: String(pageAuthorId) } : {}),
      displayName:
        firstValue(pageAuthor?.displayName, page.displayName, author?.displayName, entity.displayName) ?? "",
      handle:
        firstValue(pageAuthor?.handle, page.handle, author?.handle, entity.handle) ?? "",
      avatarUrl:
        firstValue(
          pageAuthor?.avatarUrl,
          pageAuthor?.avatar,
          page.avatarUrl,
          page.avatar,
          author?.avatarUrl,
          entity.avatarUrl,
          entity.avatar
        ) ?? null,
    };
  };
  const reputation =
    entity.reputation ?? entity.newsData?.reputation ?? item.reputation;
  const opinionFields =
    entityType === "opinion"
      ? {
          context: firstNonEmptyText(opinionData.context, entity.context, entity.text),
          format: opinionData.format ?? entity.format ?? "default",
          poll: opinionData.poll ?? entity.poll ?? null,
          amaQuestions: Array.isArray(opinionData.amaQuestions)
            ? opinionData.amaQuestions
            : Array.isArray(entity.amaQuestions)
              ? entity.amaQuestions
              : [],
          participantCount: Number(opinionData.participantCount ?? entity.participantCount ?? 0),
        }
      : {};

  return normalizeNewsShape({
    ...entity,
    ...opinionFields,
    id: publicId || entityId,
    _id: entity._id ?? item.entityId,
    entityId,
    publicId,
    type: entityType,
    publishedAt,
    ...(reputation !== undefined ? { reputation } : {}),
    ...((entity.reputationStatus ?? entity.newsData?.reputationStatus ?? item.reputationStatus) !== undefined
      ? { reputationStatus: entity.reputationStatus ?? entity.newsData?.reputationStatus ?? item.reputationStatus }
      : {}),
    ...((entity.trustStatus ?? entity.newsData?.trustStatus ?? item.trustStatus) !== undefined
      ? { trustStatus: entity.trustStatus ?? entity.newsData?.trustStatus ?? item.trustStatus }
      : {}),
    ...((entity.reputationUpdatedAt ?? entity.newsData?.reputationUpdatedAt ?? item.reputationUpdatedAt) !== undefined
      ? {
          reputationUpdatedAt:
            entity.reputationUpdatedAt ?? entity.newsData?.reputationUpdatedAt ?? item.reputationUpdatedAt,
        }
      : {}),
    ...((entity.trustUpdatedAt ?? entity.newsData?.trustUpdatedAt ?? item.trustUpdatedAt) !== undefined
      ? {
          trustUpdatedAt:
            entity.trustUpdatedAt ?? entity.newsData?.trustUpdatedAt ?? item.trustUpdatedAt,
        }
      : {}),
    displayName: firstValue(
      ...authorCandidates.map((candidate) => candidate.displayName),
      entity.displayName
    ) ?? "",
    handle: firstValue(
      ...authorCandidates.map((candidate) => candidate.handle),
      entity.handle,
      typeof entity.createdBy === "string" ? entity.createdBy : null
    ) ?? "",
    avatarUrl: firstValue(
      ...authorCandidates.map((candidate) => candidate.avatarUrl),
      entity.avatarUrl,
      entity.avatar
    ) ?? null,
    isVerified: authorCandidates.find((candidate) => candidate.isVerified)?.isVerified ?? entity.isVerified ?? false,
    authorId: String(authorId ?? ""),
    createdBy: entity.createdBy && typeof entity.createdBy === "object" ? entity.createdBy : author,
    tone: entity.tone ?? entity.newsData?.tone ?? "",
    pages: pages.map(normalizePage),
    stats: normalizePostStats(entity.stats),
    forum: normalizePostForum(item.forum ?? entity.forum),
  });
}

