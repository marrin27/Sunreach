import { POSTS_DATASET, POSTS_REFERENCE_DATE } from "../../domain/feed/posts";
import { hydratePost } from "./hydration";
import { resolvePostDateOffset, shiftPostDates } from "./normalizers";

export function buildMockPosts(referenceDate = POSTS_REFERENCE_DATE) {
  const offsetMs = resolvePostDateOffset(referenceDate);

  return POSTS_DATASET.map((post, index) =>
    hydratePost(shiftPostDates(post, offsetMs), {
      index,
      referenceTime: referenceDate,
    })
  );
}
