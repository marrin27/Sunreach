/**
 * Post pagination defaults.
 *
 * Kept next to the post pagination barrel so post surfaces keep their own
 * limits while the generic cursor helpers live in `@/api/pagination`.
 */
import { PAGE_LIMITS, PREFETCH_ROOT_MARGIN } from "@/config/pagination.config";

export const DEFAULT_POST_PAGE_LIMIT = PAGE_LIMITS.posts;
export const DEFAULT_COMMENT_PAGE_LIMIT = PAGE_LIMITS.comments;
export const DEFAULT_REPLY_PAGE_LIMIT = PAGE_LIMITS.replies;
export const DEFAULT_PREFETCH_ROOT_MARGIN = PREFETCH_ROOT_MARGIN;