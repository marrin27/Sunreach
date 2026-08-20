import { getFeedAuthorInitials } from "@/components/feeds/shared/avatar/renderFeedAvatar";


/**
 * Builds fallback initials from a display name or handle.
 *
 * @param {string} displayName Profile display name.
 * @param {string} handle Profile handle.
 * @returns {string} Up to two uppercase initials.
 */
export const buildInitials = (displayName, handle) => getFeedAuthorInitials(displayName, handle);
