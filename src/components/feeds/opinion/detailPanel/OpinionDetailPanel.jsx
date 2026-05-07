import { useMemo } from "react";

import styles from "./OpinionDetailPanel.module.css";
import FeedDetailPanel from "../../detailPanel/FeedDetailPanel";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import { useOpinionProfileAction } from "@/components/feeds/profileActions/OpinionProfileContext";
import { useI18n } from "../../../../contexts/I18nContext";
import { buildInitials } from "./opinionDetailFormatters";
import buildOpinionDetailConfig from "./opinionDetailConfig";
import { useOpinionDetailState } from "../hooks/useOpinionDetailState";
import { buildOpinionAfterNews, buildPollOptionToggler } from "../parts/buildOpinionAfterNews";
import { resolveNewsedAt } from "../../../../repositories/shared/dateContract";

/**
 * Adapts an opinion entity into the shared feed detail panel.
 *
 * Opinion detail adds poll/debate/AMA state, stance controls, special-format
 * metadata, and after-news sections while still delegating the base detail
 * layout, comments, reply modal, and media viewer to `FeedDetailPanel`.
 *
 * @param {Object} props
 * @param {Object|null} props.opinion Opinion entity to render.
 * @param {Function} [props.onBack] Back callback.
 * @param {Function} [props.onOpenProfile] Profile open override.
 * @returns {JSX.Element|null}
 */
export default function OpinionDetailPanel({
  opinion,
  onBack,
  onOpenProfile,
  visibilityRootRef,
  hideHeader = false,
  useMiniNewsHeader = false,
  variant = "default",
  contentComponentProps = {},
  onMediaSelect,
  activeMediaState,
  className = "",
  disableRouteShell = true,
}) {
  const { t } = useI18n();
  const safeOpinion = opinion ?? {};
  const contextOpenProfile = useOpinionProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;

  const mediaItems = useMemo(
    () => (Array.isArray(safeOpinion.media) ? safeOpinion.media.filter(Boolean) : []),
    [safeOpinion.media]
  );

  const createdByProfile = safeOpinion.createdBy ?? {};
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
  const basePositions = useMemo(
    () => (Array.isArray(safeOpinion.positions) ? safeOpinion.positions.filter((position) => position?.id && position?.label) : []),
    [safeOpinion.positions]
  );

  const {
    poll,
    pollOptions,
    selectedPollOptions,
    displayName,
    handle,
    initials,
    conclusions,
    decorateComments,
    displayedPositions,
    activeCommentFilter,
    setActiveCommentFilter,
    composerPositionId,
    setComposerPositionId,
    isOtherStanceSelected,
    setIsOtherStanceSelected,
    stanceDraft,
    setStanceDraft,
    shouldUseStanceMode,
    isPoll,
    isAma,
    opinionStatus,
    specialFormatMetaLabel,
    isOpinionAuthor,
    isPollClosed,
    shouldShowPollResults,
    pollPercentages,
    pollInfoLabel,
  } = useOpinionDetailState({ safeOpinion, basePositions, buildInitials, t });

  const amaQuestions = useMemo(() => {
    if (!isAma) {
      return [];
    }
    const answers = Array.isArray(safeOpinion.amaQuestions) ? safeOpinion.amaQuestions : [];
    const answerLookup = new Map(answers.map((question) => [question.id, question.answer ?? null]));
    return (safeOpinion.comments ?? []).map((comment) => ({
      id: comment.id,
      comment,
      answer: answerLookup.get(comment.id) ?? null,
    }));
  }, [isAma, safeOpinion.amaQuestions, safeOpinion.comments]);

  if (!opinion) {
    return null;
  }

  const otherStanceOption = { id: "__stance-other__", label: t("feed.pollOptions.other", {}, "Otra") };
  const stanceSelectOptions = displayedPositions.length
    ? [...displayedPositions, otherStanceOption]
    : [];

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
          <span className="sr-only">{t("composer.attachMediaLabel", {}, "Adjuntar multimedia")}</span>
        </label>
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}
          aria-pressed={false}
        >
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className="sr-only">{t("composer.addLinkLabel", {}, "Añadir enlace")}</span>
        </button>
        {stanceSelectOptions.length ? (
          <div className={styles.commentComposerStanceRow}>
            <select
              className={styles.commentComposerStanceSelect}
              aria-label={t("feed.selectStanceLabel", {}, "Seleccionar postura")}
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
                  placeholder={t("feed.pollOptions.other", {}, "Otra")}
                  maxLength={30}
                />
                {stanceDraft ? (
                  <button
                    type="button"
                    className={styles.commentComposerStanceOtherClear}
                    onClick={() => setStanceDraft("")}
                    aria-label={t("feed.clearStanceLabel", {}, "Borrar postura")}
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

  const mappedNews = {
    // FeedDetailPanel works with news-shaped entities; keep the opinion source
    // attached so opinion-specific renderers can still access the original.
    ...(opinion ?? {}),
    id: opinion.id,
    displayName: displayName ?? "",
    handle: handle ?? "",
    initials,
    avatarUrl: createdByProfile.avatarUrl ?? opinion.avatarUrl ?? null,
    avatarColor: createdByProfile.avatarColor ?? opinion.avatarColor ?? null,
    text: safeOpinion.context,
    newsedAt: resolveNewsedAt(safeOpinion),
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

  const panelTitle = isPoll
    ? t("feed.opinionTypes.poll", {}, "Encuesta")
    : shouldUseStanceMode
    ? t("feed.opinionTypes.debate", {}, "Debate")
    : isAma
    ? t("feed.opinionTypes.ama", {}, "AMA")
    : t("feed.opinionTypes.opinion", {}, "Opinión");
  const amaStatusDetail = isAma
    ? t("feed.amaQuestionsCount", { count: amaQuestions.length }, "{{count}} preguntas")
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

  const handleTogglePollOption = buildPollOptionToggler({
    poll,
    safeOpinion,
    pollOptions,
  });

  const renderAfterNews = buildOpinionAfterNews({
    isPoll,
    styles,
    pollOptions,
    selectedPollOptions,
    shouldShowPollResults,
    pollPercentages,
    isPollClosed,
    onTogglePollOption: handleTogglePollOption,
    isAma,
    amaQuestions,
    isOpinionAuthor,
    displayedPositions,
    conclusions,
    activeCommentFilter,
    setActiveCommentFilter,
    opinion,
    t,
  });

  const detailConfig = buildOpinionDetailConfig({
    panelTitle,
    statusRow,
    shouldUseStanceMode,
    isPoll,
    isAma,
    renderComposerExtras,
    replyModalProps: {
      showComposerAttachments: true,
      stanceOptions: displayedPositions,
      stanceValue: isOtherStanceSelected ? otherStanceOption.id : composerPositionId,
      onStanceChange: handleStanceSelectChange,
    },
    renderAfterNews,
    contentComponentProps: {
      ...contentComponentProps,
      mediaViewerProps: {
        ...(contentComponentProps?.mediaViewerProps ?? {}),
        DetailPanelComponent: OpinionDetailPanel,
      },
    },
  });

  return (
    <NewsProfileProvider onOpenProfile={resolvedOpenProfile}>
      <FeedDetailPanel
      className={panelClassName}
      onBack={onBack}
      item={mappedNews}
      config={detailConfig}
      visibilityRootRef={visibilityRootRef}
      hideHeader={hideHeader}
      useMiniNewsHeader={useMiniNewsHeader}
      variant={variant}
      onMediaSelect={onMediaSelect}
      activeMediaState={activeMediaState}
      disableRouteShell={disableRouteShell}
      />
    </NewsProfileProvider>
  );
}
