import { CURRENT_PROFILE_HANDLE, getProfileByHandle } from "../../../shared/repositories/profileRepository";
import { getOpinionsByForumId } from "../../../shared/repositories/opinionRepository";
import {
  annotateOpinionWithRole,
  annotatePostWithRole,
  annotateRelativeDate,
  getForumMemberRoleMap,
  nowIso,
  sortByPostedAtDesc,
} from "./foros.helpers";
import {
  FORO_DRAFT_COMMUNICATIONS,
  FORO_DRAFT_OPINIONS,
  FORO_DRAFT_PUBLICATIONS,
  FORO_NEWS_GROUP_SIZE,
  FORUM_ROLE,
} from "./foros.seed";
import { getForoById, getForumRoleForHandle } from "./foros.selectors";

export const publishForoDraftPublication = ({ forumId, post, forumOnly = false } = {}) => {
  if (!forumId || !post?.id) {
    return null;
  }

  const entry = { ...post, forumId, forumOnly: Boolean(forumOnly) };
  FORO_DRAFT_PUBLICATIONS.unshift(entry);
  return entry;
};

export const publishForoDraftOpinion = ({ forumId, opinion, forumOnly = false } = {}) => {
  if (!forumId || !opinion?.id) {
    return null;
  }

  const entry = { ...opinion, forumId, forumOnly: Boolean(forumOnly) };
  FORO_DRAFT_OPINIONS.unshift(entry);
  return entry;
};

export const getForoOpinions = (forumId) => {
  const forum = getForoById(forumId);
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);
  const baseOpinions = getOpinionsByForumId(forumId);
  const draftOpinions = FORO_DRAFT_OPINIONS.filter((entry) => entry.forumId === forumId);

  return [...draftOpinions, ...baseOpinions]
    .map((opinion) => annotateOpinionWithRole(opinion, roleMap))
    .sort(sortByPostedAtDesc);
};

export const getForoPublications = (forumId) => {
  const forum = getForoById(forumId);
  if (!forum) {
    return [];
  }

  const publicationsIndex = new Map();
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);

  forum.members.forEach((member) => {
    const profile = member.profile ?? getProfileByHandle(member.handle);
    const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];
    timeline.forEach((post) => {
      if (!post?.id || publicationsIndex.has(post.id)) {
        return;
      }
      publicationsIndex.set(
        post.id,
        annotatePostWithRole(
          {
            ...post,
            forumId,
          },
          roleMap
        )
      );
    });
  });

  FORO_DRAFT_PUBLICATIONS.filter((entry) => entry.forumId === forumId).forEach((entry) => {
    if (!entry?.id || publicationsIndex.has(entry.id)) {
      return;
    }
    publicationsIndex.set(entry.id, annotatePostWithRole(entry, roleMap));
  });

  return Array.from(publicationsIndex.values()).sort(sortByPostedAtDesc);
};

const buildForoNewsItems = (forumId, publications = []) => {
  if (!forumId || publications.length === 0) {
    return [];
  }

  const items = [];
  for (let index = 0; index < publications.length; index += FORO_NEWS_GROUP_SIZE) {
    const posts = publications.slice(index, index + FORO_NEWS_GROUP_SIZE);
    if (!posts.length) {
      continue;
    }

    const headline = posts[0]?.text ?? "";
    items.push({
      id: `${forumId}-news-${index + 1}`,
      title: headline,
      posts,
      postCount: posts.length,
      relativeDateLabel: annotateRelativeDate(posts[0]?.postedAt),
      forumOnly: posts.every((post) => post.forumOnly),
    });
  }

  return items;
};

const buildForoOpinionItems = (forumId, opinions = []) => {
  if (!forumId || opinions.length === 0) {
    return [];
  }

  const items = [];
  for (let index = 0; index < opinions.length; index += FORO_NEWS_GROUP_SIZE) {
    const groupedOpinions = opinions.slice(index, index + FORO_NEWS_GROUP_SIZE);
    if (!groupedOpinions.length) {
      continue;
    }

    items.push({
      id: `${forumId}-opinion-${index + 1}`,
      title: groupedOpinions[0]?.context ?? "",
      opinions: groupedOpinions,
      opinionCount: groupedOpinions.length,
      relativeDateLabel: annotateRelativeDate(groupedOpinions[0]?.postedAt),
      forumOnly: groupedOpinions.every((opinion) => opinion.forumOnly),
    });
  }

  return items;
};

export const getForoNewsItems = (forumId) => {
  const publications = getForoPublications(forumId);
  return buildForoNewsItems(forumId, publications);
};

export const getForoOpinionItems = (forumId) => {
  const opinions = getForoOpinions(forumId);
  return buildForoOpinionItems(forumId, opinions);
};

export const publishForoCommunication = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, context } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const author = getProfileByHandle(actorHandle);
  if (!forum || !author || ![FORUM_ROLE.ADMIN, FORUM_ROLE.MODERATOR].includes(actorRole)) {
    return null;
  }

  const entry = {
    id: `${forumId}-communication-${Date.now()}`,
    context: context?.trim() || `Comunicación oficial de ${forum.title}.`,
    postedAt: nowIso(),
    status: "active",
    format: "default",
    createdBy: author,
    displayName: author.displayName,
    handle: author.handle,
    initials: author.initials,
    avatarUrl: author.avatarUrl,
    stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 0 },
    comments: [],
    forumId,
    forumOnly: true,
  };

  FORO_DRAFT_COMMUNICATIONS.unshift(entry);
  return entry;
};

export const getForoCommunicationItems = (forumId) => {
  const forum = getForoById(forumId);
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);
  const entries = FORO_DRAFT_COMMUNICATIONS.filter((entry) => entry.forumId === forumId).map((entry) =>
    annotateOpinionWithRole(entry, roleMap)
  );
  return buildForoOpinionItems(forumId ? `${forumId}-communication` : "", entries);
};

export const reportForumContent = ({
  forumId,
  contentId,
  contentType = "noticia",
  reporterHandle = CURRENT_PROFILE_HANDLE,
} = {}) => {
  if (!forumId || !contentId || !reporterHandle) return { success: false };
  return { success: true, reportId: `${forumId}-${contentType}-${contentId}-${Date.now()}` };
};
