import { hydrateCommentThread, hydrateNewsCollection } from "@/contracts/hydration";
import { normalizeNewsShape } from "@/contracts/normalizers";
import { isMockApiMode } from "@/api/httpClient";
import { hydrateUserEntry } from "../../../user/repositories/selectors";
import { getUserIdentity } from "@/dataSource/canonicalUsers";

/**
 * Resolves post author display identity for mock-mode hydration only.
 *
 * In mock mode, posts may reference authors by id and rely on canonical users
 * for display fields. In real mode, author identity must come exclusively from
 * the backend payload (PostItem.author / item.author) mapped upstream; no
 * canonical fallback is applied.
 *
 * @param {Object} news - Raw or normalized news record.
 * @returns {Object} Identity fields for the post author (mock mode only).
 */
function resolveMockPostAuthorIdentity(news) {
  if (!isMockApiMode()) {
    return {};
  }

  const authorId = news?.authorId;
  if (!authorId) {
    return {};
  }

  const identity = getUserIdentity(authorId);
  return Object.fromEntries(
    Object.entries(identity).filter(
      ([, value]) => value !== null && value !== undefined && String(value).trim() !== ""
    )
  );
}

/**
 * Hydrates one news record into the canonical post shape.
 *
 * In real mode, post and page author identity is preserved from the normalized
 * payload without canonical resolution. Comment thread hydration keeps its
 * current behavior (comments remain out of Paso 2 scope until B-1).
 *
 * @param {Object} news - Raw news record.
 * @returns {Object} Hydrated news record.
 */
export function hydrateNews(news) {
  const mockMode = isMockApiMode();

  return {
    ...normalizeNewsShape(news),
    routeId: String(news.routeId ?? news.id),
    ...resolveMockPostAuthorIdentity(news),
    comments: hydrateCommentThread(news.comments, hydrateUserEntry),
    pages: Array.isArray(news.pages)
      ? (mockMode ? hydrateNewsCollection(news.pages, hydrateUserEntry) : news.pages).map((page) => ({
          ...page,
          ...normalizeNewsShape(page),
          routeId: String(page.routeId ?? page.id),
          ...resolveMockPostAuthorIdentity(page),
          comments: hydrateCommentThread(page.comments, hydrateUserEntry),
        }))
      : [],
  };
}
