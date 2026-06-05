import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../repositories/profile/normalizers";
import { isObjectPayload, mutateApiOrMock } from "../../../repositories/shared/apiRepository";
import {
  buildForumRules,
  getEligibleAdminReplacement,
  normalizeForumId,
  nowIso,
} from "./forums.helpers";
import { MAX_FORUM_RULES } from "./forums.constants";
import {
  FOROS_BY_TAB,
  FOROS_INDEX,
  FORUM_ROLE,
  FORUM_MEMBER_LIMIT,
} from "./forums.seed";
import {
  canCreateOrJoinMoreForums,
  getForoById,
  getForumRoleForHandle,
} from "./forums.selectors";

/**
 * Changes the role of a non-admin forum member.
 *
 * Only forum admins can promote members to moderator or demote moderators back
 * to member. Admin ownership changes must go through `transferForumAdmin`.
 *
 * @param {Object} config - Role update config.
 * @param {string} config.forumId - Canonical forum id.
 * @param {string} [config.actorHandle=CURRENT_PROFILE_HANDLE] - Acting profile handle.
 * @param {string} config.targetHandle - Member handle to update.
 * @param {string} config.nextRole - Target role from `FORUM_ROLE`.
 * @returns {Object} Mutation result with `success`, and either `forum` or `reason`.
 */
export const setForumMemberRole = ({
  forumId,
  actorHandle = CURRENT_PROFILE_HANDLE,
  targetHandle,
  nextRole,
} = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const normalizedTarget = normalizeProfileHandle(targetHandle);
  if (!forum || actorRole !== FORUM_ROLE.ADMIN || !normalizedTarget) {
    return { success: false, reason: "forbidden" };
  }

  const member = forum.members.find(
    (entry) => normalizeProfileHandle(entry.handle) === normalizedTarget
  );
  if (
    !member ||
    member.role === FORUM_ROLE.ADMIN ||
    ![FORUM_ROLE.MODERATOR, FORUM_ROLE.MEMBER].includes(nextRole)
  ) {
    return { success: false, reason: "invalid" };
  }

  member.role = nextRole;
  return { success: true, forum };
};

/**
 * Changes a forum member role through the backend or mock repository.
 *
 * @param {Object} payload Role update payload.
 * @returns {Promise<Object>} Mutation result.
 */
export const updateForumMemberRole = (payload = {}) =>
  mutateApiOrMock({
    path: `/forums/${encodeURIComponent(payload.forumId ?? "")}/members/role`,
    payload,
    mockResolver: () => setForumMemberRole(payload),
    validate: isObjectPayload,
    fallbackLabel: "forum member role",
  });

/**
 * Transfers admin ownership to an existing forum moderator.
 *
 * The previous admin is kept in the forum as a moderator so the forum always
 * has exactly one active admin after a successful transfer.
 *
 * @param {Object} config - Transfer config.
 * @param {string} config.forumId - Canonical forum id.
 * @param {string} [config.actorHandle=CURRENT_PROFILE_HANDLE] - Current admin handle.
 * @param {string} config.targetHandle - Moderator handle receiving admin role.
 * @returns {Object} Mutation result with `success`, and either `forum` or `reason`.
 */
export const transferForumAdmin = ({
  forumId,
  actorHandle = CURRENT_PROFILE_HANDLE,
  targetHandle,
} = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const normalizedActor = normalizeProfileHandle(actorHandle);
  const normalizedTarget = normalizeProfileHandle(targetHandle);
  if (!forum || actorRole !== FORUM_ROLE.ADMIN || !normalizedTarget) {
    return { success: false, reason: "forbidden" };
  }

  const actorMember = forum.members.find(
    (entry) => normalizeProfileHandle(entry.handle) === normalizedActor
  );
  const targetMember = forum.members.find(
    (entry) => normalizeProfileHandle(entry.handle) === normalizedTarget
  );
  if (!actorMember || !targetMember || targetMember.role !== FORUM_ROLE.MODERATOR) {
    return { success: false, reason: "invalid" };
  }

  actorMember.role = FORUM_ROLE.MODERATOR;
  targetMember.role = FORUM_ROLE.ADMIN;
  return { success: true, forum };
};

/**
 * Transfers forum admin ownership through the backend or mock repository.
 *
 * @param {Object} payload Transfer payload.
 * @returns {Promise<Object>} Mutation result.
 */
export const transferForumAdminRole = (payload = {}) =>
  mutateApiOrMock({
    path: `/forums/${encodeURIComponent(payload.forumId ?? "")}/admin/transfer`,
    payload,
    mockResolver: () => transferForumAdmin(payload),
    validate: isObjectPayload,
    fallbackLabel: "forum admin transfer",
  });

