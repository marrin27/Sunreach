import { useMemo } from "react";

import { formatNewsRelativeTimeLabel } from "../../../utils/date";
import { formatOpinionFormat, formatOpinionStatus } from "./opinionFormatting";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollTimeStatus,
  getPollTotalVotes,
} from "../polls";
import OpinionDetailPanel from "./detailPanel/OpinionDetailPanel";
import styles from "./card/OpinionCard.module.css";
import feedCardStyles from "../feedCard/FeedItemCard.module.css";
import { useOpinionPollState } from "../feedCard/hooks/useOpinionPollState";
import { useI18n } from "../../../contexts/I18nContext";
import { resolveNewsedAt } from "../../../repositories/shared/dateContract";


/**
 * Converts a domain opinion entity into the normalized feed-card item shape.
 *
 * @param {object} [opinion={}] Domain opinion entity.
 * @returns {object} Feed-card data derived from the opinion entity.
 */
export function buildOpinionFeedItem(opinion = {}) {
  const createdByProfile = opinion.createdBy ?? {};
  return {
    id: opinion.id,
    author: {
      displayName: createdByProfile.displayName ?? opinion.displayName,
      handle: createdByProfile.handle ?? opinion.handle,
      initials: createdByProfile.initials ?? opinion.initials,
      avatarUrl: createdByProfile.avatarUrl ?? opinion.avatarUrl,
      avatarColor: createdByProfile.avatarColor ?? opinion.avatarColor,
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
        linkClasses: {
          list: feedCardStyles.linkPreviewList,
          card: feedCardStyles.linkPreviewCard,
          media: feedCardStyles.linkPreviewMedia,
          content: feedCardStyles.linkPreviewContent,
          domain: feedCardStyles.linkPreviewDomain,
          title: feedCardStyles.linkPreviewTitle,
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
          </>
        ),
      }),
      renderAvatar: ({ feedItem }) =>
        feedItem.author?.avatarUrl ? (
          <span className={feedCardStyles.avatar}><img className={feedCardStyles.avatarImage} src={feedItem.author.avatarUrl} alt={feedItem.author.displayName ?? ""} loading="lazy" /></span>
        ) : (
          <span className={feedCardStyles.avatar} style={{ backgroundColor: feedItem.author?.avatarColor ?? "#2563eb" }}>
            <span className={feedCardStyles.avatarInitials}>{feedItem.author?.initials}</span>
          </span>
        ),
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

