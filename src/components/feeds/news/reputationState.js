import { formatRelativeTime } from "@/utils/date";
import {
  NEWS_REPUTATION_STATUS,
  DEFAULT_NEWS_REPUTATION_STATUS,
  isCompletedReputationStatus,
  isValidReputationStatus,
} from "@/features/posts/entities/news/reputationStatus";

 const STATUS_CONFIG = {
  [NEWS_REPUTATION_STATUS.VERIFIED]: {
     label: "Verified",
     icon: "fa-solid fa-circle-check",
     description:
       "This news story has been verified by the algorithm and is supported by consistent evidence.",
   },
  [NEWS_REPUTATION_STATUS.PENDING]: {
    label: "Pending verification",
     icon: "fa-solid fa-circle-question",
     description:
      "This news story is currently being verified by the algorithm. Its reliability is pending confirmation",
   },
  [NEWS_REPUTATION_STATUS.DISPUTED]: {
     label: "Disputed",
     icon: "fa-solid fa-circle-exclamation",
     description:
       "This news story lacks solid proof or the available evidence is of low quality.",
   },
  [NEWS_REPUTATION_STATUS.FALSE]: {
     label: "False",
     icon: "fa-solid fa-circle-xmark",
     description:
       "This news story has been debunked by the algorithm after detecting misleading data or fallacies.",
   },
  [NEWS_REPUTATION_STATUS.UNAVAILABLE]: {
    label: "Unavailable",
    icon: "fa-solid fa-circle-minus",
    description:
      "Failed to load the verification result for this news story. Please try again later",
  },
  [NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION]: {
    label: "Misrepresented as opinion",
    icon: "fa-solid fa-triangle-exclamation",
    description: "This story presents itself as objective reporting but functions as opinion content, borrowing news-level credibility without disclosing its subjective framing.",
  },
  [NEWS_REPUTATION_STATUS.DEVELOPING]: {
    label: "Developing",
    icon: "fa-solid fa-arrows-rotate",
    description: "This story describes something that has not happened yet. The available evidence is strong, but it cannot be fully verified until the reported event actually occurs.",
  },
 };

const DEFAULT_STATUS = DEFAULT_NEWS_REPUTATION_STATUS;

/**
 * Resolves the user-facing reputation state for a news item.
 *
 * The post accepts a few legacy reputation shapes, but this helper normalizes
 * them to one UI contract with localized label/description and an optional
 * relative update time.
 *
 * @param {object|null} news News entity.
 * @param {object} [options]
 * @param {number} [options.now=Date.now()] Clock value used for relative time.
 * @param {Function|null} [options.t=null] Optional i18n translator.
 * @returns {object} Reputation status, icon, label, description, update label,
 * and an optional `score` (0-120).
 *
 * `score` is surfaced as a pass-through from `news.reputation.score`; it is NOT
 * rendered here. The post UI keeps showing only the discrete `ReputationBadge`
 * (color-first label) in cards/lists, never the raw number directly — the number
 * is revealed only via `NewsReputationBadge`'s dialog on user interaction (see
 * that file). The field is omitted unless a finite, in-range number exists.
 */
export function getReputationState(news, { now = Date.now(), t = null } = {}) {
  if (!news) {
    return {
      status: DEFAULT_STATUS,
      ...STATUS_CONFIG[DEFAULT_STATUS],
      updatedLabel: "",
      score: null,
    };
  }

  const reputation = news.reputation ?? news.reputationStatus ?? news.trustStatus ?? {};
  const rawStatus =
    (typeof reputation === "string" ? reputation : reputation?.status) ||
    news.reputationStatus ||
    news.trustStatus ||
    DEFAULT_STATUS;
  const status = isValidReputationStatus(rawStatus) ? rawStatus : DEFAULT_STATUS;
  const updatedAt =
    (typeof reputation === "object" ? reputation?.updatedAt : null) ||
    news.reputationUpdatedAt ||
    news.trustUpdatedAt ||
    null;
  const rawScore = typeof reputation === "object" ? reputation?.score : null;
  const score =
    typeof rawScore === "number" && Number.isFinite(rawScore)
      ? Math.min(120, Math.max(0, rawScore))
      : null;
  const updatedLabel =
    !isCompletedReputationStatus(status) || !updatedAt
      ? ""
      : formatRelativeTime(updatedAt, { now });

  return {
    status,
    ...STATUS_CONFIG[status],
    label: t ? t(`reputation.status.${status}.label`, {}, STATUS_CONFIG[status].label) : STATUS_CONFIG[status].label,
    description: t
      ? t(`reputation.status.${status}.description`, {}, STATUS_CONFIG[status].description)
      : STATUS_CONFIG[status].description,
    updatedLabel,
    ...(score !== null ? { score } : {}),
  };
}
