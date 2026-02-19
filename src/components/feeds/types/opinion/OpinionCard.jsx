import { useMemo, useSyncExternalStore } from "react";

import styles from "./OpinionCard.module.css";
import { formatPostRelativeTimeLabel } from "../../../../shared/utils/date";
import { formatOpinionFormat, formatOpinionStatus } from "../../../../shared/data/opinionFormatting";
import PostVideoPlayer from "../../media/PostVideoPlayer";
import FeedItemActions from "../../actions/FeedItemActionsBar";
import { PostMediaViewer } from "../../media/PostMediaViewer";
import OpinionDetailPanel from "./OpinionDetailPanel";
import FeedItemSecondaryMenu from "../../feedCard/parts/FeedItemSecondaryMenu";
import FeedItemMediaGrid from "../../feedCard/parts/FeedItemMediaGrid";
import FeedItemLinkPreviews from "../../feedCard/parts/FeedItemLinkPreviews";
import FeedItemHeader from "../../feedCard/parts/FeedItemHeader";
import { buildFeedItemActions } from "../../actions/actionsFactory";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollState,
  getPollTimeStatus,
  getPollTotalVotes,
  subscribeToPollState,
  updatePollState,
} from "../../../../shared/utils/polls";
import { adaptOpinionToFeedItem } from "../../adapters/adaptOpinionToFeedItem";
import { useFeedItemMediaViewer } from "../../feedCard/hooks/useFeedItemMediaViewer";
import { usePostInteraction } from "../../../../shared/contexts/PostInteractionContext";
import { useOpinionProfileAction } from "../../../../shared/contexts/OpinionProfileContext";
import { PostProfileProvider } from "../../../../shared/contexts/PostProfileContext";

