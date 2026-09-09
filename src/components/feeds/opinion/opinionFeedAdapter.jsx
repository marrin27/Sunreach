import { useMemo } from "react";

import { formatNewsRelativeTimeLabel } from "@/utils/date";
import { formatOpinionFormat, formatOpinionStatus } from "./opinionFormatting";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollTimeStatus,
  getPollTotalVotes,
} from "./pollState";
import OpinionDetailPanel from "./detailPanel/OpinionDetailPanel";
import styles from "./card/OpinionCard.module.css";
import feedCardStyles from "../feedCard/FeedItemCard.module.css";
import { renderFeedAvatar } from "../shared/avatar/renderFeedAvatar";
import ReputationBadge from "../shared/ReputationBadge/ReputationBadge";
import { getOpinionIntegrityState } from "./opinionIntegrityState";
import { getOpinionIntegritySeverity } from "@/features/feeds/entities/opinion/opinionIntegrityStatus";import { useOpinionPollState } from "../feedCard/hooks/useOpinionPollState";
import { useI18n } from "@/i18n/I18nContext";
import { resolveNewsedAt } from "@/contracts/dateContract";


/**
 * Converts a domain opinion entity into the normalized feed-card item shape.
 *
 * @param {object} [opinion={}] Domain opinion entity.
 * @returns {object} Feed-card data derived from the opinion entity.
 */
export function buildOpinionFeedItem(opinion = {}) {
  const createdByUser = opinion.createdBy ?? {};
  return {
    id: opinion.id,
    author: {
      displayName: createdByUser.displayName ?? opinion.displayName,
      handle: createdByUser.handle ?? opinion.handle,
      avatarUrl: createdByUser.avatarUrl ?? opinion.avatarUrl,
    },
    newsedAt: resolveNewsedAt(opinion),
    text: opinion.context,
    media: Array.isArray(opinion.media) ? opinion.media.filter(Boolean) : [],
    links: Array.isArray(opinion.links) ? opinion.links.filter(Boolean) : [],
    poll: opinion.poll ?? null,
    metaBadges: [],
    actionsData: opinion.stats ?? {},
    raw: opinion,
  };
}

/**
 * Builds the generic feed-card configuration for one opinion entity.
 *
 * The hook subscribes to poll state and folds opinion-specific status, format,
 * poll rendering, avatar rendering, and detail-panel integration into the
 * adapter contract consumed by `FeedItemCard`.
 *
 * @param {object} opinion Domain opinion entity.
 * @returns {object} Feed card configuration for opinion entities.
 */
