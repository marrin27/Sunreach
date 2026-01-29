import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./DebateDetailPanel.module.css";
import { PostDetailPanel } from "../PostDetailPanel";
import { buildInitials } from "./DebateDetailPanel.data";
import { formatNumber } from "../../shared/utils/date";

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
  const [selectedPositionId, setSelectedPositionId] = useState(null);
  const [customPositionValue, setCustomPositionValue] = useState("");
  const [isAddingPosition, setIsAddingPosition] = useState(false);
  const [localPositions, setLocalPositions] = useState([]);
  const lastDebateIdRef = useRef(null);
  const [activeCommentFilter, setActiveCommentFilter] = useState("todos");
  const [composerPositionId, setComposerPositionId] = useState(null);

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
    setSelectedPositionId(basePositions[0]?.id ?? null);
    setComposerPositionId(basePositions[0]?.id ?? null);
    setActiveCommentFilter("todos");
    setCustomPositionValue("");
    setIsAddingPosition(false);
    lastDebateIdRef.current = debateId;
  }, [basePositions, safeDebate.id]);

  const handleToggleNewPosition = () => {
    setIsAddingPosition((current) => !current);
    setCustomPositionValue("");
  };

  const handleAddPosition = () => {
    const trimmed = customPositionValue.trim();
    if (!trimmed) {
      return;
    }

    const newPosition = {
      id: `custom-${trimmed.toLowerCase().replace(/\s+/g, "-")}`,
      label: trimmed,
      supportCount: 0,
    };

    setLocalPositions((current) => [...current, newPosition]);
    setSelectedPositionId(newPosition.id);
    setComposerPositionId(newPosition.id);
    setCustomPositionValue("");
    setIsAddingPosition(false);
  };

  const displayedPositions = localPositions.length ? localPositions : basePositions;

  const handleAddComposerPosition = (label) => {
    const trimmed = label.trim();
    if (!trimmed) {
      return null;
    }

    const newPosition = {
      id: `custom-${trimmed.toLowerCase().replace(/\s+/g, "-")}`,
      label: trimmed,
      supportCount: 0,
    };

    setLocalPositions((current) => [...current, newPosition]);
    setComposerPositionId(newPosition.id);
    return newPosition.id;
  };

  const commentFilterOptions = useMemo(() => {
    const options = [{ id: "todos", label: "Todos" }];
    displayedPositions.forEach((position) => {
      options.push({ id: position.id, label: position.label });
    });
    return options;
  }, [displayedPositions]);

  const positionLabelMap = useMemo(
    () => new Map(displayedPositions.map((position) => [position.id, position.label])),
    [displayedPositions]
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
      showComposerAttachments
      commentStanceOptions={displayedPositions}
      commentStanceValue={composerPositionId}
      onCommentStanceChange={setComposerPositionId}
      onAddCommentStance={handleAddComposerPosition}
      commentFilterOptions={commentFilterOptions}
      commentFilterValue={activeCommentFilter}
      onCommentFilterChange={setActiveCommentFilter}
      renderAfterPost={
        displayedPositions.length || conclusions.length
          ? () => (
              <div className={styles.debateExtras}>
                <section className={styles.debateSection}>
                  <div className={styles.debateSectionHeader}>
                    <h2 className={styles.debateSectionTitle}>Posturas</h2>
                    <button
                      type="button"
                      className={styles.debateAddButton}
                      onClick={handleToggleNewPosition}
                    >
                      Añadir postura
                    </button>
                  </div>
                  <div className={styles.debatePositions}>
                    {displayedPositions.map((position) => {
                      const isActive = position.id === selectedPositionId;
                      return (
                        <button
                          key={position.id}
                          type="button"
                          className={`${styles.debatePositionButton} ${
                            isActive ? styles.debatePositionButtonActive : ""
                          }`.trim()}
                          onClick={() => setSelectedPositionId(position.id)}
                        >
                          <span className={styles.debatePositionLabel}>
                            {position.label}
                          </span>
                          {Number.isFinite(position.supportCount) ? (
                            <span className={styles.debatePositionCount}>
                              {formatNumber(position.supportCount)}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                  {isAddingPosition ? (
                    <div className={styles.debatePositionForm}>
                      <input
                        type="text"
                        className={styles.debatePositionInput}
                        value={customPositionValue}
                        onChange={(event) => setCustomPositionValue(event.target.value)}
                        placeholder="Nueva postura"
                        maxLength={48}
                      />
                      <div className={styles.debatePositionActions}>
                        <button
                          type="button"
                          className={styles.debatePositionSave}
                          onClick={handleAddPosition}
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          className={styles.debatePositionCancel}
                          onClick={handleToggleNewPosition}
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : null}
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
