import { canonicalUsersById, normalizeCanonicalHandle } from "@/dataSource/canonicalUsers";
import { listCanonicalNotifications } from "@/dataSource/canonicalNotifications";

export { canonicalUsersById } from "@/dataSource/canonicalUsers";
export {
  adaptCanonicalFeedToMockNews,
  getCanonicalCommentById,
  getCanonicalFeedById,
} from "@/dataSource/canonicalPosts";

/**
 * Fixed seed date used to keep notification relative times stable.
 *
 * @type {string}
 */
export const NOTIFICATION_NEWS_SEED_DATE = "2024-10-18T10:15:00.000Z";

/**
 * Notification templates derived from the root collections directory.
 *
 * @type {Array<Object>}
 */
export const NOTIFICATION_TEMPLATES = listCanonicalNotifications();

/**
 * Source handles used to hydrate notification actors from canonical users.
 *
 * @type {Array<string>}
 */
export const NOTIFICATION_SOURCE_HANDLES = [
  ...new Set(
    NOTIFICATION_TEMPLATES.map((notification) =>
      canonicalUsersById.get(notification.actorId)?.handle
    )
      .filter(Boolean)
      .map(normalizeCanonicalHandle)
  ),
];
