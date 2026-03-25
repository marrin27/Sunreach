// Resolución transversal de entidades del feed a partir de repositorios de dominio.
import { buildMockNews } from "./news/selectors";
import { getOpinionById } from "./opinion/selectors";
import { getListsOverview } from "./listRepository";
import { getNotificationNews } from "./notificationRepository";
import { getForoNewsItems, getForoOpinionItems, getForosForTab } from "./forum";

function findNewsById(newsId) {
  if (!newsId) return null;

  const newsCollection = [...buildMockNews(), ...getNotificationNews()];

  for (const news of newsCollection) {
    if (String(news.id) === String(newsId)) return news;

    const pageMatch = (news.pages ?? []).find(
      (page) => String(page.id) === String(newsId)
    );

    if (pageMatch) return pageMatch;
  }

  for (const list of getListsOverview()) {
    const match = (list.news ?? []).find(
      (item) => String(item.id) === String(newsId)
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

  if (type === "news") {
    return findNewsById(id);
  }

  if (type === "opinion") {
    return getOpinionById(id) ?? findForumOpinionGroupById(id);
  }

  if (type === "news") {
    return findNewsById(id) ?? findForumNewsGroupById(id);
  }

  return null;
}
