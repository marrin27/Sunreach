import { hydrateCommentThread, hydratePostCollection } from "../../../repositories/utils/hydration";
import { normalizePostShape } from "../../../repositories/utils/normalizers";
import { hydrateProfileEntry } from "../../../repositories/profileRepository";
import { buildPostReputation } from "./normalizers";

export function hydratePost(post, { index = 0, hoursAgo } = {}) {
  return {
    ...normalizePostShape(post),
    routeId: String(post.routeId ?? post.id),
    reputation: buildPostReputation(post, index, hoursAgo),
    ...hydrateProfileEntry(post),
    comments: hydrateCommentThread(post.comments, hydrateProfileEntry),
    pages: Array.isArray(post.pages)
      ? hydratePostCollection(post.pages, hydrateProfileEntry).map((page, pageIndex) => ({
          ...page,
          ...normalizePostShape(page),
          routeId: String(page.routeId ?? page.id),
          reputation: buildPostReputation(page, pageIndex, hoursAgo),
          comments: hydrateCommentThread(page.comments, hydrateProfileEntry),
        }))
      : [],
  };
}
