import { CURRENT_PROFILE_HANDLE } from "../../../../shared/domain/profiles";
import { getProfileByHandle } from "../../../../shared/repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../../shared/repositories/profile/normalizers";
import {
  buildForumRules,
  getEligibleAdminReplacement,
  normalizeForumId,
  nowIso,
} from "./helpers";
import { MAX_FORUM_RULES } from "../../../../interfaces/Forums/forums.constants.js";
import {
  FOROS_BY_TAB,
  FOROS_INDEX,
  FORUM_ROLE,
  FORUM_MEMBER_LIMIT,
} from "./seed";
import {
  canCreateOrJoinMoreForums,
  getForoById,
  getForumRoleForHandle,
} from "./selectors";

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
