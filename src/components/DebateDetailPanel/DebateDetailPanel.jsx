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
  const [selectedPositionId, setSelectedPositionId] = useState(null);
  const [customPositionValue, setCustomPositionValue] = useState("");
  const [isAddingPosition, setIsAddingPosition] = useState(false);
  const [localPositions, setLocalPositions] = useState([]);
  const lastDebateIdRef = useRef(null);

  const mediaItems = useMemo(
    () => (Array.isArray(debate?.media) ? debate.media.filter(Boolean) : []),
    [debate?.media]
  );

  const createdByProfile = debate.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? debate.displayName;
  const handle = createdByProfile.handle ?? debate.handle;
  const initials =
    createdByProfile.initials ?? buildInitials(displayName, handle) ?? "";

  const normalizedMedia = mediaItems.map((item, index) => ({
    id: item.id ?? `${debate.id}-media-${index}`,
    type: item.type ?? "image",
    url: item.url,
    alt: item.alt ?? "Contenido del debate",
    poster: item.poster ?? item.thumbnail,
    aspectRatio: item.aspectRatio ?? null,
    objectFit: item.objectFit ?? null,
  }));

  const [primaryMedia, ...attachmentMedia] = normalizedMedia;

  const basePositions = useMemo(() => {
    if (!Array.isArray(debate?.positions)) {
      return [];
    }

    return debate.positions.filter((position) => position?.id && position?.label);
  }, [debate?.positions]);

  const conclusions = useMemo(() => {
    if (!Array.isArray(debate?.conclusions)) {
      return [];
    }

    return debate.conclusions.filter(Boolean);
  }, [debate?.conclusions]);

  useEffect(() => {
    const debateId = debate?.id ?? null;
    if (!debateId || lastDebateIdRef.current === debateId) {
      return;
    }

    setLocalPositions(basePositions);
    setSelectedPositionId(basePositions[0]?.id ?? null);
    setCustomPositionValue("");
    setIsAddingPosition(false);
    lastDebateIdRef.current = debateId;
  }, [basePositions, debate?.id]);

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
    setCustomPositionValue("");
    setIsAddingPosition(false);
  };

  const displayedPositions = localPositions.length ? localPositions : basePositions;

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
    text: debate.context,
    postedAt: debate.postedAt,
    media: primaryMedia ?? null,
    attachments: {
      media: attachmentMedia,
      links: debate.links ?? [],
    },
    comments: debate.comments ?? [],
    debateSource: debate,
    stats: debate.stats ?? {
      replies: debate.comments?.length ?? 0,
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
