import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import styles from "./OpinionDetailPanel.module.css";
import { PostDetailPanel } from "../PostDetailPanel";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { useOpinionProfileAction } from "../../shared/contexts/OpinionProfileContext";
import { buildInitials } from "./OpinionDetailPanel.data";
import { formatOpinionFormat, formatOpinionStatus } from "../../shared/data/opinionFormatting";
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../shared/data/profiles";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollState,
  getPollTimeStatus,
  getPollTotalVotes,
  subscribeToPollState,
  updatePollState,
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
  const contextOpenProfile = useOpinionProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const [localPositions, setLocalPositions] = useState([]);
  const lastOpinionIdRef = useRef(null);
  const [activeCommentFilter, setActiveCommentFilter] = useState("todos");
  const [composerPositionId, setComposerPositionId] = useState(null);
  const [isOtherStanceSelected, setIsOtherStanceSelected] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");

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
  const pollState = useSyncExternalStore(
    (callback) => subscribeToPollState(safeOpinion.id, callback),
    () => getPollState(safeOpinion.id, pollOptions),
    () => getPollState(safeOpinion.id, pollOptions)
  );
  const pollVoteState = pollState.voteState ?? {};
  const selectedPollOptions = pollState.selectedOptions ?? [];
  const isPoll = pollOptions.length > 0;
  const shouldUseStanceMode = basePositions.length > 0;
  const isAma = safeOpinion.format === "ama";
  const opinionStatus = formatOpinionStatus({
    status: safeOpinion.status,
    participantCount: safeOpinion.participantCount,
  });
  const opinionFormatLabel = formatOpinionFormat(safeOpinion.format);
  const specialFormatMetaLabel =
    safeOpinion.format && safeOpinion.format !== "default" && opinionFormatLabel
      ? `Formato: ${opinionFormatLabel}`
      : "";
  const isOpinionAuthor = useMemo(() => {
    const createdHandle = normalizeProfileHandle(
      createdByProfile.handle ?? safeOpinion.handle
    );
    const currentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
    return Boolean(createdHandle && currentHandle && createdHandle === currentHandle);
  }, [createdByProfile.handle, safeOpinion.handle]);
  const amaQuestions = useMemo(() => {
    if (!isAma) {
      return [];
    }
    const answers = Array.isArray(safeOpinion.amaQuestions)
      ? safeOpinion.amaQuestions
      : [];
    const answerLookup = new Map(
      answers.map((question) => [question.id, question.answer ?? null])
    );
    return (safeOpinion.comments ?? []).map((comment) => ({
      id: comment.id,
      comment,
      answer: answerLookup.get(comment.id) ?? null,
    }));
  }, [isAma, safeOpinion.amaQuestions, safeOpinion.comments]);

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
    getPollState(safeOpinion.id, pollOptions);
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

    updatePollState(
      safeOpinion.id,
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
  const panelTitle = isPoll
    ? "Encuesta"
    : shouldUseStanceMode
    ? "Debate"
    : isAma
    ? "AMA"
    : "Opinión";
  const amaStatusDetail = isAma
    ? `${amaQuestions.length} preguntas`
    : "";
  const statusDetailLabel = isPoll
    ? pollInfoLabel
    : isAma
    ? amaStatusDetail
    : opinionStatus.detail;
  const statusRow = (
    <div className={styles.metaRowSecondary}>
      <span
        className={`${styles.metaBadge} ${
          safeOpinion.status === "active"
            ? styles.pollStatusActive
            : styles.pollStatusInactive
        }`.trim()}
      >
        {opinionStatus.label}
      </span>
      {specialFormatMetaLabel ? (
        <span className={styles.metaDetail}>{specialFormatMetaLabel}</span>
      ) : null}
      {statusDetailLabel ? (
        <span className={styles.metaDetail}>{statusDetailLabel}</span>
      ) : null}
    </div>
  );

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <PostDetailPanel
      className={panelClassName}
      title={panelTitle}
      backButtonAriaLabel="Volver al foro"
      onBack={onBack}
      post={mappedPost}
      visibilityRootRef={visibilityRootRef}
      hideHeader={hideHeader}
      useMiniPostHeader={useMiniPostHeader}
      variant={variant}
      allowDiscussion={!shouldUseStanceMode && !isPoll && !isAma}
      showReputation={false}
      hideConversation={isAma}
      showPageLabel={false}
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
              </div>
            )
          : isAma && amaQuestions.length
          ? () => (
              <div className={styles.amaSection}>
                <section className={styles.opinionSection}>
                  <div className={styles.opinionSectionHeader}>
                    <h2 className={styles.opinionSectionTitle}>
                      Preguntas y respuestas
                    </h2>
                  </div>
                  <ul className={styles.amaList}>
                    {amaQuestions.map((question) => (
                      <li key={question.id} className={styles.amaItem}>
                        <div className={styles.amaQuestionRow}>
                          <span className={styles.amaIcon} aria-hidden="true">
                            <i className="fa-regular fa-circle-question" />
                          </span>
                          <p className={styles.amaQuestionText}>
                            {question.comment.text}
                          </p>
                          {isOpinionAuthor ? (
                            <button
                              type="button"
                              className={styles.amaReplyButton}
                              disabled
                              aria-label="Responder pregunta"
                            >
                              <i className="fa-solid fa-pen-to-square" aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                        <div className={styles.amaAnswerRow}>
                          <span className={styles.amaIcon} aria-hidden="true">
                            <i className="fa-solid fa-reply" />
                          </span>
                          {question.answer?.text ? (
                            <div className={styles.amaAnswerContent}>
                              <p className={styles.amaAnswerText}>
                                {question.answer.text}
                              </p>
                              {question.answer.attachments?.media?.length ? (
                                <div className={styles.amaMediaGrid}>
                                  {question.answer.attachments.media.map((media, index) => (
                                    <div
                                      key={media.url ?? `${question.id}-media-${index}`}
                                      className={styles.amaMediaItem}
                                    >
                                      <img src={media.url} alt={media.alt ?? ""} loading="lazy" />
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                              {question.answer.attachments?.links?.length ? (
                                <div className={styles.amaLinkList}>
                                  {question.answer.attachments.links.map((link, index) => (
                                    <a
                                      key={link.url ?? `${question.id}-link-${index}`}
                                      href={link.url}
                                      className={styles.amaLinkItem}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <span className={styles.amaLinkDomain}>
                                        {link.siteName ?? link.url}
                                      </span>
                                      <span className={styles.amaLinkTitle}>
                                        {link.title ?? link.url}
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          ) : (
                            <p className={styles.amaAnswerPending}>Sin respuesta todavía.</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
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
        pageTagLabel: null,
        secondaryMeta: statusRow,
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
    </PostProfileProvider>
  );
}
