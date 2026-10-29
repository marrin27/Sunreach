import { formatRelativeTime } from "@/utils/date";
import { resolveUserByHandle } from "../../user/repositories/selectors";
import { normalizeUserHandle } from "../../user/repositories/normalizers";
import { buildRouteTextToken } from "@/application/routing/textTokens";
import { resolvePublishedAt, toPublishedTimestamp } from "@/contracts/dateResolution";

/**
 * Returns the current timestamp in the backend date contract format.
 *
 * @returns {string} ISO timestamp for newly created forum records.
 */
export const nowIso = () => new Date().toISOString();

/**
 * Centralizes title extraction for grouped forum items.
 * - News use `text` as the group title
 * - Opinions/communications use `context` as the group title
 *
 * @param {Object} item - First item of a group.
 * @param {"news"|"opinion"|"communication"} type - Item type.
 * @returns {string} Group title.
 */
export const getForumGroupTitle = (item, type) => {
  if (!item) return "";
  if (type === "news") {
    return item.text ?? "";
  }
  return item.context ?? "";
};

/**
 * Builds default moderation rules for a new forum.
 *
 * Generated rules are intentionally domain-specific because forum creation can
 * omit custom rules while still needing a realistic, bounded rule set.
 *
 * @param {Object} config - Rule generation config.
 * @param {string} config.forumTitle - Forum title used to personalize the first rule.
 * @param {number} config.maxForumRules - Maximum number of generated rules.
 * @returns {Array<string>} Default rules trimmed to the configured limit.
 */
export const buildForumRules = ({ forumTitle, maxForumRules }) => {
  const normalizedTitle = forumTitle ?? "el forum";
  return [
    `Publish verifiable content related to ${normalizedTitle.toLowerCase()}.`,
    "Use respectful language in opinions and replies.",
    "Avoid duplicates; add new context before publishing.",
    "Do not share personal data or sensitive information.",
    "Include sources when stating figures or relevant facts.",
    "Do not use misleading or out-of-context titles.",
    "Clearly indicate when a post is an update of another.",
  ].slice(0, maxForumRules);
};

/**
 * Attaches the canonical user object to a forum member entry.
 *
 * @param {Object} member - Forum member record containing a user handle.
 * @returns {Object} Member record with a hydrated `user` field.
 */
export const hydrateForumMember = (member) => ({
  ...member,
  user: resolveUserByHandle(member.handle, { allowFallback: true }),
});

/**
 * Builds a normalized handle-to-role map for a forum.
 *
 * The map allows post items, comments, and opinions to display the author's
 * forum role without repeatedly scanning the members list.
 *
 * @param {Object|null} forum - Forum record with a `members` array.
 * @param {string} fallbackRole - Role used when a member entry omits one.
 * @returns {Map<string, string>} Normalized user handle to forum role.
 */
export const getForumMemberRoleMap = (forum, fallbackRole) => {
  const roleMap = new Map();
  (forum?.members ?? []).forEach((member) => {
    const normalizedHandle = normalizeUserHandle(member.handle);
    if (!normalizedHandle || roleMap.has(normalizedHandle)) {
      return;
    }
    roleMap.set(normalizedHandle, member.role ?? fallbackRole);
  });
  return roleMap;
};

/**
 * Adds forum-role metadata to a comment tree.
 *
 * @param {Object} comment - Comment record to annotate.
 * @param {Map<string, string>} roleMap - Normalized handle-to-role map.
 * @returns {Object} Comment with `authorForumRole` on itself and replies.
 */
export const annotateCommentWithRole = (comment, roleMap) => {
  const normalizedHandle = normalizeUserHandle(comment?.handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...comment,
    authorForumRole,
    replies: (comment?.replies ?? []).map((reply) => annotateCommentWithRole(reply, roleMap)),
  };
};

/**
 * Adds forum-role metadata to a news item and its comments.
 *
 * @param {Object} news - News record to annotate.
 * @param {Map<string, string>} roleMap - Normalized handle-to-role map.
 * @returns {Object} News item with `authorForumRole` metadata.
 */
export const annotateNewsWithRole = (news, roleMap) => {
  const normalizedHandle = normalizeUserHandle(news?.handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...news,
    authorForumRole,
    comments: (news?.comments ?? []).map((comment) => annotateCommentWithRole(comment, roleMap)),
  };
};

/**
 * Adds forum-role metadata to an opinion-like item and its comments.
 *
 * Opinions may store the author under `createdBy.handle` or `handle`, so this
 * helper supports both shapes used by the simulated repositories.
 *
 * @param {Object} opinion - Opinion or communication record to annotate.
 * @param {Map<string, string>} roleMap - Normalized handle-to-role map.
 * @returns {Object} Opinion-like item with `authorForumRole` metadata.
 */
export const annotateOpinionWithRole = (opinion, roleMap) => {
  const handle = opinion?.createdBy?.handle ?? opinion?.handle;
  const normalizedHandle = normalizeUserHandle(handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...opinion,
    authorForumRole,
    comments: (opinion?.comments ?? []).map((comment) => annotateCommentWithRole(comment, roleMap)),
  };
};

/**
 * Sort comparator for newest-first post entities.
 *
 * @param {Object} a - First news/opinion-like entity.
 * @param {Object} b - Second news/opinion-like entity.
 * @returns {number} Comparator value for descending date order.
 */
export const sortByPostedAtDesc = (a, b) =>
  toPublishedTimestamp(b) - toPublishedTimestamp(a);

/**
 * Formats an entity or date value as a relative date label.
 *
 * @param {Object|string|number|Date} entryOrDate - Entity with `publishedAt` or a raw date value.
 * @returns {string} Human-readable relative date, or an empty string.
 */
export const annotateRelativeDate = (entryOrDate) =>
  formatRelativeTime(resolvePublishedAt(entryOrDate) ?? entryOrDate) || "";

/**
 * Builds the public route token for a forum title.
 *
 * @param {string} [title=""] - Forum title to convert into a route token.
 * @returns {string} Lowercase route token with normalized diacritics.
 */
export const buildForumRouteId = (title = "") =>
  buildRouteTextToken(title, {
    lowercase: true,
    normalizeDiacritics: true,
    stripInvalidChars: true,
  });

/**
 * Builds the canonical forum id used by newly created forums.
 *
 * @param {string} [title=""] - Forum title to convert into an id.
 * @returns {string} Forum id with plus separators converted to hyphens.
 */
export const normalizeForumId = (title = "") =>
  buildForumRouteId(title).replace(/\+/g, "-");

/**
 * Picks the best member to promote when an admin leaves a forum.
 *
 * Moderators are preferred over regular members, and older memberships win
 * inside each role group to keep transfers deterministic.
 *
 * @param {Object} config - Replacement lookup config.
 * @param {Object} config.forum - Forum record with members.
 * @param {Object<string, string>} config.forumRole - Forum role constants.
 * @returns {Object|null} Member record eligible for admin promotion.
 */
export const getEligibleAdminReplacement = ({ forum, forumRole }) => {
  const members = [...(forum?.members ?? [])];
  const moderators = members
    .filter((member) => member.role === forumRole.MODERATOR)
    .sort((a, b) => new Date(a.memberSince).getTime() - new Date(b.memberSince).getTime());
  if (moderators.length) return moderators[0];
  const regularMembers = members
    .filter((member) => member.role === forumRole.MEMBER)
    .sort((a, b) => new Date(a.memberSince).getTime() - new Date(b.memberSince).getTime());
  return regularMembers[0] ?? null;
};
