import { useMemo } from "react";

import { formatNewsRelativeTimeLabel } from "../../../shared/utils/date";
import { formatOpinionFormat, formatOpinionStatus } from "../../../features/forums/feature-data/opinionFormatting";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollTimeStatus,
  getPollTotalVotes,
} from "../../../shared/utils/polls";
import OpinionDetailPanel from "./detailPanel/OpinionDetailPanel";
import styles from "./card/OpinionCard.module.css";
import feedCardStyles from "../feedCard/FeedItemCard.module.css";
import { useOpinionPollState } from "../feedCard/hooks/useOpinionPollState";
import { useI18n } from "../../../shared/contexts/I18nContext";
import { resolveNewsedAt } from "../../../shared/repositories/utils/dateContract";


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
    createdAt: resolveNewsedAt(opinion),
    text: opinion.context,
    media: Array.isArray(opinion.media) ? opinion.media.filter(Boolean) : [],
    links: Array.isArray(opinion.links) ? opinion.links.filter(Boolean) : [],
    poll: opinion.poll ?? null,
    metaBadges: [],
    actionsData: opinion.stats ?? {},
    raw: opinion,
  };
}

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
        timeLabel: formatNewsRelativeTimeLabel(feedItem.createdAt),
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

const buildOpinionDetailConfig = ({
  panelTitle,
  statusRow,
  shouldUseStanceMode,
  isPoll,
  isAma,
  renderComposerExtras,
  replyModalProps,
  renderAfterNews,
  contentComponentProps,
}) => ({
  mapItemToNews: (item) => item,
  getPanelProps: () => ({
    entityType: "opinion",
    title: panelTitle,
    backButtonAriaLabel: "Volver al foro",
    allowDiscussion: !shouldUseStanceMode && !isPoll && !isAma,
    showReputation: false,
    hideConversation: isAma,
    showPageLabel: false,
    commentComposerExtras: shouldUseStanceMode ? renderComposerExtras : null,
    replyModalProps: shouldUseStanceMode ? replyModalProps : null,
    renderAfterNews,
    contentComponentProps: {
      showActions: true,
      showTone: false,
      showReputation: false,
      showPageCountTag: false,
      pageTagLabel: null,
      secondaryMeta: statusRow,
      ...contentComponentProps,
      mediaViewerProps: {
        DetailPanelComponent: null,
        detailPanelProps: {
          variant: "compact",
          hideHeader: true,
          useMiniNewsHeader: true,
        },
        ...(contentComponentProps?.mediaViewerProps ?? {}),
      },
    },
  }),
});

export default buildOpinionDetailConfig;
