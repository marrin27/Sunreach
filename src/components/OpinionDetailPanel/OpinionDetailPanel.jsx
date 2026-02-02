import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./OpinionDetailPanel.module.css";
import { PostDetailPanel } from "../PostDetailPanel";
import { buildInitials } from "./OpinionDetailPanel.data";
import {
  buildPollInfoLabel,
  buildPollVoteState,
  getPollPercentages,
  getPollTimeStatus,
  getPollTotalVotes,
} from "../../shared/utils/polls";

export default function OpinionDetailPanel({
  opinion,
  onBack,
  onOpenProfile,
  visibilityRootRef,
  hideHeader = false,
  useMiniPostHeader = false,
  variant = "default",
  postComponentProps = {},
  onMediaSelect,
  activeMediaState,
  className = "",
}) {
  const safeOpinion = opinion ?? {};
  const [localPositions, setLocalPositions] = useState([]);
  const lastOpinionIdRef = useRef(null);
  const [activeCommentFilter, setActiveCommentFilter] = useState("todos");
  const [composerPositionId, setComposerPositionId] = useState(null);
  const [isOtherStanceSelected, setIsOtherStanceSelected] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");
  const [selectedPollOptions, setSelectedPollOptions] = useState([]);

  const mediaItems = useMemo(
    () => (Array.isArray(safeOpinion.media) ? safeOpinion.media.filter(Boolean) : []),
    [safeOpinion.media]
  );

  const createdByProfile = safeOpinion.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? safeOpinion.displayName;
  const handle = createdByProfile.handle ?? safeOpinion.handle;
  const initials =
    createdByProfile.initials ?? buildInitials(displayName, handle) ?? "";

  const normalizedMedia = mediaItems.map((item, index) => ({
    id: item.id ?? `${safeOpinion.id}-media-${index}`,
    type: item.type ?? "image",
    url: item.url,
    alt: item.alt ?? "Contenido de la opinión",
    poster: item.poster ?? item.thumbnail,
    aspectRatio: item.aspectRatio ?? null,
    objectFit: item.objectFit ?? null,
  }));

  const [primaryMedia, ...attachmentMedia] = normalizedMedia;

  const basePositions = useMemo(() => {
    if (!Array.isArray(safeOpinion.positions)) {
      return [];
    }

    return safeOpinion.positions.filter((position) => position?.id && position?.label);
  }, [safeOpinion.positions]);

  const conclusions = useMemo(() => {
    if (!Array.isArray(safeOpinion.conclusions)) {
      return [];
    }

    return safeOpinion.conclusions.filter(Boolean);
  }, [safeOpinion.conclusions]);

  const poll = safeOpinion.poll ?? null;
  const pollOptions = useMemo(
    () => (Array.isArray(poll?.options) ? poll.options.filter(Boolean) : []),
    [poll?.options]
  );
  const [pollVoteState, setPollVoteState] = useState(() =>
    buildPollVoteState(pollOptions)
  );
  const isPoll = pollOptions.length > 0;
  const shouldUseStanceMode = basePositions.length > 0;
  const pollLimitLabel = poll?.allowMultiple ? "Respuestas múltiples" : "Respuesta única";

  useEffect(() => {
    const opinionId = safeOpinion.id ?? null;
    if (!opinionId || lastOpinionIdRef.current === opinionId) {
      return;
    }

    setLocalPositions(basePositions);
    setComposerPositionId(basePositions[0]?.id ?? null);
    setActiveCommentFilter("todos");
    setIsOtherStanceSelected(false);
    setStanceDraft("");
    setSelectedPollOptions([]);
    setPollVoteState(buildPollVoteState(pollOptions));
    lastOpinionIdRef.current = opinionId;
  }, [basePositions, pollOptions, safeOpinion.id]);

  const displayedPositions = localPositions.length ? localPositions : basePositions;

  const positionLabelMap = useMemo(
    () => new Map(displayedPositions.map((position) => [position.id, position.label])),
    [displayedPositions]
  );
  const otherStanceOption = useMemo(
    () => ({ id: "__stance-other__", label: "Otra" }),
    []
  );
  const stanceSelectOptions = useMemo(
    () =>
      displayedPositions.length ? [...displayedPositions, otherStanceOption] : [],
    [displayedPositions, otherStanceOption]
  );

  const decorateComments = useMemo(() => {
    if (!shouldUseStanceMode) {
      return safeOpinion.comments ?? [];
    }

    const applyFilter = (entries = []) =>
      entries
        .filter((entry) =>
          activeCommentFilter === "todos"
            ? true
            : entry.positionId === activeCommentFilter
        )
        .map((entry) => ({
          ...entry,
          positionLabel: positionLabelMap.get(entry.positionId) ?? entry.positionLabel,
          replies: applyFilter(entry.replies ?? []),
        }));

    return applyFilter(safeOpinion.comments ?? []);
  }, [activeCommentFilter, positionLabelMap, safeOpinion.comments, shouldUseStanceMode]);

  if (!opinion) {
    return null;
  }

  const sanitizeStanceDraft = (value) =>
    value.replace(/[^\p{L}\p{N}\s]/gu, "").slice(0, 30);

  const handleStanceSelectChange = (nextValue) => {
    if (nextValue === otherStanceOption.id) {
      setIsOtherStanceSelected(true);
      return;
    }

    setIsOtherStanceSelected(false);
    setComposerPositionId(nextValue);
  };

  const handleTogglePollOption = (optionId) => {
    if (!optionId) {
      return;
    }

    const { isClosed: isPollClosed } = getPollTimeStatus(poll?.endsAt);
    if (isPollClosed) {
      return;
    }

    setSelectedPollOptions((current) => {
      if (poll?.allowMultiple) {
        const isCurrentlySelected = current.includes(optionId);
        setPollVoteState((votesState) => {
          const currentVotes = Number.isFinite(votesState[optionId])
            ? votesState[optionId]
            : 0;
          const nextVotes = isCurrentlySelected
            ? Math.max(0, currentVotes - 1)
            : currentVotes + 1;
          return {
            ...votesState,
            [optionId]: nextVotes,
          };
        });
        return isCurrentlySelected
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
      }

      if (current.length) {
        return current;
      }

      setPollVoteState((votesState) => {
        const currentVotes = Number.isFinite(votesState[optionId])
          ? votesState[optionId]
          : 0;
        return {
          ...votesState,
          [optionId]: currentVotes + 1,
        };
      });
      return [optionId];
    });
  };

  const renderComposerExtras = () => (
    <div className={styles.commentComposerToolbar}>
      <div className={styles.commentComposerToolbarActions}>
        <label className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}>
          <input className={styles.hiddenInput} type="file" accept="image/*,video/*" multiple />
          <i className="fa-regular fa-image" aria-hidden="true"></i>
          <span className="sr-only">Adjuntar multimedia</span>
        </label>
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}
          aria-pressed={false}
        >
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className="sr-only">Añadir enlace</span>
        </button>
        {stanceSelectOptions.length ? (
          <div className={styles.commentComposerStanceRow}>
            <select
              className={styles.commentComposerStanceSelect}
              aria-label="Seleccionar postura"
              value={
                isOtherStanceSelected
                  ? otherStanceOption.id
                  : composerPositionId ?? ""
              }
              onChange={(event) => handleStanceSelectChange(event.target.value)}
            >
              {stanceSelectOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            {isOtherStanceSelected ? (
              <div className={styles.commentComposerStanceOther}>
                <input
                  type="text"
                  className={styles.commentComposerStanceOtherInput}
                  value={stanceDraft}
                  onChange={(event) => {
                    const sanitized = sanitizeStanceDraft(event.target.value);
                    setStanceDraft(sanitized);
                  }}
                  placeholder="Otra"
                  maxLength={30}
                />
                {stanceDraft ? (
                  <button
                    type="button"
                    className={styles.commentComposerStanceOtherClear}
                    onClick={() => setStanceDraft("")}
                    aria-label="Borrar postura"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );

  const mappedPost = {
    ...(opinion ?? {}),
    id: opinion.id,
    displayName: displayName ?? "",
    handle: handle ?? "",
    initials,
    avatarUrl: createdByProfile.avatarUrl ?? opinion.avatarUrl ?? null,
    avatarColor: createdByProfile.avatarColor ?? opinion.avatarColor ?? null,
    text: safeOpinion.context,
    postedAt: safeOpinion.postedAt,
    media: primaryMedia ?? null,
    attachments: {
      media: attachmentMedia,
      links: safeOpinion.links ?? [],
    },
    comments: decorateComments,
    opinionSource: safeOpinion,
    stats: safeOpinion.stats ?? {
      replies: safeOpinion.comments?.length ?? 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
  };

  const panelClassName = [
    styles.opinionDetailPanel,
    variant === "compact" ? styles.opinionDetailPanelCompact : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const { isClosed: isPollClosed, label: pollTimeLabel } = getPollTimeStatus(
    poll?.endsAt
  );
  const shouldShowPollResults = Boolean(
    pollOptions.length && (isPollClosed || selectedPollOptions.length)
  );
  const pollPercentages = getPollPercentages(pollOptions, pollVoteState);
  const pollTotalVotes = getPollTotalVotes(pollOptions, pollVoteState);
  const pollInfoLabel = shouldShowPollResults
    ? buildPollInfoLabel({ totalVotes: pollTotalVotes, timeLabel: pollTimeLabel })
    : "";

  return (
    <PostDetailPanel
      className={panelClassName}
      title="Opinión"
      backButtonAriaLabel="Volver al foro"
      onBack={onBack}
      post={mappedPost}
      onOpenProfile={onOpenProfile}
      visibilityRootRef={visibilityRootRef}
      hideHeader={hideHeader}
      useMiniPostHeader={useMiniPostHeader}
      variant={variant}
      allowDiscussion={!shouldUseStanceMode}
      showReputation={false}
      onMediaSelect={onMediaSelect}
      activeMediaState={activeMediaState}
      commentComposerExtras={shouldUseStanceMode ? renderComposerExtras : null}
      replyModalProps={
        shouldUseStanceMode
          ? {
              showComposerAttachments: true,
              stanceOptions: displayedPositions,
              stanceValue: isOtherStanceSelected
                ? otherStanceOption.id
                : composerPositionId,
              onStanceChange: handleStanceSelectChange,
            }
          : null
      }
      renderAfterPost={
        isPoll
          ? () => (
              <div className={styles.pollPanel}>
                <div className={styles.pollHeader}>
                  <span className={styles.pollTag}>Encuesta</span>
                  <span className={styles.pollLimit}>{pollLimitLabel}</span>
                </div>
                <ul className={styles.pollOptions}>
                  {pollOptions.slice(0, 5).map((option) => {
                    const optionId = option.id ?? option.label;
                    const isSelected = selectedPollOptions.includes(optionId);
                    const percentage = pollPercentages[optionId] ?? 0;
                    const shouldDisable =
                      isPollClosed || (!poll?.allowMultiple && isSelected);
                    return (
                      <li key={optionId} className={styles.pollOption}>
                        <button
                          type="button"
                          className={`${styles.pollOptionButton} ${
                            isSelected ? styles.pollOptionSelected : ""
                          }`.trim()}
                          aria-pressed={isSelected}
                          disabled={shouldDisable}
                          onClick={() => handleTogglePollOption(optionId)}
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
                            <span className={styles.pollOptionPercentage}>
                              {percentage}%
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {pollInfoLabel ? (
                  <div className={styles.pollFooter}>{pollInfoLabel}</div>
                ) : null}
              </div>
            )
          : displayedPositions.length || conclusions.length
          ? () => (
              <div className={styles.opinionExtras}>
                <section className={styles.opinionSection}>
                  <div className={styles.opinionSectionHeader}>
                    <h2 className={styles.opinionSectionTitle}>Posturas</h2>
                  </div>
                  <div className={styles.opinionPositions}>
                    <button
                      type="button"
                      className={`${styles.opinionPositionButton} ${
                        activeCommentFilter === "todos"
                          ? styles.opinionPositionButtonActive
                          : ""
                      }`.trim()}
                      onClick={() => setActiveCommentFilter("todos")}
                    >
                      <span className={styles.opinionPositionLabel}>Todos</span>
                    </button>
                    {displayedPositions.map((position) => {
                      const isActive = position.id === activeCommentFilter;
                      return (
                        <button
                          key={position.id}
                          type="button"
                          className={`${styles.opinionPositionButton} ${
                            isActive ? styles.opinionPositionButtonActive : ""
                          }`.trim()}
                          onClick={() => setActiveCommentFilter(position.id)}
                        >
                          <span className={styles.opinionPositionLabel}>
                            {position.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {conclusions.length ? (
                  <section className={styles.opinionSection}>
                    <h2 className={styles.opinionSectionTitle}>Conclusiones</h2>
                    <ul className={styles.opinionConclusionList}>
                      {conclusions.map((item, index) => (
                        <li key={`${opinion.id}-conclusion-${index}`}>{item}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            )
          : null
      }
      postComponentProps={{
        showActions: true,
        showTone: false,
        showReputation: false,
        showPageCountTag: false,
        ...postComponentProps,
        mediaViewerProps: {
          DetailPanelComponent: OpinionDetailPanel,
          detailPanelProps: {
            variant: "compact",
            hideHeader: true,
            useMiniPostHeader: true,
          },
          ...(postComponentProps?.mediaViewerProps ?? {}),
        },
      }}
    />
  );
}
