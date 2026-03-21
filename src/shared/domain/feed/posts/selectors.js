import { createPostsDataset } from "./dataset";
import { hydratePost } from "./hydration";
import { createRelativePostDates } from "./normalizers";

export function buildMockPosts(referenceDate = Date.now()) {
  const referenceTime =
    typeof referenceDate === "number" ? referenceDate : new Date(referenceDate).getTime();
  const { hoursAgo } = createRelativePostDates(referenceTime);

  return createPostsDataset(referenceDate).map((post, index) =>
    hydratePost(post, { index, hoursAgo })
  );
}