export default function OpinionCard({
  opinion,
  onSelect,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
  className = "",
}) {
  const mediaItems = useMemo(
    () => (Array.isArray(opinion?.media) ? opinion.media.filter(Boolean) : []),
    [opinion?.media]
  );
  const contextOpenProfile = useOpinionProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;

  const links = useMemo(
    () => (Array.isArray(opinion?.links) ? opinion.links.filter(Boolean) : []),
    [opinion?.links]
  );
  const normalizedFeedItem = useMemo(() => adaptOpinionToFeedItem(opinion), [opinion]);
  const visibleMediaItems = mediaItems.slice(0, 4);
  const poll = opinion?.poll ?? null;
  const pollOptions = useMemo(
    () => (Array.isArray(poll?.options) ? poll.options.filter(Boolean) : []),
    [poll?.options]
  );

  const opinionId = opinion?.id ?? "opinion";
  const buildMediaItems = useMemo(
    () =>
      normalizedFeedItem.media.map((item, index) => ({
        id: item.id ?? `${opinionId}-media-${index}`,
        url: item.url,
        alt: item.alt ?? "Contenido de la opinión",
        type: item.type ?? "image",
        poster: item.poster ?? item.thumbnail,
        aspectRatio: item.aspectRatio ?? null,
        objectFit: item.objectFit ?? null,
        origin: "post",
        pageId: null,
        pageIndex: null,
        localIndex: index,
      })),
    [opinionId, normalizedFeedItem.media]
  );

  const mediaViewer = useFeedItemMediaViewer(buildMediaItems);

  const pollState = useSyncExternalStore(
    (callback) => subscribeToPollState(opinionId, callback),
    () => getPollState(opinionId, pollOptions),
    () => getPollState(opinionId, pollOptions)
  );
  const selectedPollOptions = pollState.selectedOptions ?? [];
  const pollVoteState = pollState.voteState ?? {};
  const { openOpinionDetail } = usePostInteraction();

  if (!opinion) {
    return null;
  }

  const handlePrimarySelect =
    typeof onSelect === "function"
      ? onSelect
      : typeof openOpinionDetail === "function"
      ? openOpinionDetail
      : null;
  const isInteractive = typeof handlePrimarySelect === "function";
  const createdByProfile = opinion.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? opinion.displayName;
  const handle = createdByProfile.handle ?? opinion.handle;
  const initials = createdByProfile.initials ?? opinion.initials;
  const avatarUrl = createdByProfile.avatarUrl ?? opinion.avatarUrl;
  const avatarColor = createdByProfile.avatarColor ?? "#2563eb";
  const status = formatOpinionStatus({
    status: opinion.status,
    participantCount: opinion.participantCount,
  });
  const opinionFormatLabel = formatOpinionFormat(opinion.format);
  const specialFormatMetaLabel =
    opinion.format && opinion.format !== "default" && opinionFormatLabel
      ? `Formato: ${opinionFormatLabel}`
      : "";
  const relativeTimeLabel = formatPostRelativeTimeLabel(opinion.postedAt);
  const authorForumRole = opinion.authorForumRole ?? null;
  const primaryMedia = mediaItems[0]
    ? {
        ...mediaItems[0],
        type: mediaItems[0].type ?? "image",
      }
    : null;
  const mappedPost = {
    id: opinion.id,
    displayName: displayName ?? "",
    handle: handle ?? "",
    initials,
    avatarUrl: createdByProfile.avatarUrl ?? opinion.avatarUrl ?? null,
    avatarColor: createdByProfile.avatarColor ?? opinion.avatarColor ?? null,
    text: opinion.context,
    postedAt: opinion.postedAt,
    media: primaryMedia,
    attachments: {
      media: mediaItems.slice(1),
      links,
    },
    comments: opinion.comments ?? [],
    opinionSource: opinion,
    stats: opinion.stats ?? {
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
  };


  const handleClick = () => {
    if (isInteractive) {
      handlePrimarySelect(opinion);
    }
  };

  const handleKeyDown = (event) => {
    if (!isInteractive) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePrimarySelect(opinion);
    }
  };

  const handleOpenProfile = (event, profile = createdByProfile) => {
    event?.stopPropagation();
    resolvedOpenProfile?.(profile);
  };

  const handleMediaClick = (event, index = 0) => {
    event?.stopPropagation();
    if (!buildMediaItems.length) {
      return;
    }
    mediaViewer.openMediaViewer(index);
  };

  const handleCloseMediaViewer = mediaViewer.closeMediaViewer;

  const handleNavigateMedia = mediaViewer.navigateMedia;

  const handleTogglePollOption = (event, optionId) => {
    event?.stopPropagation();
    event?.preventDefault();

    if (!optionId) {
      return;
    }

    const { isClosed: isPollClosed } = getPollTimeStatus(poll?.endsAt);
    if (isPollClosed) {
      return;
    }

    updatePollState(
      opinionId,
      (currentState) => {
        const currentSelected = currentState.selectedOptions ?? [];
        const currentVotesState = currentState.voteState ?? {};
        const nextVotesState = { ...currentVotesState };

        if (poll?.allowMultiple) {
          const isCurrentlySelected = currentSelected.includes(optionId);
          const currentVotes = Number.isFinite(nextVotesState[optionId])
            ? nextVotesState[optionId]
            : 0;
          nextVotesState[optionId] = isCurrentlySelected
            ? Math.max(0, currentVotes - 1)
            : currentVotes + 1;
          const nextSelected = isCurrentlySelected
            ? currentSelected.filter((id) => id !== optionId)
            : [...currentSelected, optionId];
          return {
            ...currentState,
            selectedOptions: nextSelected,
            voteState: nextVotesState,
          };
        }

        const previousSelection = currentSelected[0];
        if (previousSelection && previousSelection !== optionId) {
          const previousVotes = Number.isFinite(nextVotesState[previousSelection])
            ? nextVotesState[previousSelection]
            : 0;
          nextVotesState[previousSelection] = Math.max(0, previousVotes - 1);
        }
        if (previousSelection !== optionId) {
          const currentVotes = Number.isFinite(nextVotesState[optionId])
            ? nextVotesState[optionId]
            : 0;
          nextVotesState[optionId] = currentVotes + 1;
        }

        return {
          ...currentState,
          selectedOptions: [optionId],
          voteState: nextVotesState,
        };
      },
      pollOptions
    );
  };

  const updateMediaPlaybackState = mediaViewer.updateMediaPlaybackState;

  const handleToggleViewerComments = mediaViewer.toggleViewerComments;

  const handleSelectViewerMedia = mediaViewer.selectViewerMedia;

  const handleLinkClick = (event) => {
    event?.stopPropagation();
  };


  const cardClassName = [
    styles.opinionCard,
    isInteractive ? styles.opinionCardInteractive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const { isClosed: isPollClosed } = getPollTimeStatus(poll?.endsAt);
  const shouldShowPollResults = Boolean(
    pollOptions.length && (isPollClosed || selectedPollOptions.length)
  );
  const pollPercentages = getPollPercentages(pollOptions, pollVoteState);
  const pollTotalVotes = getPollTotalVotes(pollOptions, pollVoteState);
  const pollInfoLabel = pollOptions.length
    ? buildPollInfoLabel({
        totalVotes: pollTotalVotes,
        allowMultiple: poll?.allowMultiple,
      })
    : "";
  const isAma = opinion?.format === "ama";
  const amaQuestionCount = Array.isArray(opinion?.comments)
    ? opinion.comments.length
    : Array.isArray(opinion?.amaQuestions)
    ? opinion.amaQuestions.length
    : 0;
  const amaStatusDetail = isAma ? `${amaQuestionCount} preguntas` : "";

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <article
      className={cardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <div className={styles.opinionMenuWrapper}>
        <FeedItemSecondaryMenu
          type="opinion"
          item={normalizedFeedItem.author}
          onReportToForum={onReportToForum ? () => onReportToForum(opinion) : null}
          canModerateForumContent={canModerateForumContent}
        />
      </div>
      <header>
        <FeedItemHeader
          classes={{
            container: styles.header,
            avatarButton: styles.avatarButton,
            metaWrapper: styles.meta,
            primaryRow: styles.metaRowPrimary,
            displayName: styles.displayName,
            forumRoleBadge: styles.forumRoleBadge,
            handle: styles.handle,
            time: styles.time,
            secondaryRow: styles.metaRowSecondary,
          }}
          onOpenProfile={handleOpenProfile}
          profile={createdByProfile}
          profileAriaLabel={`Abrir perfil de ${displayName ?? ""}`.trim()}
          displayName={displayName}
          handle={handle}
          forumRole={authorForumRole}
          timeLabel={relativeTimeLabel}
          renderAvatar={() =>
            avatarUrl ? (
              <span className={styles.avatar}>
                <img
                  className={styles.avatarImage}
                  src={avatarUrl}
                  alt={displayName ?? ""}
                  loading="lazy"
                />
              </span>
            ) : (
              <span
                className={styles.avatar}
                aria-hidden="true"
                style={{ backgroundColor: avatarColor }}
              >
                <span className={styles.avatarInitials}>{initials}</span>
              </span>
            )
          }
          renderSecondary={() => (
            <>
              <span
                className={`${styles.metaBadge} ${
                  opinion.status === "active" ? styles.statusActive : styles.statusInactive
                }`.trim()}
              >
                {status.label}
              </span>
              {specialFormatMetaLabel ? (
                <span className={styles.metaDetail}>{specialFormatMetaLabel}</span>
              ) : null}
              {pollInfoLabel ? (
                <span className={styles.metaDetail}>{pollInfoLabel}</span>
              ) : amaStatusDetail ? (
                <span className={styles.metaDetail}>{amaStatusDetail}</span>
              ) : status.detail ? (
                <span className={styles.metaDetail}>{status.detail}</span>
              ) : null}
            </>
          )}
        />
      </header>
      <div className={styles.body}>
        <p className={styles.context}>{opinion.context}</p>
        {pollOptions.length ? (
          <>
            <ul className={styles.pollOptions}>
              {pollOptions.slice(0, 5).map((option) => {
                const optionId = option.id ?? option.label;
                const isSelected = selectedPollOptions.includes(optionId);
                const percentage = pollPercentages[optionId] ?? 0;
                const shouldDisable = isPollClosed;

                return (
                  <li key={optionId} className={styles.pollOption}>
                    <button
                      type="button"
                      className={`${styles.pollOptionButton} ${
                        isSelected ? styles.pollOptionSelected : ""
                      }`.trim()}
                      aria-pressed={isSelected}
                      disabled={shouldDisable}
                      onClick={(event) => handleTogglePollOption(event, optionId)}
                    >
                      {shouldShowPollResults ? (
                        <span
                          className={styles.pollOptionFill}
                          aria-hidden="true"
                          style={{ width: `${percentage}%` }}
                        />
                      ) : null}
                      <span className={styles.pollOptionMarker} aria-hidden="true" />
                      <span className={styles.pollOptionLabel}>{option.label}</span>
                      {shouldShowPollResults ? (
                        <span className={styles.pollOptionPercentage}>{percentage}%</span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
        <FeedItemMediaGrid
          mediaItems={mediaItems}
          onMediaSelect={handleMediaClick}
          classes={{
            container: styles.opinionMedia,
            containerGrid: styles.opinionMediaGrid,
            singleMedia: styles.singleMedia,
            mediaGrid: styles.mediaGrid,
            mediaGridItem: styles.mediaGridItem,
            mediaGridButton: styles.mediaGridButton,
            mediaGridCountClass: (count) => styles[`mediaGridCount${count}`],
          }}
          imageAriaLabel="Abrir imagen ampliada"
          getItemKey={(item, index) => item.id ?? item.url ?? `${opinion.id}-media-${index}`}
          renderVideo={(item, index) => (
            <PostVideoPlayer
              source={item.url}
              poster={item.poster}
              alt={item.alt || "Video de la opinión"}
              objectFit={item.objectFit}
              variant="inline"
              onExpand={(event) => handleMediaClick(event, index)}
            />
          )}
        />
        {!visibleMediaItems.length ? (
          <FeedItemLinkPreviews
            links={normalizedFeedItem.links}
            classes={{
              list: styles.linkPreviewList,
              card: styles.linkPreviewCard,
              media: styles.linkPreviewMedia,
              content: styles.linkPreviewContent,
              domain: styles.linkPreviewDomain,
              title: styles.linkPreviewTitle,
            }}
            onLinkClick={handleLinkClick}
            maxItems={1}
          />
        ) : null}
        <div className={styles.actionsRow}>
          <FeedItemActions
            item={mappedPost}
            actionItems={buildFeedItemActions("opinion")}
            stats={mappedPost.stats}
            onReply={isInteractive ? () => handlePrimarySelect(opinion) : undefined}
          />
        </div>
      </div>
      {mediaViewer.isMediaViewerOpen ? (
        <PostMediaViewer
          post={mappedPost}
          mediaItems={buildMediaItems}
          activeIndex={mediaViewer.activeMediaIndex}
          totalMediaCount={buildMediaItems.length}
          showComments={mediaViewer.showViewerComments}
          onToggleComments={handleToggleViewerComments}
          onClose={handleCloseMediaViewer}
          onNext={() => handleNavigateMedia(1)}
          onPrevious={() => handleNavigateMedia(-1)}
          mediaPlaybackState={mediaViewer.mediaPlaybackState}
          onMediaPlaybackStateChange={updateMediaPlaybackState}
          onSelectMedia={handleSelectViewerMedia}
          DetailPanelComponent={OpinionDetailPanel}
          detailPanelProps={{ opinion }}
        />
      ) : null}
    </article>
    </PostProfileProvider>
  );
}
