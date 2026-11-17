import { normalizeNewsStats } from "@/contracts/normalizers";
import { isMockApiMode } from "@/api/httpClient";
import { hydrateUserEntry } from "../../../user/repositories/selectors";
import {
  resolveAmaQuestions,
  resolveOpinionConclusions,
  resolveOpinionPositions,
} from "./normalizers";

/**
 * Hydrates one opinion into the canonical opinion post shape.
 *
 * In mock mode, `createdBy` may be a handle resolved via canonical users. In
 * real mode, author/creator identity must come from the backend payload without
 * canonical fallback; the creator value is preserved as provided.
 *
 * @param {Object} [opinion={}] - Raw opinion record.
 * @returns {Object} Hydrated opinion record.
 */
export function hydrateOpinion(opinion = {}) {
  const createdByValue = opinion.createdBy;
  const createdByUser =
    isMockApiMode() && typeof createdByValue === "string"
      ? hydrateUserEntry({ handle: createdByValue })
      : createdByValue;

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
    comments: Array.isArray(opinion.comments) ? opinion.comments : [],
    stats: normalizeNewsStats({
      replies: Math.max(4, Math.round(baseEngagement / 2)),
      retweets: Math.max(2, Math.round(baseEngagement / 3)),
      likes: Math.max(6, Math.round(baseEngagement * 1.6)),
      dislikes: Math.max(1, Math.round(baseEngagement / 8)),
      views,
    }),
  };
}
