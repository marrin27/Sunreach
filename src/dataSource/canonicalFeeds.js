import feedsCollection from "@collections/posts.json";
import commentsCollection from "@collections/feed_comments.json";
import { getUserIdentity } from "./canonicalUsers";
import { computeFeedStatsFields } from "./feedStatsFields";
import { toArray } from "./collectionUtils";

export const canonicalFeedsById = new Map(feedsCollection.map((post) => [post._id, post]));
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

export function adaptCanonicalFeedToMockNews(post = {}) {
  const rootComments = commentsCollection
    .filter((comment) => comment.feedId === post._id && comment.parentComment === null)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const attachments = {
    links: toArray(post.attachments?.links),
    media: toArray(post.attachments?.media),
  };

  return {
    ...post,
    id: post.publicId ?? post._id ?? "",
    publicId: post.publicId,
    type: post.type,
    ...getUserIdentity(post.authorId),
    authorId: post.authorId ?? "",
    newsedAt: post.publishedAt ?? post.createdAt ?? null,
    publishedAt: post.publishedAt ?? post.createdAt ?? null,
    tone: post.newsData?.tone ?? "",
    text: post.text ?? "",
    media: attachments.media[0]?.url ?? null,
    attachments,
    stats: computeFeedStatsFields(post.stats),
    comments: rootComments.map(adaptCanonicalCommentToMockComment),
  };
}

export function listCanonicalNews({ limit, authorId } = {}) {
  const news = feedsCollection
    .filter((post) => post.type === "news")
    .filter((post) => !authorId || post.authorId === authorId)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .map(adaptCanonicalFeedToMockNews);

  return typeof limit === "number" ? news.slice(0, limit) : news;
}