export function useOpinionCardConfig(opinion) {
  const { t } = useI18n();
  const poll = opinion?.poll ?? null;
  const localizedPoll = useMemo(
    () => ({
      ...(poll ?? {}),
      options: (Array.isArray(poll?.options) ? poll.options : [])
        .filter(Boolean)
        .map((option) => ({
          ...option,
          label: option?.label ?? option?.labelKey ?? "",
        }))
        .filter((option) => Boolean(option.label)),
    }),
    [poll]
  );
  const { pollOptions, state, onToggleOption } = useOpinionPollState(opinion?.id ?? "opinion", localizedPoll);
  const selectedPollOptions = useMemo(() => state.selectedOptions ?? [], [state.selectedOptions]);
  const pollVoteState = useMemo(() => state.voteState ?? {}, [state.voteState]);

  return useMemo(() => {
    const status = formatOpinionStatus({
      status: opinion?.status,
      participantCount: opinion?.participantCount,
    }, t);
    const integrityState = getOpinionIntegrityState(opinion, { t });
    const opinionFormatLabel = formatOpinionFormat(opinion?.format, t);
    const specialFormatMetaLabel =
      opinion?.format && opinion.format !== "default" && opinionFormatLabel
        ? t("feed.formatLabel", { format: opinionFormatLabel }, "Formato: {{format}}")
        : "";
    const { isClosed } = getPollTimeStatus(localizedPoll?.endsAt, { t });
    const shouldShowPollResults = Boolean(pollOptions.length && (isClosed || selectedPollOptions.length));
    const pollPercentages = getPollPercentages(pollOptions, pollVoteState);
    const pollTotalVotes = getPollTotalVotes(pollOptions, pollVoteState);
    const pollInfoLabel = pollOptions.length
      ? buildPollInfoLabel({ totalVotes: pollTotalVotes, allowMultiple: localizedPoll?.allowMultiple, t })
      : "";

    return {
      type: "opinion",
      styles: {
        card: feedCardStyles.card,
        cardInteractive: feedCardStyles.cardInteractive,
        menuWrapper: feedCardStyles.menuWrapper,
        body: feedCardStyles.body,
        bodyText: feedCardStyles.bodyText,
        actionsRow: feedCardStyles.actionsRow,
        pageCountText: styles.metaDetail,
        headerClasses: {
          container: feedCardStyles.headerContainer,
          avatarButton: feedCardStyles.avatarButton,
          metaWrapper: feedCardStyles.headerMetaWrapper,
          primaryRow: feedCardStyles.headerPrimaryRow,
          authorButton: feedCardStyles.authorButton,
          displayName: feedCardStyles.displayName,
          handle: feedCardStyles.handle,
          time: feedCardStyles.time,
          secondaryRow: feedCardStyles.headerSecondaryRow,
          forumRoleBadge: feedCardStyles.forumRoleBadge,
        },
        mediaClasses: {
          container: feedCardStyles.media,
          containerGrid: feedCardStyles.mediaGridContainer,
          singleMedia: `${feedCardStyles.mediaButton} ${feedCardStyles.singleMedia}`.trim(),
          mediaGrid: feedCardStyles.mediaGrid,
          mediaGridItem: feedCardStyles.mediaGridItem,
          mediaGridButton: `${feedCardStyles.mediaButton} ${feedCardStyles.mediaGridButton}`.trim(),
          mediaGridCountClass: (count) => feedCardStyles[`mediaGridCount${count}`],
        },
      },
      buildHeader: ({ feedItem }) => ({
        displayName: feedItem.author?.displayName,
        handle: feedItem.author?.handle,
        forumRole: opinion?.authorForumRole ?? null,
        timeLabel: formatNewsRelativeTimeLabel(feedItem.newsedAt),
        renderSecondary: () => (
          <>
            <span className={`${styles.metaBadge} ${opinion?.status === "active" ? styles.statusActive : styles.statusInactive}`.trim()}>
              {status.label}
            </span>
            {specialFormatMetaLabel ? <span className={styles.metaDetail}>{specialFormatMetaLabel}</span> : null}
            {pollInfoLabel ? <span className={styles.metaDetail}>{pollInfoLabel}</span> : status.detail ? <span className={styles.metaDetail}>{status.detail}</span> : null}
            <ReputationBadge
              severity={getOpinionIntegritySeverity(integrityState.status)}
              label={integrityState.label}
              icon={integrityState.icon}
            />
          </>
        ),
      }),
      
      renderAvatar: ({ feedItem }) =>
        renderFeedAvatar({
          avatarUrl: feedItem.author?.avatarUrl,
          displayName: feedItem.author?.displayName,
          handle: feedItem.author?.handle,
          avatarClassName: feedCardStyles.avatar,
          avatarImageClassName: feedCardStyles.avatarImage,
          avatarInitialsClassName: feedCardStyles.avatarInitials,
        }),

      mapToActionsItem: (mappedOpinion) => mappedOpinion,
      renderBodyExtras: () =>
        pollOptions.length ? (
          <ul className={styles.pollOptions}>
            {pollOptions.slice(0, 5).map((option) => {
              const optionId = option.id ?? option.label;
              const isSelected = selectedPollOptions.includes(optionId);
              const percentage = pollPercentages[optionId] ?? 0;
              return (
                <li key={optionId} className={styles.pollOption}>
                  <button
                    type="button"
                    className={`${styles.pollOptionButton} ${isSelected ? styles.pollOptionSelected : ""}`.trim()}
                    aria-pressed={isSelected}
                    disabled={isClosed}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleOption(optionId);
                    }}
                  >
                    {shouldShowPollResults ? <span className={styles.pollOptionFill} aria-hidden="true" style={{ width: `${percentage}%` }} /> : null}
                    <span className={styles.pollOptionMarker} aria-hidden="true" />
                    <span className={styles.pollOptionLabel}>{option.label}</span>
                    {shouldShowPollResults ? <span className={styles.pollOptionPercentage}>{percentage}%</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null,
      DetailPanelComponent: OpinionDetailPanel,
      buildDetailPanelProps: (nextOpinion) => ({ opinion: nextOpinion }),
    };
  }, [localizedPoll, onToggleOption, opinion, pollOptions, pollVoteState, selectedPollOptions, t]);
}

