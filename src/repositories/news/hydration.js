import { hydrateCommentThread, hydrateNewsCollection } from "../shared/hydration";
import { normalizeNewsShape } from "../shared/normalizers";
import { hydrateProfileEntry } from "../profile/selectors";
import { buildNewsReputation } from "./normalizers";

export function hydrateNews(news, { index = 0, referenceTime } = {}) {
  return {
    ...normalizeNewsShape(news),
    routeId: String(news.routeId ?? news.id),
    reputation: buildNewsReputation(news, index, referenceTime),
    ...hydrateProfileEntry(news),
    comments: hydrateCommentThread(news.comments, hydrateProfileEntry),
    pages: Array.isArray(news.pages)
      ? hydrateNewsCollection(news.pages, hydrateProfileEntry).map((page, pageIndex) => ({
          ...page,
          ...normalizeNewsShape(page),
          routeId: String(page.routeId ?? page.id),
          reputation: buildNewsReputation(page, pageIndex, referenceTime),
          comments: hydrateCommentThread(page.comments, hydrateProfileEntry),
        }))
      : [],
  };
}
