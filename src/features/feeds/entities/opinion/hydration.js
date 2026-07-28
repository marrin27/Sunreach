import {
  AMA_COMMENT_BLUEPRINTS,
  OPINION_COMMENT_BLUEPRINTS,
  POLL_COMMENT_BLUEPRINTS,
} from "../../../../mockData/feed/opinionComments";
import { hydrateCommentThread } from "../../../../contracts/hydration";
import { normalizeCommentShape, normalizeNewsStats } from "../../../../contracts/normalizers";
import { getUserByHandle, hydrateUserEntry } from "../../../user/repositories/selectors";
import {
  resolveAmaQuestions,
  resolveOpinionConclusions,
  resolveOpinionPositions,
} from "./normalizers";

/**
 * Hydrates an opinion reply into the shared comment contract.
 *
 * @param {Object} reply - Raw reply blueprint.
 * @returns {Object} Hydrated reply comment.
 */
const hydrateOpinionReply = (reply) =>
  normalizeCommentShape({
    ...reply,
    ...hydrateUserEntry(reply),
    replies: hydrateCommentThread(reply.replies, hydrateUserEntry),
  });

/**
 * Hydrates an opinion comment into the shared comment contract.
 *
 * @param {Object} comment - Raw comment blueprint.
 * @returns {Object} Hydrated top-level comment.
 */
const hydrateOpinionComment = (comment) =>
  normalizeCommentShape({
    ...comment,
    ...hydrateUserEntry(comment),
    replies: hydrateCommentThread(comment.replies, hydrateUserEntry),
  });

/**
 * Builds deterministic comment ids for opinion comment blueprints.
 *
 * @param {Array<Object>} blueprints - Comment blueprints.
 * @param {string} opinionId - Opinion id used as id prefix.
 * @returns {Array<Object>} Hydrated comments with opinion-scoped ids.
 */
const buildHydratedCommentGroup = (blueprints, opinionId) =>
  blueprints.map((comment) => ({
    ...hydrateOpinionComment(comment),
    id: `${opinionId}-${comment.id}`,
    replies: (comment.replies ?? []).map((reply) => ({
      ...hydrateOpinionReply(reply),
      id: `${opinionId}-${comment.id}-${reply.id}`,
    })),
  }));

/**
 * Hydrates one opinion into the canonical opinion feed shape.
 *
 * Opinion formats share a base record but differ in positions, conclusions, AMA
 * questions, poll comments, and synthetic engagement stats.
 *
 * @param {Object} [opinion={}] - Raw opinion record.
 * @returns {Object} Hydrated opinion record.
 */
export function hydrateOpinion(opinion = {}) {
  const createdByUser = hydrateUserEntry({ handle: opinion.createdBy });
  const baseEngagement = Math.max(8, Math.round((opinion.participantCount ?? 0) / 6));
  const views = Math.max(120, Math.round(baseEngagement * 22));
  const hasPoll = Array.isArray(opinion.poll?.options) && opinion.poll.options.length > 0;
  const isAma = opinion.format === "ama";
  const isDefaultFormat = opinion.format === "default";

  return {
    ...opinion,
    routeId: String(opinion.routeId ?? opinion.id),
    createdBy: createdByUser,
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
    stats: normalizeNewsStats({
      replies: Math.max(4, Math.round(baseEngagement / 2)),
      retweets: Math.max(2, Math.round(baseEngagement / 3)),
      likes: Math.max(6, Math.round(baseEngagement * 1.6)),
      dislikes: Math.max(1, Math.round(baseEngagement / 8)),
      views,
    }),
  };
}
