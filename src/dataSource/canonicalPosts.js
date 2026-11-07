import postsCollection from "@collections/posts.json";
import commentsCollection from "@collections/post_comments.json";
import forumsCollection from "@collections/forums.json";
import usersCollection from "@collections/users.json";
import { canonicalUsersById, getUserIdentity, normalizeCanonicalHandle } from "./canonicalUsers";
import { computePostStatsFields } from "./postStatsFields";
import { toArray } from "./collectionUtils";
import { isPublicPost } from "@/features/posts/model/postVisibility";

export const canonicalPostsById = new Map(postsCollection.map((post) => [post._id, post]));
const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));
const usersById = new Map(usersCollection.map((user) => [user._id, user]));
export const canonicalCommentsById = new Map(
  commentsCollection.map((comment) => [comment._id, comment])
);

function getCommentsByParent(parentComment) {
  return commentsCollection
    .filter((comment) => comment.parentComment === parentComment)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function adaptCanonicalCommentToMockComment(comment = {}) {
  const { createdAt: _createdAt, publishedAt: _publishedAt, ...safeComment } = comment;
  return {
    ...safeComment,
    id: comment._id ?? "",
    ...getUserIdentity(comment.authorId),
    publishedAt: comment.publishedAt ?? null,
    updatedAt: comment.updatedAt ?? null,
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

export function getCanonicalPostById(postId) {
  return canonicalPostsById.get(postId) ?? null;
}

/**
 * Checks whether a post's owner can be resolved by the backend.
 *
 * User containers require an active user. Forum containers are left unchanged
 * because the backend's forum-owner activity rule is not established here.
 *
 * @param {Object} [post={}] - Raw or adapted canonical post.
 * @returns {boolean} Whether the owner is active or has no known inactive state.
 */
export function isOwnerActive(post = {}) {
  if (post.container?.type !== "user") return true;
  return usersById.get(post.container.id)?.isActive !== false;
}

function enrichPostContainer(post) {
  const container = post.container;
  if (!container) return { container: null, forum: null };

  if (container.type === "user") {
    const owner = canonicalUsersById.get(container.id);
    const routeId = owner?.handle ? normalizeCanonicalHandle(owner.handle) : null;
    return {
      container: {
        ...container,
        ...(routeId ? { routeId } : {}),
      },
      forum: null,
    };
  }

  if (container.type === "forum") {
    const forum = forumsById.get(container.id);
    return {
      container: {
        ...container,
        ...(forum?.routeSlug ? { routeId: forum.routeSlug } : {}),
      },
      forum: forum
        ? {
            id: forum._id,
            routeId: forum.routeSlug,
            routeSlug: forum.routeSlug,
            title: forum.title,
          }
        : null,
    };
  }

  return { container, forum: null };
}

export function adaptCanonicalPostToMockNews(post = {}) {
  const rootComments = commentsCollection
    .filter((comment) => comment.postId === post._id && comment.parentComment === null)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const attachments = {
    links: toArray(post.attachments?.links),
    media: toArray(post.attachments?.media),
  };
  const { container, forum } = enrichPostContainer(post);

  return {
    ...post,
    container,
    ...(forum ? { forum } : {}),
    id: post.publicId ?? post._id ?? "",
    publicId: post.publicId,
    type: post.type,
    ...getUserIdentity(post.authorId),
    authorId: post.authorId ?? "",
    publishedAt: post.publishedAt ?? null,
    updatedAt: post.updatedAt ?? null,
    tone: post.newsData?.tone ?? "",
    text: post.text ?? "",
    media: attachments.media[0] ?? null,
    attachments,
    stats: computePostStatsFields(post.stats),
    comments: rootComments.map(adaptCanonicalCommentToMockComment),
  };
}

export function listCanonicalNews({ limit, authorId } = {}) {
  const news = postsCollection
    .filter((post) => post.type === "news")
    .filter(isPublicPost)
    .filter(isOwnerActive)
    .filter((post) => !authorId || post.authorId === authorId)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .map(adaptCanonicalPostToMockNews);

  return typeof limit === "number" ? news.slice(0, limit) : news;
}