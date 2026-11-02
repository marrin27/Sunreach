import { hydrateNews } from "./hydration";
import { NEWS_REFERENCE_DATE, resolveNewsDateOffset, shiftNewsDates } from "./normalizers";
import { listPostDocuments, adaptPostDocumentToUiEntity } from "../../repositories/postDocument.repository.mock";
import { isPublicPost } from "../../model/postVisibility";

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
  const newsPosts = listPostDocuments().filter((post) => post.type === "news" && isPublicPost(post));

  return newsPosts.map((post) => {
    const news = adaptPostDocumentToUiEntity(post);
    return hydrateNews(shiftNewsDates(news, offsetMs));
  });
}
