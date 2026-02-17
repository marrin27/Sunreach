import { useMemo, useState, useSyncExternalStore } from "react";

import styles from "./OpinionCard.module.css";
import { formatPostRelativeTimeLabel } from "../../shared/utils/date";
import { formatOpinionFormat, formatOpinionStatus } from "../../shared/data/opinionFormatting";
import PostVideoPlayer from "../PostVideoPlayer/PostVideoPlayer";
import PostActions from "../Post/PostActions/PostActions";
import { PostMediaViewer } from "../PostMediaViewer";
import { OpinionDetailPanel } from "../OpinionDetailPanel";
import { SecondaryOptionsMenu } from "../SecondaryOptionsMenu";
import { getLinkPreviewData } from "../../shared/utils/links";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollState,
  getPollTimeStatus,
  getPollTotalVotes,
  subscribeToPollState,
  updatePollState,
} from "../../shared/utils/polls";
import { buildSecondaryMenuItems } from "../../shared/data/secondaryMenuOptions";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { useOpinionProfileAction } from "../../shared/contexts/OpinionProfileContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";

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
  const linkPreviews = useMemo(
    () => links.map((link) => getLinkPreviewData(link)).filter(Boolean),
    [links]
  );
  const visibleMediaItems = mediaItems.slice(0, 4);
  const mediaGridClassName =
    visibleMediaItems.length > 1
      ? styles[`mediaGridCount${Math.min(visibleMediaItems.length, 4)}`]
      : "";
  const poll = opinion?.poll ?? null;
  const pollOptions = useMemo(
    () => (Array.isArray(poll?.options) ? poll.options.filter(Boolean) : []),
    [poll?.options]
  );

  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const [mediaPlaybackState, setMediaPlaybackState] = useState({});
  const [isOpinionMuted, setIsOpinionMuted] = useState(false);
  const [isOpinionHidden, setIsOpinionHidden] = useState(false);
  const [isAuthorSubscribed, setIsAuthorSubscribed] = useState(false);
  const [isAuthorMuted, setIsAuthorMuted] = useState(false);
  const { showFeedback } = useFeedback();
  const opinionId = opinion?.id ?? "opinion";
  const buildMediaItems = useMemo(
    () =>
      mediaItems.map((item, index) => ({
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
    [opinionId, mediaItems]
  );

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

  const handleOpenProfileClick = (event) => {
    event?.stopPropagation();
    resolvedOpenProfile?.(createdByProfile);
  };

  const handleMediaClick = (event, index = 0) => {
    event?.stopPropagation();
    if (!buildMediaItems.length) {
      return;
    }
    setShowViewerComments(false);
    setActiveMediaIndex(index);
    setIsMediaViewerOpen(true);
  };

  const handleCloseMediaViewer = () => {
    setIsMediaViewerOpen(false);
    setShowViewerComments(false);
  };

  const handleNavigateMedia = (direction) => {
    setActiveMediaIndex((current) => {
      if (!buildMediaItems.length) return current;
      const nextIndex =
        (current + direction + buildMediaItems.length) % buildMediaItems.length;
      return nextIndex;
    });
  };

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

  const updateMediaPlaybackState = (mediaId, payload) => {
    if (!mediaId) return;
    setMediaPlaybackState((previous) => {
      const previousState = previous[mediaId] || { time: 0, isPlaying: false };
      return {
        ...previous,
        [mediaId]: {
          ...previousState,
          ...payload,
        },
      };
    });
  };

  const handleToggleViewerComments = () => {
    setShowViewerComments((current) => !current);
  };

  const handleSelectViewerMedia = ({ mediaId, mediaUrl } = {}) => {
    if (!buildMediaItems.length) return;
    let nextIndex = -1;
    if (mediaId) {
      nextIndex = buildMediaItems.findIndex((item) => item.id === mediaId);
    }
    if (nextIndex < 0 && mediaUrl) {
      nextIndex = buildMediaItems.findIndex((item) => item.url === mediaUrl);
    }
    if (nextIndex >= 0) {
      setActiveMediaIndex(nextIndex);
    }
  };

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

  const authorLabel = displayName ?? handle ?? "usuario";
  const opinionMenuItems = [
    {
      id: "report-opinion",
      icon: "fa-solid fa-flag",
      label: "Denunciar / reportar opinión",
      onClick: () => showFeedback?.({ message: "Reporte enviado para revisión." }),
    },
    ...(typeof onReportToForum === "function"
      ? [
          {
            id: "forum-report-opinion",
            icon: "fa-solid fa-triangle-exclamation",
            label: "Avisar infracción de normas",
            onClick: () => onReportToForum(opinion),
          },
        ]
      : []),
    ...(canModerateForumContent
      ? [
          {
            id: "moderate-opinion",
            icon: "fa-solid fa-gavel",
            label: "Aplicar medida de moderación",
            onClick: () => showFeedback?.({ message: "Se abrió moderación para revisión." }),
          },
        ]
      : []),
    ...buildSecondaryMenuItems({
      contentLabel: "opinión",
      authorLabel,
      onClose: () => {},
    }).map((item) => {
      if (item.id === "mute-content") {
        return {
          ...item,
          label: isOpinionMuted ? "Dejar de silenciar opinión" : item.label,
          onClick: () => {
            const nextValue = !isOpinionMuted;
            setIsOpinionMuted(nextValue);
            showFeedback?.({ message: nextValue ? "Opinión silenciada." : "Silenciado retirado en opinión." });
          },
        };
      }

      if (item.id === "hide-content") {
        return {
          ...item,
          label: isOpinionHidden ? "Volver a mostrar opinión" : item.label,
          onClick: () => {
            const nextValue = !isOpinionHidden;
            setIsOpinionHidden(nextValue);
            showFeedback?.({ message: nextValue ? "Opinión ocultada del feed." : "Opinión restaurada en feed." });
          },
        };
      }

      if (item.id === "subscribe-author") {
        return {
          ...item,
          label: isAuthorSubscribed ? `Dejar de suscribirse a ${authorLabel}` : item.label,
          onClick: () => {
            const nextValue = !isAuthorSubscribed;
            setIsAuthorSubscribed(nextValue);
            showFeedback?.({ message: nextValue ? "Suscripción activada." : "Suscripción cancelada." });
          },
        };
      }

      if (item.id === "mute-author") {
        return {
          ...item,
          label: isAuthorMuted ? "Dejar de silenciar usuario" : item.label,
          onClick: () => {
            const nextValue = !isAuthorMuted;
            setIsAuthorMuted(nextValue);
            showFeedback?.({ message: nextValue ? "Usuario silenciado." : "Silenciado retirado del usuario." });
          },
        };
      }

      return {
        ...item,
        onClick: () => showFeedback?.({ message: `${item.label}.` }),
      };
    }),
  ];

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <article
      className={cardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <SecondaryOptionsMenu
        className={styles.opinionMenuWrapper}
        buttonAriaLabel="Opciones de la opinión"
        items={opinionMenuItems}
      />
      <header className={styles.header}>
        <button
          type="button"
          className={styles.avatarButton}
          onClick={handleOpenProfileClick}
          aria-label={`Abrir perfil de ${displayName ?? ""}`.trim()}
        >
          {avatarUrl ? (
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
          )}
        </button>
        <div className={styles.meta}>
          <div className={styles.metaRowPrimary}>
            <span className={styles.displayName}>{displayName}</span>
            {authorForumRole ? <span className={styles.forumRoleBadge}>{authorForumRole}</span> : null}
            <span className={styles.handle}>{handle}</span>
            <span className={styles.time}>· {relativeTimeLabel}</span>
          </div>
          <div className={styles.metaRowSecondary}>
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
          </div>
        </div>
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
        {visibleMediaItems.length ? (
          <div
            className={`${styles.opinionMedia} ${
              visibleMediaItems.length > 1 ? styles.opinionMediaGrid : ""
            }`.trim()}
            style={
              visibleMediaItems.length === 1 && visibleMediaItems[0].aspectRatio
                ? { "--media-aspect-ratio": visibleMediaItems[0].aspectRatio }
                : undefined
            }
          >
            {visibleMediaItems.length === 1 ? (
              visibleMediaItems[0].type === "video" ? (
                <div className={styles.singleMedia}>
                  <PostVideoPlayer
                    source={visibleMediaItems[0].url}
                    poster={visibleMediaItems[0].poster}
                    alt={visibleMediaItems[0].alt || "Video de la opinión"}
                    objectFit={visibleMediaItems[0].objectFit}
                    variant="inline"
                    onExpand={(event) => handleMediaClick(event, 0)}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.singleMedia}
                  onClick={(event) => handleMediaClick(event, 0)}
                  aria-label="Abrir imagen ampliada"
                >
                  <img
                    src={visibleMediaItems[0].url}
                    alt={visibleMediaItems[0].alt ?? ""}
                    style={
                      visibleMediaItems[0].objectFit
                        ? { objectFit: visibleMediaItems[0].objectFit }
                        : undefined
                    }
                    loading="lazy"
                  />
                </button>
              )
            ) : (
              <div className={`${styles.mediaGrid} ${mediaGridClassName}`.trim()}>
                {visibleMediaItems.map((item, index) => (
                  <div
                    key={item.id ?? item.url ?? `${opinion.id}-media-${index}`}
                    className={styles.mediaGridItem}
                  >
                    {item.type === "video" ? (
                      <PostVideoPlayer
                        source={item.url}
                        poster={item.poster}
                        alt={item.alt || "Video de la opinión"}
                        objectFit={item.objectFit}
                        variant="inline"
                        onExpand={(event) => handleMediaClick(event, index)}
                      />
                    ) : (
                      <button
                        type="button"
                        className={styles.mediaGridButton}
                        onClick={(event) => handleMediaClick(event, index)}
                        aria-label="Abrir imagen ampliada"
                      >
                        <img
                          src={item.url}
                          alt={item.alt || "Imagen de la opinión"}
                          style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                          loading="lazy"
                        />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
        {linkPreviews.length && !visibleMediaItems.length ? (
          <div className={styles.linkPreviewList}>
            {linkPreviews.slice(0, 1).map((link) => (
              <a
                key={link.url}
                href={link.url}
                className={styles.linkPreviewCard}
                target="_blank"
                rel="noreferrer"
                onClick={handleLinkClick}
              >
                {link.image ? (
                  <div className={styles.linkPreviewMedia}>
                    <img
                      src={link.image}
                      alt={link.imageAlt || link.title}
                      loading="lazy"
                    />
                  </div>
                ) : null}
                <div className={styles.linkPreviewContent}>
                  <span className={styles.linkPreviewDomain}>{link.siteName}</span>
                  <span className={styles.linkPreviewTitle}>{link.title}</span>
                </div>
              </a>
            ))}
          </div>
        ) : null}
        <div className={styles.actionsRow}>
          <PostActions
            post={mappedPost}
            stats={mappedPost.stats}
            onReply={isInteractive ? () => handlePrimarySelect(opinion) : undefined}
          />
        </div>
      </div>
      {isMediaViewerOpen ? (
        <PostMediaViewer
          post={mappedPost}
          mediaItems={buildMediaItems}
          activeIndex={activeMediaIndex}
          totalMediaCount={buildMediaItems.length}
          showComments={showViewerComments}
          onToggleComments={handleToggleViewerComments}
          onClose={handleCloseMediaViewer}
          onNext={() => handleNavigateMedia(1)}
          onPrevious={() => handleNavigateMedia(-1)}
          mediaPlaybackState={mediaPlaybackState}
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
