import { hydrateNews } from "./hydration";
import { NEWS_REFERENCE_DATE, resolveNewsDateOffset, shiftNewsDates } from "./normalizers";
import { listFeedDocuments, adaptFeedDocumentToUiEntity } from "../../repositories/postDocument.repository.mock";

/**
 * Builds hydrated mock news relative to a reference date.
 *
 * The dataset stores stable source dates. Passing a different reference date
 * shifts every news/comment/page timestamp by the same offset, which keeps
 * relative ordering deterministic in tests and UI fixtures.
 *
 * @param {string|Date} [referenceDate=NEWS_REFERENCE_DATE] - Reference date for shifted news.
 * @returns {Array<Object>} Hydrated news records following the global news contract.
 */
export function buildMockNews(referenceDate = NEWS_REFERENCE_DATE) {
  const offsetMs = resolveNewsDateOffset(referenceDate);
  const newsPosts = listFeedDocuments().filter((post) => post.type === "news");

  return newsPosts.map((post) => {
    const news = adaptFeedDocumentToUiEntity(post);
    return hydrateNews(shiftNewsDates(news, offsetMs));
  });
}
