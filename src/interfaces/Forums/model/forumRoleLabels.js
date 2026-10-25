import { FORUM_ROLE } from "@/features/forums/repositories";

/**
 * Legacy role mapping for backward compatibility.
 * @deprecated Prefer using FORUM_ROLE constants directly.
 */
const ROLE_LABEL_KEY_BY_ROLE = {
  [FORUM_ROLE.ADMIN]: "forums.roles.admin",
  [FORUM_ROLE.MODERATOR]: "forums.roles.moderator",
  [FORUM_ROLE.MEMBER]: "forums.roles.member",
};

const ROLE_FALLBACK_BY_ROLE = {
  [FORUM_ROLE.ADMIN]: "Admin",
  [FORUM_ROLE.MODERATOR]: "Moderador",
  [FORUM_ROLE.MEMBER]: "Miembro",
};

/**
 * Normalizes role ids from repository data, route params, or legacy plural ids.
 * Accepts plural forms ("moderators", "members") for backward compatibility.
 * @deprecated Plural forms are legacy and may be removed in future. TODO: remove plural support once all sources use canonical FORUM_ROLE values.
 * Canonical source of truth for roles: selectors/helpers (getForumRoleForHandle/getForumMemberRoleMap). Always normalize via this function.
 *
 * @param {string|null|undefined} role Candidate role value.
 * @returns {string|null} Canonical `FORUM_ROLE` value or null when unknown.
 */
export const normalizeForumRole = (role) => {
  if (!role) return null;
  if (role === FORUM_ROLE.ADMIN || role === FORUM_ROLE.MODERATOR || role === FORUM_ROLE.MEMBER) {
    return role;
  }
  const normalized = String(role).trim().toLowerCase();
  if (normalized === FORUM_ROLE.ADMIN) return FORUM_ROLE.ADMIN;
  if (normalized === FORUM_ROLE.MODERATOR || normalized === "moderators") return FORUM_ROLE.MODERATOR;
  if (normalized === FORUM_ROLE.MEMBER || normalized === "members") return FORUM_ROLE.MEMBER;
  return null;
};

/**
 * Returns the localized label for a forum role.
 *
 * @param {string|null|undefined} role Candidate role value.
 * @param {Function} t Translation function.
 * @returns {string|null} Localized role label, or null for unknown roles.
 */
export const getForumRoleLabel = (role, t) => {
  const normalizedRole = normalizeForumRole(role);
  if (!normalizedRole) {
    return null;
  }

  return t(
    ROLE_LABEL_KEY_BY_ROLE[normalizedRole],
    {},
    ROLE_FALLBACK_BY_ROLE[normalizedRole]
  );
};
