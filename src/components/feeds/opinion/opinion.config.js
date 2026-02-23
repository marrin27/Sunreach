import { useMemo } from "react";

import { formatPostRelativeTimeLabel } from "../../../shared/utils/date";
import { formatOpinionFormat, formatOpinionStatus } from "../../../shared/data/opinionFormatting";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollTimeStatus,
  getPollTotalVotes,
} from "../../../shared/utils/polls";
import OpinionDetailPanel from "./detailPanel/OpinionDetailPanel";
import styles from "./card/OpinionCard.module.css";
import { useOpinionPollState } from "../feedCard/hooks/useOpinionPollState";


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
    createdAt: opinion.postedAt,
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
  const poll = opinion?.poll ?? null;
  const { pollOptions, state, onToggleOption } = useOpinionPollState(opinion?.id ?? "opinion", poll);
  const selectedPollOptions = useMemo(() => state.selectedOptions ?? [], [state.selectedOptions]);
  const pollVoteState = useMemo(() => state.voteState ?? {}, [state.voteState]);

  return useMemo(() => {
    const status = formatOpinionStatus({
      status: opinion?.status,
      participantCount: opinion?.participantCount,
    });
    const opinionFormatLabel = formatOpinionFormat(opinion?.format);
    const specialFormatMetaLabel =
      opinion?.format && opinion.format !== "default" && opinionFormatLabel
        ? `Formato: ${opinionFormatLabel}`
        : "";
    const { isClosed } = getPollTimeStatus(poll?.endsAt);
    const shouldShowPollResults = Boolean(pollOptions.length && (isClosed || selectedPollOptions.length));
    const pollPercentages = getPollPercentages(pollOptions, pollVoteState);
    const pollTotalVotes = getPollTotalVotes(pollOptions, pollVoteState);
    const pollInfoLabel = pollOptions.length
      ? buildPollInfoLabel({ totalVotes: pollTotalVotes, allowMultiple: poll?.allowMultiple })
      : "";

    return {
      type: "opinion",
      styles: {
        card: styles.card,
        cardInteractive: styles.cardInteractive,
        menuWrapper: styles.menuWrapper,
        body: styles.body,
        bodyText: styles.context,
        actionsRow: styles.actionsRow,
        headerClasses: {
          container: styles.headerContainer,
          avatarButton: styles.avatarButton,
          metaWrapper: styles.headerMetaWrapper,
          primaryRow: styles.headerPrimaryRow,
          authorButton: styles.authorButton,
          displayName: styles.displayName,
          handle: styles.handle,
          time: styles.time,
          secondaryRow: styles.headerSecondaryRow,
          forumRoleBadge: styles.forumRoleBadge,
        },
        mediaClasses: {
          container: styles.media,
          containerGrid: styles.mediaGridContainer,
          singleMedia: styles.singleMedia,
          mediaGrid: styles.mediaGrid,
          mediaGridItem: styles.mediaGridItem,
          mediaGridButton: styles.mediaGridButton,
          mediaGridCountClass: (count) => styles[`mediaGridCount${count}`],
        },
        linkClasses: {
          list: styles.linkPreviewList,
          card: styles.linkPreviewCard,
          media: styles.linkPreviewMedia,
          content: styles.linkPreviewContent,
          domain: styles.linkPreviewDomain,
          title: styles.linkPreviewTitle,
        },
      },
      buildHeader: ({ feedItem }) => ({
        displayName: feedItem.author?.displayName,
        handle: feedItem.author?.handle,
        forumRole: opinion?.authorForumRole ?? null,
        timeLabel: formatPostRelativeTimeLabel(feedItem.createdAt),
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
          <span className={styles.avatar}><img className={styles.avatarImage} src={feedItem.author.avatarUrl} alt={feedItem.author.displayName ?? ""} loading="lazy" /></span>
        ) : (
          <span className={styles.avatar} style={{ backgroundColor: feedItem.author?.avatarColor ?? "#2563eb" }}>
            <span className={styles.avatarInitials}>{feedItem.author?.initials}</span>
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
  }, [onToggleOption, opinion, poll, pollOptions, pollVoteState, selectedPollOptions]);
}

const buildOpinionDetailConfig = ({
  panelTitle,
  statusRow,
  shouldUseStanceMode,
  isPoll,
  isAma,
  renderComposerExtras,
  replyModalProps,
  renderAfterPost,
  contentComponentProps,
}) => ({
  mapItemToPost: (item) => item,
  getPanelProps: () => ({
    title: panelTitle,
    backButtonAriaLabel: "Volver al foro",
    allowDiscussion: !shouldUseStanceMode && !isPoll && !isAma,
    showReputation: false,
    hideConversation: isAma,
    showPageLabel: false,
    commentComposerExtras: shouldUseStanceMode ? renderComposerExtras : null,
    replyModalProps: shouldUseStanceMode ? replyModalProps : null,
    renderAfterPost,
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
          useMiniPostHeader: true,
        },
        ...(contentComponentProps?.mediaViewerProps ?? {}),
      },
    },
  }),
});

export default buildOpinionDetailConfig;
