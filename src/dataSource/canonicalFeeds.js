import feedsCollection from "@docs/mongodb-model/collections/feeds.json";
import commentsCollection from "@docs/mongodb-model/collections/feed_comments.json";
import { getUserIdentity } from "./canonicalUsers";
import { computeFeedStatsFields } from "./feedStatsFields";
import { toArray } from "./collectionUtils";

export const canonicalFeedsById = new Map(feedsCollection.map((feed) => [feed._id, feed]));
export const canonicalCommentsById = new Map(
  commentsCollection.map((comment) => [comment._id, comment])
);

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
    stats: computeFeedStatsFields(feed.stats),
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