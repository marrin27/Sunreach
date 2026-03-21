import { hydrateCommentThread, hydratePostCollection } from "../utils/hydration";
import { normalizePostShape } from "../utils/normalizers";
import { hydrateProfileEntry } from "../profileRepository";
import { buildPostReputation } from "./normalizers";

export function hydratePost(post, { index = 0, referenceTime } = {}) {
  return {
    ...normalizePostShape(post),
    routeId: String(post.routeId ?? post.id),
    reputation: buildPostReputation(post, index, referenceTime),
    ...hydrateProfileEntry(post),
    comments: hydrateCommentThread(post.comments, hydrateProfileEntry),
    pages: Array.isArray(post.pages)
      ? hydratePostCollection(post.pages, hydrateProfileEntry).map((page, pageIndex) => ({
          ...page,
          ...normalizePostShape(page),
          routeId: String(page.routeId ?? page.id),
          reputation: buildPostReputation(page, pageIndex, referenceTime),
          comments: hydrateCommentThread(page.comments, hydrateProfileEntry),
        }))
      : [],
  };
}