/**
 * Removes or bans a member from a forum.
 *
 * Admins can moderate moderators and members. Moderators can only moderate
 * regular members, which keeps role hierarchy enforcement inside the repository.
 *
 * @param {Object} config - Moderation config.
 * @param {string} config.forumId - Canonical forum id.
 * @param {string} [config.actorHandle=CURRENT_PROFILE_HANDLE] - Acting profile handle.
 * @param {string} config.targetHandle - Member handle to remove or ban.
 * @param {string} [config.action="expel"] - Use `ban` to persist a banned handle.
 * @returns {Object} Mutation result with `success`, and either `forum` or `reason`.
 */
export const moderateForumMember = ({
  forumId,
  actorHandle = CURRENT_PROFILE_HANDLE,
  targetHandle,
  action = "expel",
} = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const targetRole = getForumRoleForHandle(forumId, targetHandle);
  const normalizedTarget = normalizeProfileHandle(targetHandle);
  if (!forum || !normalizedTarget || ![FORUM_ROLE.ADMIN, FORUM_ROLE.MODERATOR].includes(actorRole)) {
    return { success: false, reason: "forbidden" };
  }
  if (
    !targetRole ||
    targetRole === FORUM_ROLE.ADMIN ||
    actorRole === targetRole ||
    (actorRole === FORUM_ROLE.MODERATOR && targetRole === FORUM_ROLE.MODERATOR)
  ) {
    return { success: false, reason: "invalid-target" };
  }

  forum.members = forum.members.filter(
    (member) => normalizeProfileHandle(member.handle) !== normalizedTarget
  );
  forum.memberCount = Math.max(0, forum.memberCount - 1);
  if (action === "ban") {
    forum.bannedHandles = Array.from(
      new Set([...(forum.bannedHandles ?? []), normalizedTarget])
    );
  }
  return { success: true, forum };
};

/**
 * Moderates a forum member through the backend or mock repository.
 *
 * @param {Object} payload Moderation payload.
 * @returns {Promise<Object>} Mutation result.
 */
export const moderateForumMemberRemote = (payload = {}) =>
  mutateApiOrMock({
    path: `/forums/${encodeURIComponent(payload.forumId ?? "")}/members/moderate`,
    payload,
    mockResolver: () => moderateForumMember(payload),
    validate: isObjectPayload,
    fallbackLabel: "forum member moderation",
  });

/**
 * Joins or leaves a forum for a profile handle.
 *
 * Leaving as admin promotes the best eligible replacement when members remain.
 * Joining enforces the per-profile forum membership limit and banned list.
 *
 * @param {Object} config - Membership toggle config.
 * @param {string} config.forumId - Canonical forum id.
 * @param {string} [config.handle=CURRENT_PROFILE_HANDLE] - Profile handle to toggle.
 * @returns {Object} Mutation result with `success`, status/reason, and optional forum.
 */
export const toggleForumMembership = ({
  forumId,
  handle = CURRENT_PROFILE_HANDLE,
} = {}) => {
  const forum = getForoById(forumId);
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!forum || !normalizedHandle) {
    return { success: false, reason: "invalid" };
  }

  const isBanned = (forum.bannedHandles ?? []).some(
    (entry) => normalizeProfileHandle(entry) === normalizedHandle
  );
  if (isBanned) {
    return { success: false, reason: "banned", forum };
  }

  const isMember = forum.members.some(
    (member) => normalizeProfileHandle(member.handle) === normalizedHandle
  );

  if (isMember) {
    const leavingMember = forum.members.find(
      (member) => normalizeProfileHandle(member.handle) === normalizedHandle
    );
    forum.members = forum.members.filter(
      (member) => normalizeProfileHandle(member.handle) !== normalizedHandle
    );
    forum.memberCount = Math.max(0, forum.memberCount - 1);

    if (leavingMember?.role === FORUM_ROLE.ADMIN && forum.members.length > 0) {
      const replacement = getEligibleAdminReplacement({ forum, forumRole: FORUM_ROLE });
      if (replacement) {
        replacement.role = FORUM_ROLE.ADMIN;
      }
    }

    return { success: true, status: "left", forum };
  }

  if (!canCreateOrJoinMoreForums(normalizedHandle)) {
    return { success: false, reason: "limit", limit: FORUM_MEMBER_LIMIT, forum };
  }

  forum.members = [
    ...forum.members,
    {
      handle: normalizedHandle,
      role: FORUM_ROLE.MEMBER,
      profile: getProfileByHandle(normalizedHandle),
      memberSince: nowIso(),
    },
  ];
  forum.memberCount += 1;
  return { success: true, status: "joined", forum };
};

/**
 * Toggles forum membership through the backend or mock repository.
 *
 * @param {Object} payload Membership payload.
 * @returns {Promise<Object>} Mutation result.
 */
export const toggleForumMembershipRemote = (payload = {}) =>
  mutateApiOrMock({
    path: `/forums/${encodeURIComponent(payload.forumId ?? "")}/membership`,
    payload,
    mockResolver: () => toggleForumMembership(payload),
    validate: isObjectPayload,
    fallbackLabel: "forum membership",
  });

