import { buildMockPosts } from "./feedRepository";
import { getOpinionById } from "./opinionRepository";
import { LISTS_OVERVIEW } from "./listRepository";

export function findFeedPostById(postId, extraPosts = []) {
  const posts = [...buildMockPosts(), ...extraPosts];

  for (const post of posts) {
    if (String(post.id) === String(postId)) return post;

    const pageMatch = (post.pages ?? []).find((page) => String(page.id) === String(postId));
    if (pageMatch) return pageMatch;
  }

  for (const list of LISTS_OVERVIEW) {
    const match = (list.posts ?? []).find((post) => String(post.id) === String(postId));
    if (match) return match;
  }

  return null;
}

export function resolveOpinionEntity(opinionId, fallbackOpinion) {
  return getOpinionById(opinionId) ?? fallbackOpinion ?? null;
}
