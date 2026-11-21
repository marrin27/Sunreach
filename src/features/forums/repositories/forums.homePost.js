import { getInitials } from "@/utils/text";

/**
 * Builds the Forums slice shown in the Home post from the backend forums.
 *
 * @param {Object} config - Home post build config.
 * @param {Array<Object>} config.forums - Forums the user belongs to.
 * @param {string|null} [config.activeForumPostId=null] - Optional forum id filter.
 * @returns {Object} Home post data for Forums:
 *   - forumsHomeForums: joined forums
 *   - activeForumPost: active forum record or null
 *   - postForumItems: compact selector records
 */
export function buildForumHomePostData({ forums = [], activeForumPostId = null }) {
  const activeForumPost = activeForumPostId
    ? forums.find((forum) => forum.id === activeForumPostId) ?? null
    : null;

  const postForumItems = forums.map((forum) => ({
    id: forum.id,
    displayName: forum.title,
    initials: getInitials(forum.title),
    avatarUrl: forum.bannerUrl,
  }));

  return {
    forumsHomeForums: forums,
    activeForumPost,
    postForumItems,
  };
}