/**
 * Creates a new forum in the simulated backend.
 *
 * The new forum id is derived from the title and made unique with a numeric
 * suffix when needed. The creator is added as the initial admin member.
 *
 * @param {Object} config - Forum creation config.
 * @param {string} config.title - Forum title.
 * @param {string} config.description - Forum description.
 * @param {string} config.bannerUrl - Optional banner image URL.
 * @param {string} config.createdBy - Creator profile handle.
 * @param {Array<string>} [config.rules=[]] - Optional forum rules.
 * @returns {Object|null} Created forum, or null when validation fails.
 */
export const createForum = ({ title, description, bannerUrl, createdBy, rules = [] } = {}) => {
  if (!title || !createdBy) {
    return null;
  }

  if (!canCreateOrJoinMoreForums(createdBy)) {
    return null;
  }

  const normalizedRules = Array.isArray(rules)
    ? rules.map((rule) => rule.trim()).filter(Boolean).slice(0, MAX_FORUM_RULES)
    : buildForumRules({ forumTitle: title, maxForumRules: MAX_FORUM_RULES });

  const createdAt = nowIso();
  const creatorProfile = getProfileByHandle(createdBy);
  const baseForumId = normalizeForumId(title);
  let forumId = baseForumId;
  let suffix = 2;
  while (FOROS_INDEX.has(forumId)) {
    forumId = `${baseForumId}-${suffix}`;
    suffix += 1;
  }

  const forum = {
    id: forumId,
    title,
    description,
    bannerUrl:
      bannerUrl ??
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: `Banner del foro ${title}`,
    createdBy: creatorProfile,
    memberCount: 1,
    discussionCount: 0,
    tabs: ["para-ti", "nacional"],
    rules: normalizedRules,
    members: [
      {
        handle: createdBy,
        role: FORUM_ROLE.ADMIN,
        memberSince: createdAt,
        profile: creatorProfile,
      },
    ],
    bannedHandles: [],
    createdAt,
  };

  FOROS_INDEX.set(forum.id, forum);

  Object.keys(FOROS_BY_TAB).forEach((tabId) => {
    if (forum.tabs.includes(tabId)) {
      FOROS_BY_TAB[tabId] = [forum.id, ...(FOROS_BY_TAB[tabId] ?? [])];
    }
  });

  return forum;
};

/**
 * Creates a forum through the backend or mock repository.
 *
 * @param {Object} payload Forum creation payload.
 * @returns {Promise<Object|null>} Created forum or null.
 */
export const createForumRemote = (payload = {}) =>
  mutateApiOrMock({
    path: "/forums",
    payload,
    mockResolver: () => createForum(payload),
    validate: (value) => value === null || isObjectPayload(value),
    fallbackLabel: "forum creation",
  });

/**
 * Updates admin-editable forum metadata.
 *
 * Only forum admins can update title, description, rules, or banner fields.
 * Rules are normalized and trimmed to the global forum rules limit.
 *
 * @param {Object} config - Forum update config.
 * @param {string} config.forumId - Canonical forum id.
 * @param {string} [config.actorHandle=CURRENT_PROFILE_HANDLE] - Acting profile handle.
 * @param {Object} [config.patch={}] - Partial metadata patch.
 * @returns {Object} Mutation result with `success`, and either `forum` or `reason`.
 */
export const updateForum = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, patch = {} } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  if (!forum || actorRole !== FORUM_ROLE.ADMIN) {
    return { success: false, reason: "forbidden" };
  }

  const nextTitle = typeof patch.title === "string" ? patch.title.trim() : forum.title;
  if (!nextTitle) {
    return { success: false, reason: "validation", field: "title" };
  }

  const nextDescription =
    typeof patch.description === "string" ? patch.description.trim() : forum.description;
  const nextRules = Array.isArray(patch.rules)
    ? patch.rules.map((rule) => rule.trim()).filter(Boolean).slice(0, MAX_FORUM_RULES)
    : forum.rules;

  forum.title = nextTitle;
  forum.description = nextDescription;
  forum.rules = nextRules;
  forum.bannerUrl = patch.bannerUrl ?? forum.bannerUrl;
  forum.bannerAlt = patch.bannerAlt ?? forum.bannerAlt;

  return { success: true, forum };
};

/**
 * Updates a forum through the backend or mock repository.
 *
 * @param {Object} payload Forum update payload.
 * @returns {Promise<Object>} Mutation result.
 */
export const updateForumRemote = (payload = {}) =>
  mutateApiOrMock({
    path: `/forums/${encodeURIComponent(payload.forumId ?? "")}`,
    payload,
    mockResolver: () => updateForum(payload),
    validate: isObjectPayload,
    fallbackLabel: "forum update",
  });
