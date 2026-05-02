import { NEWS_DATASET, NEWS_REFERENCE_DATE } from "../../mockData/feed/news";
import { hydrateNews } from "./hydration";
import { resolveNewsDateOffset, shiftNewsDates } from "./normalizers";

export function buildMockNews(referenceDate = NEWS_REFERENCE_DATE) {
  const offsetMs = resolveNewsDateOffset(referenceDate);

  return NEWS_DATASET.map((news, index) =>
    hydrateNews(shiftNewsDates(news, offsetMs), {
      index,
      referenceTime: referenceDate,
    })
  );
}
