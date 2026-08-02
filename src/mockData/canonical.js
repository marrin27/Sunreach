import usersCollection from "@docs/mongodb-model/collections/users.json";
import feedsCollection from "@docs/mongodb-model/collections/feeds.json";
import commentsCollection from "@docs/mongodb-model/collections/feed_comments.json";
import followsCollection from "@docs/mongodb-model/collections/follows.json";
import listsCollection from "@docs/mongodb-model/collections/lists.json";
import listItemsCollection from "@docs/mongodb-model/collections/listItems.json";
import notificationsCollection from "@docs/mongodb-model/collections/notifications.json";
import { getInitials } from "../utils/text";

const BACKEND_ONLY_USER_FIELDS = new Set([
  "passwordHash",
  "emailNormalized",
  "handleNormalized",
  "isActive",
]);

const toArray = (value) => (Array.isArray(value) ? value : []);

function stripHandlePrefix(handle = "") {
  const rawHandle = String(handle ?? "").trim();
  if (!rawHandle) return "";
  return rawHandle.startsWith("@") ? rawHandle.slice(1) : rawHandle;
}

export function normalizeCanonicalHandle(handle = "") {
  return stripHandlePrefix(handle).toLowerCase();
}

function deriveUserInitials(user = {}) {
  return user.initials || getInitials(user.displayName || user.handle || "");
}

export function stripBackendUserFields(user = {}) {
  return Object.fromEntries(
    Object.entries(user).filter(([field]) => !BACKEND_ONLY_USER_FIELDS.has(field))
  );
}

export const CANONICAL_USERS = usersCollection.map((user) => {
  const stripped = stripBackendUserFields(user);
  return {
    ...stripped,
    handle: stripHandlePrefix(stripped.handle),
    initials: deriveUserInitials(stripped),
  };
});

export const canonicalUsersById = new Map(
  CANONICAL_USERS.map((user) => [user._id, user])
);

export const canonicalUsersByHandle = new Map(
  CANONICAL_USERS.map((user) => [normalizeCanonicalHandle(user.handle), user])
);

export const canonicalFeedsById = new Map(feedsCollection.map((feed) => [feed._id, feed]));
export const canonicalCommentsById = new Map(
  commentsCollection.map((comment) => [comment._id, comment])
);

function getUserIdentity(userId) {
  const user = canonicalUsersById.get(userId);

  return {
    displayName: user?.displayName ?? "",
    handle: stripHandlePrefix(user?.handle),
    initials: deriveUserInitials(user),
    avatarUrl: user?.avatarUrl ?? null,
  };
}

function normalizeFeedStats(stats = {}) {
  return {
    replies: Number(stats.comments ?? 0),
    retweets: Number(stats.reposts ?? 0),
    likes: Number(stats.likes ?? 0),
    dislikes: Number(stats.dislikes ?? 0),
    views: Number(stats.views ?? 0),
  };
}

function getCommentsByParent(parentComment) {
  return commentsCollection
    .filter((comment) => comment.parentComment === parentComment)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function adaptCanonicalCommentToMockComment(comment = {}) {
  return {
    ...comment,
    id: comment._id ?? "",
    ...getUserIdentity(comment.authorId),
    newsedAt: comment.createdAt ?? comment.updatedAt ?? null,
    text: comment.text ?? "",
    likes: Number(comment.likes ?? 0),
    dislikes: Number(comment.dislikes ?? 0),
    replies: getCommentsByParent(comment._id).map(adaptCanonicalCommentToMockComment),
  };
}

export function getCanonicalCommentById(commentId) {
  const comment = canonicalCommentsById.get(commentId);
  return comment ? adaptCanonicalCommentToMockComment(comment) : null;
}

export function getCanonicalFeedById(feedId) {
  return canonicalFeedsById.get(feedId) ?? null;
}

export function adaptCanonicalFeedToMockNews(feed = {}) {
  const rootComments = commentsCollection
    .filter((comment) => comment.feedId === feed._id && comment.parentComment === null)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const attachments = {
    links: toArray(feed.attachments?.links),
    media: toArray(feed.attachments?.media),
  };

  return {
    ...feed,
    id: feed.publicId ?? feed._id ?? "",
    publicId: feed.publicId,
    type: feed.type,
    ...getUserIdentity(feed.authorId),
    authorId: feed.authorId ?? "",
    newsedAt: feed.publishedAt ?? feed.createdAt ?? null,
    publishedAt: feed.publishedAt ?? feed.createdAt ?? null,
    tone: feed.newsData?.tone ?? "",
    text: feed.text ?? "",
    media: attachments.media[0]?.url ?? null,
    attachments,
    stats: normalizeFeedStats(feed.stats),
    comments: rootComments.map(adaptCanonicalCommentToMockComment),
  };
}

export function listCanonicalNews({ limit, authorId } = {}) {
  const news = feedsCollection
    .filter((feed) => feed.type === "news")
    .filter((feed) => !authorId || feed.authorId === authorId)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .map(adaptCanonicalFeedToMockNews);

  return typeof limit === "number" ? news.slice(0, limit) : news;
}

export function listCanonicalLists() {
  const listItemsByListId = new Map();
  listItemsCollection.forEach((item) => {
    const items = listItemsByListId.get(item.listId) ?? [];
    items.push(item);
    listItemsByListId.set(item.listId, items);
  });

  return listsCollection.map((list) => {
    const creator = canonicalUsersById.get(list.createdByUserId);
    const news = toArray(listItemsByListId.get(list._id))
      .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
      .map((item) => canonicalFeedsById.get(item.feedId))
      .filter(Boolean)
      .map(adaptCanonicalFeedToMockNews);

    return {
      id: list._id,
      routeId: list._id,
      name: list.name,
      description: list.description,
      visibility: list.visibility,
      createdBy: {
        handle: creator?.handle ?? "",
        isCurrentUser: creator?.handle === "@tu_redaccion",
      },
      news,
    };
  });
}

export function listCanonicalFollowingForHandle(handle) {
  const follower = canonicalUsersByHandle.get(normalizeCanonicalHandle(handle));
  if (!follower) return [];

  return followsCollection
    .filter((follow) => follow.followerId === follower._id && follow.status === "active")
    .map((follow) => canonicalUsersById.get(follow.followingId))
    .filter(Boolean);
}

export function listCanonicalNotifications() {
  return notificationsCollection.map((notification) => ({
    id: notification._id,
    type: notification.type,
    source: notification.source,
    eventText: notification.eventText,
    recipientId: notification.recipientId,
    actorId: notification.actorId,
  }));
}
