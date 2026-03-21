import {
  AMA_COMMENT_BLUEPRINTS,
  OPINION_COMMENT_BLUEPRINTS,
  POLL_COMMENT_BLUEPRINTS,
} from "../opinionComments";
import { hydrateCommentThread } from "../../../repositories/utils/hydration";
import { normalizeCommentShape } from "../../../repositories/utils/normalizers";
import { getProfileByHandle, hydrateProfileEntry } from "../../../repositories/profileRepository";
import {
  resolveAmaQuestions,
  resolveOpinionConclusions,
  resolveOpinionPositions,
} from "./normalizers";

const hydrateOpinionReply = (reply) =>
  normalizeCommentShape({
    ...reply,
    ...hydrateProfileEntry(reply),
    replies: hydrateCommentThread(reply.replies, hydrateProfileEntry),
  });

const hydrateOpinionComment = (comment) =>
  normalizeCommentShape({
    ...comment,
    ...hydrateProfileEntry(comment),
    replies: hydrateCommentThread(comment.replies, hydrateProfileEntry),
  });

const buildHydratedCommentGroup = (blueprints, opinionId) =>
  blueprints.map((comment) => ({
    ...hydrateOpinionComment(comment),
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...hydrateOpinionReply(reply),
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

export function hydrateOpinion(opinion = {}) {
  const createdByProfile = getProfileByHandle(opinion.createdBy);
  const baseEngagement = Math.max(8, Math.round((opinion.participantCount ?? 0) / 6));
  const views = Math.max(120, Math.round(baseEngagement * 22));
  const hasPoll = Array.isArray(opinion.poll?.options) && opinion.poll.options.length > 0;
  const isAma = opinion.format === "ama";
  const isDefaultFormat = opinion.format === "default";

  return {
    ...opinion,
    routeId: String(opinion.routeId ?? opinion.id),
    createdBy: createdByProfile,
    positions: resolveOpinionPositions(opinion, { hasPoll, isAma, isDefaultFormat }),
    conclusions: resolveOpinionConclusions(opinion, { hasPoll, isAma, isDefaultFormat }),
    amaQuestions: resolveAmaQuestions(opinion, isAma),
    comments:
      Array.isArray(opinion.comments) && opinion.comments.length
        ? opinion.comments
        : hasPoll
          ? buildHydratedCommentGroup(POLL_COMMENT_BLUEPRINTS, opinion.id)
          : isAma
            ? buildHydratedCommentGroup(AMA_COMMENT_BLUEPRINTS, opinion.id)
            : buildHydratedCommentGroup(OPINION_COMMENT_BLUEPRINTS, opinion.id),
    stats: {
      replies: Math.max(4, Math.round(baseEngagement / 2)),
      retweets: Math.max(2, Math.round(baseEngagement / 3)),
      likes: Math.max(6, Math.round(baseEngagement * 1.6)),
      dislikes: Math.max(1, Math.round(baseEngagement / 8)),
      views,
    },
  };
}
