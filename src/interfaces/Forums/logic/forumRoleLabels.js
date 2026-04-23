import { FORUM_ROLE } from "../../../features/forums/repositories/forum";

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
