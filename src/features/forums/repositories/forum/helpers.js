import { formatRelativeTime } from "../../../../shared/utils/date";
import { getProfileByHandle } from "../../../../shared/repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../../shared/repositories/profile/normalizers";
<<<<<<< HEAD
import { buildRouteTextToken } from "../../../../platform/next/navigation/routeText";
=======
import { buildRouteTextToken } from "../../../../app/next/navigation/routeText";
>>>>>>> improving_ui

export const nowIso = () => new Date().toISOString();

export const buildForumRules = ({ forumTitle, maxForumRules }) => {
  const normalizedTitle = forumTitle ?? "el foro";
  return [
    `Publica contenido verificable y relacionado con ${normalizedTitle.toLowerCase()}.`,
    "Usa un lenguaje respetuoso en opiniones y respuestas.",
    "Evita duplicados; añade contexto nuevo antes de publicar.",
    "No compartas datos personales ni información sensible.",
    "Incluye fuentes cuando afirmes cifras o hechos relevantes.",
    "No utilices títulos engañosos ni fuera de contexto.",
    "Señala claramente cuando una publicación sea actualización de otra.",
  ].slice(0, maxForumRules);
};

export const hydrateForumMember = (member) => ({
  ...member,
  profile: getProfileByHandle(member.handle),
});

export const getForumMemberRoleMap = (forum, fallbackRole) => {
  const roleMap = new Map();
  (forum?.members ?? []).forEach((member) => {
    const normalizedHandle = normalizeProfileHandle(member.handle);
    if (!normalizedHandle || roleMap.has(normalizedHandle)) {
      return;
    }
    roleMap.set(normalizedHandle, member.role ?? fallbackRole);
  });
  return roleMap;
};

export const annotateCommentWithRole = (comment, roleMap) => {
  const normalizedHandle = normalizeProfileHandle(comment?.handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...comment,
    authorForumRole,
    replies: (comment?.replies ?? []).map((reply) => annotateCommentWithRole(reply, roleMap)),
  };
};

export const annotateNewsWithRole = (news, roleMap) => {
  const normalizedHandle = normalizeProfileHandle(news?.handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...news,
    authorForumRole,
    comments: (news?.comments ?? []).map((comment) => annotateCommentWithRole(comment, roleMap)),
  };
};

export const annotateOpinionWithRole = (opinion, roleMap) => {
  const handle = opinion?.createdBy?.handle ?? opinion?.handle;
  const normalizedHandle = normalizeProfileHandle(handle);
  const authorForumRole = normalizedHandle ? roleMap.get(normalizedHandle) ?? null : null;
  return {
    ...opinion,
    authorForumRole,
    comments: (opinion?.comments ?? []).map((comment) => annotateCommentWithRole(comment, roleMap)),
  };
};

export const sortByPostedAtDesc = (a, b) =>
  new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();

export const annotateRelativeDate = (postedAt) => formatRelativeTime(postedAt) || "";

export const buildForumRouteId = (title = "") =>
  buildRouteTextToken(title, {
    lowercase: true,
    normalizeDiacritics: true,
    stripInvalidChars: true,
  });

export const normalizeForumId = (title = "") =>
  buildForumRouteId(title).replace(/\+/g, "-");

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
