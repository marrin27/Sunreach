// Capa de acceso a dominio: aísla las consultas de opiniones del dataset mock.
import {
  DEFAULT_OPINION_CONCLUSIONS,
  DEFAULT_OPINION_POSITIONS,
  OPINIONS_DATASET,
} from "../domain/feed/opinions";
import {
  AMA_COMMENT_BLUEPRINTS,
  OPINION_COMMENT_BLUEPRINTS,
  POLL_COMMENT_BLUEPRINTS,
} from "../domain/feed/opinionComments";
import { hydrateCommentThread } from "./utils/hydration";
import { normalizeCommentShape } from "./utils/normalizers";
import {
  getProfileByHandle,
  hydrateProfileEntry,
  normalizeProfileHandle,
} from "./profileRepository";

const hydrateOpinionReply = (reply) => normalizeCommentShape({
  ...reply,
  ...hydrateProfileEntry(reply),
  replies: hydrateCommentThread(reply.replies, hydrateProfileEntry),
});

const hydrateOpinionComment = (comment) => normalizeCommentShape({
  ...comment,
  ...hydrateProfileEntry(comment),
  replies: hydrateCommentThread(comment.replies, hydrateProfileEntry),
});

const buildOpinionComments = (opinionId) =>
  OPINION_COMMENT_BLUEPRINTS.map((comment) => ({
    ...hydrateOpinionComment(comment),
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...hydrateOpinionReply(reply),
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

const buildPollComments = (opinionId) =>
  POLL_COMMENT_BLUEPRINTS.map((comment) => ({
    ...hydrateOpinionComment(comment),
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...hydrateOpinionReply(reply),
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

const buildAmaComments = (opinionId) =>
  AMA_COMMENT_BLUEPRINTS.map((comment) => ({
    ...hydrateOpinionComment(comment),
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...hydrateOpinionReply(reply),
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

const hydrateOpinion = (opinion) => {
  const createdByProfile = getProfileByHandle(opinion.createdBy);
  const baseEngagement = Math.max(8, Math.round((opinion.participantCount ?? 0) / 6));
  const views = Math.max(120, Math.round(baseEngagement * 22));
  const hasPoll = Array.isArray(opinion.poll?.options) && opinion.poll.options.length;
  const isAma = opinion.format === "ama";
  const isDefaultFormat = opinion.format === "default";
  const basePositions =
    !hasPoll &&
    !isAma &&
    !isDefaultFormat &&
    Array.isArray(opinion.positions) &&
    opinion.positions.length
      ? opinion.positions
      : !hasPoll && !isAma && !isDefaultFormat
      ? DEFAULT_OPINION_POSITIONS
      : [];
  const totalSupport = Math.max(0, opinion.participantCount ?? 0);
  const supportBase = basePositions.length
    ? Math.floor(totalSupport / basePositions.length)
    : 0;
  const supportRemainder = basePositions.length
    ? totalSupport % basePositions.length
    : 0;
  const resolvedPositions = basePositions.map((position, index) => ({
    id: position.id ?? `pos-${index + 1}`,
    label: position.label ?? position.name ?? `Postura ${index + 1}`,
    supportCount:
      Number.isFinite(position.supportCount)
        ? position.supportCount
        : supportBase + (index < supportRemainder ? 1 : 0),
  }));
  const resolvedConclusions =
    !hasPoll &&
    !isAma &&
    !isDefaultFormat &&
    Array.isArray(opinion.conclusions) &&
    opinion.conclusions.length
      ? opinion.conclusions.filter(Boolean)
      : !hasPoll && !isAma && !isDefaultFormat
      ? DEFAULT_OPINION_CONCLUSIONS
      : [];
  const resolvedAmaQuestions =
    isAma && Array.isArray(opinion.amaQuestions)
      ? opinion.amaQuestions.map((question, index) => {
          const questionId = question?.id ?? `question-${index + 1}`;
          const fullId = questionId.startsWith(`${opinion.id}-`)
            ? questionId
            : `${opinion.id}-${questionId}`;
          return {
            ...question,
            id: fullId,
            answer: question.answer ?? null,
          };
        })
      : [];

  return {
    ...opinion,
    routeId: String(opinion.routeId ?? opinion.id),
    createdBy: createdByProfile,
    positions: resolvedPositions,
    conclusions: resolvedConclusions,
    amaQuestions: resolvedAmaQuestions,
    comments:
      Array.isArray(opinion.comments) && opinion.comments.length
        ? opinion.comments
        : hasPoll
        ? buildPollComments(opinion.id)
        : isAma
        ? buildAmaComments(opinion.id)
        : buildOpinionComments(opinion.id),
    stats: {
      replies: Math.max(4, Math.round(baseEngagement / 2)),
      retweets: Math.max(2, Math.round(baseEngagement / 3)),
      likes: Math.max(6, Math.round(baseEngagement * 1.6)),
      dislikes: Math.max(1, Math.round(baseEngagement / 8)),
      views,
    },
  };
};

const OPINIONS_INDEX = new Map(
  OPINIONS_DATASET.map((opinion) => [opinion.id, hydrateOpinion(opinion)])
);

export function getOpinionsByForumId(forumId) {
  if (!forumId) {
    return [];
  }

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => opinion.forumId === forumId)
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
}

export function getOpinionsByProfileHandle(profileHandle) {
  if (!profileHandle) {
    return [];
  }

  const normalizedHandle = normalizeProfileHandle(profileHandle);

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => {
      const opinionHandle = normalizeProfileHandle(
        opinion.createdBy?.handle,
        opinion.createdBy?.id
      );
      return opinionHandle === normalizedHandle;
    })
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
}

export function getOpinionById(opinionId) {
  if (!opinionId) {
    return null;
  }
  return OPINIONS_INDEX.get(opinionId) ?? null;
}
