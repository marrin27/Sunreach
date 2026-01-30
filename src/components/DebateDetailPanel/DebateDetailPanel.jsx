import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./DebateDetailPanel.module.css";
import { PostDetailPanel } from "../PostDetailPanel";
import { buildInitials } from "./DebateDetailPanel.data";

export default function DebateDetailPanel({
  debate,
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
  const safeDebate = debate ?? {};
  const [localPositions, setLocalPositions] = useState([]);
  const lastDebateIdRef = useRef(null);
  const [activeCommentFilter, setActiveCommentFilter] = useState("todos");
  const [composerPositionId, setComposerPositionId] = useState(null);
  const [isOtherStanceSelected, setIsOtherStanceSelected] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");

  const mediaItems = useMemo(
    () => (Array.isArray(safeDebate.media) ? safeDebate.media.filter(Boolean) : []),
    [safeDebate.media]
  );

  const createdByProfile = safeDebate.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? safeDebate.displayName;
  const handle = createdByProfile.handle ?? safeDebate.handle;
  const initials =
    createdByProfile.initials ?? buildInitials(displayName, handle) ?? "";

  const normalizedMedia = mediaItems.map((item, index) => ({
    id: item.id ?? `${safeDebate.id}-media-${index}`,
    type: item.type ?? "image",
    url: item.url,
    alt: item.alt ?? "Contenido del debate",
    poster: item.poster ?? item.thumbnail,
    aspectRatio: item.aspectRatio ?? null,
    objectFit: item.objectFit ?? null,
  }));

  const [primaryMedia, ...attachmentMedia] = normalizedMedia;

  const basePositions = useMemo(() => {
    if (!Array.isArray(safeDebate.positions)) {
      return [];
    }

    return safeDebate.positions.filter((position) => position?.id && position?.label);
  }, [safeDebate.positions]);

  const conclusions = useMemo(() => {
    if (!Array.isArray(safeDebate.conclusions)) {
      return [];
    }

    return safeDebate.conclusions.filter(Boolean);
  }, [safeDebate.conclusions]);

  useEffect(() => {
    const debateId = safeDebate.id ?? null;
    if (!debateId || lastDebateIdRef.current === debateId) {
      return;
    }

    setLocalPositions(basePositions);
    setComposerPositionId(basePositions[0]?.id ?? null);
    setActiveCommentFilter("todos");
    setIsOtherStanceSelected(false);
    setStanceDraft("");
    lastDebateIdRef.current = debateId;
  }, [basePositions, safeDebate.id]);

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

    return applyFilter(safeDebate.comments ?? []);
  }, [activeCommentFilter, positionLabelMap, safeDebate.comments]);

  if (!debate) {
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
    ...(debate ?? {}),
    id: debate.id,
    displayName: displayName ?? "",
    handle: handle ?? "",
    initials,
    avatarUrl: createdByProfile.avatarUrl ?? debate.avatarUrl ?? null,
    avatarColor: createdByProfile.avatarColor ?? debate.avatarColor ?? null,
    text: safeDebate.context,
    postedAt: safeDebate.postedAt,
    media: primaryMedia ?? null,
    attachments: {
      media: attachmentMedia,
      links: safeDebate.links ?? [],
    },
    comments: decorateComments,
    debateSource: safeDebate,
    stats: safeDebate.stats ?? {
      replies: safeDebate.comments?.length ?? 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
  };

  const panelClassName = [
    styles.debateDetailPanel,
    variant === "compact" ? styles.debateDetailPanelCompact : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <PostDetailPanel
      className={panelClassName}
      title="Debate"
      backButtonAriaLabel="Volver al foro"
      onBack={onBack}
      post={mappedPost}
      onOpenProfile={onOpenProfile}
      visibilityRootRef={visibilityRootRef}
      hideHeader={hideHeader}
      useMiniPostHeader={useMiniPostHeader}
      variant={variant}
      allowDiscussion={false}
      showReputation={false}
      onMediaSelect={onMediaSelect}
      activeMediaState={activeMediaState}
      commentComposerExtras={renderComposerExtras}
      replyModalProps={{
        showComposerAttachments: true,
        stanceOptions: displayedPositions,
        stanceValue: isOtherStanceSelected ? otherStanceOption.id : composerPositionId,
        onStanceChange: handleStanceSelectChange,
      }}
      renderAfterPost={
        displayedPositions.length || conclusions.length
          ? () => (
              <div className={styles.debateExtras}>
                <section className={styles.debateSection}>
                  <div className={styles.debateSectionHeader}>
                    <h2 className={styles.debateSectionTitle}>Posturas</h2>
                  </div>
                  <div className={styles.debatePositions}>
                    <button
                      type="button"
                      className={`${styles.debatePositionButton} ${
                        activeCommentFilter === "todos"
                          ? styles.debatePositionButtonActive
                          : ""
                      }`.trim()}
                      onClick={() => setActiveCommentFilter("todos")}
                    >
                      <span className={styles.debatePositionLabel}>Todos</span>
                    </button>
                    {displayedPositions.map((position) => {
                      const isActive = position.id === activeCommentFilter;
                      return (
                        <button
                          key={position.id}
                          type="button"
                          className={`${styles.debatePositionButton} ${
                            isActive ? styles.debatePositionButtonActive : ""
                          }`.trim()}
                          onClick={() => setActiveCommentFilter(position.id)}
                        >
                          <span className={styles.debatePositionLabel}>
                            {position.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {conclusions.length ? (
                  <section className={styles.debateSection}>
                    <h2 className={styles.debateSectionTitle}>Conclusiones</h2>
                    <ul className={styles.debateConclusionList}>
                      {conclusions.map((item, index) => (
                        <li key={`${debate.id}-conclusion-${index}`}>{item}</li>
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
          DetailPanelComponent: DebateDetailPanel,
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
