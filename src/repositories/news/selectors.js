import { NEWS_DATASET, NEWS_REFERENCE_DATE } from "../../mockData/feed/news";
import { hydrateNews } from "./hydration";
import { resolveNewsDateOffset, shiftNewsDates } from "./normalizers";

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

  return NEWS_DATASET.map((news, index) =>
    hydrateNews(shiftNewsDates(news, offsetMs), {
      index,
      referenceTime: referenceDate,
    })
  );
}
