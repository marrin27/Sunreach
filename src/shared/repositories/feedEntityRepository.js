// Resolución transversal de entidades del feed a partir de repositorios de dominio.
import { buildMockPosts } from "../api/mocks/posts.mock";
import { getOpinionById } from "../data/opinions";
import { getListsOverview } from "./listRepository";
import { getNotificationPosts } from "./notificationRepository";
import { getForoNewsItems, getForoOpinionItems, getForosForTab } from "./forumRepository";

function findPostById(postId) {
  if (!postId) return null;

  const posts = [...buildMockPosts(), ...getNotificationPosts()];

  for (const post of posts) {
    if (String(post.id) === String(postId)) return post;

    const pageMatch = (post.pages ?? []).find(
      (page) => String(page.id) === String(postId)
    );

    if (pageMatch) return pageMatch;
  }

  for (const list of getListsOverview()) {
    const match = (list.posts ?? []).find(
      (item) => String(item.id) === String(postId)
    );
    if (match) return match;
  }

  return null;
}

function findForumNewsGroupById(newsId) {
  if (!newsId) return null;

  const forumTabs = ["inicio", "mis-foros", "sugeridos"];
  const forumIds = new Set(
    forumTabs
      .flatMap((tabId) => (getForosForTab(tabId) ?? []).map((forum) => forum?.id).filter(Boolean))
  );

  for (const forumId of forumIds) {
    const match = (getForoNewsItems(forumId) ?? []).find((item) => String(item.id) === String(newsId));
    if (match) return match;
  }

  return null;
}

function findForumOpinionGroupById(opinionId) {
  if (!opinionId) return null;

  const forumTabs = ["inicio", "mis-foros", "sugeridos"];
  const forumIds = new Set(
    forumTabs
      .flatMap((tabId) => (getForosForTab(tabId) ?? []).map((forum) => forum?.id).filter(Boolean))
  );

  for (const forumId of forumIds) {
    const match = (getForoOpinionItems(forumId) ?? []).find((item) => String(item.id) === String(opinionId));
    if (match) return match;
  }

  return null;
}

export function resolveFeedEntity(type, id) {
  if (!type || !id) return null;

  if (type === "post") {
    return findPostById(id);
  }

  if (type === "opinion") {
    return getOpinionById(id) ?? findForumOpinionGroupById(id);
  }

  if (type === "news") {
    return findPostById(id) ?? findForumNewsGroupById(id);
  }

  return null;
}
