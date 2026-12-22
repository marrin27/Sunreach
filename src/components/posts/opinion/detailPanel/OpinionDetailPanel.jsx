import { useMemo } from "react";
import VisuallyHidden from "@/components/a11y/VisuallyHidden";

import styles from "./OpinionDetailPanel.module.css";
import secondaryMetaStyles from "../../shared/styles/PostSecondaryMeta.module.css";
import PostDetailPanel from "../../detailPanel/PostDetailPanel";
import { PostProfileProvider, usePostProfileAction } from "@/components/posts/contexts";
import { useI18n } from "@/i18n/I18nContext";
import { buildInitials } from "./opinionDetailFormatters";
import buildOpinionDetailConfig from "./opinionDetailConfig";
import ReputationBadge from "../../shared/ReputationBadge/ReputationBadge";
import { getOpinionIntegrityState } from "../opinionIntegrityState";
import { getOpinionIntegritySeverity } from "@/features/posts/entities/opinion/opinionIntegrityStatus";import { useOpinionDetailState } from "../hooks/useOpinionDetailState";
import { buildOpinionAfterNews, buildPollOptionToggler } from "../parts/buildOpinionAfterNews";
import { resolvePublishedAt } from "@/contracts/dateResolution";

/**
 * Adapts an opinion entity into the shared post detail panel.
 *
 * Opinion detail adds poll/debate/AMA state, stance controls, special-format
 * metadata, and after-news sections while still delegating the base detail
 * layout, comments, reply modal, and media viewer to `PostDetailPanel`.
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
  useminiHeader = false,
  variant = "default",
  contentComponentProps = {},
  onMediaSelect,
  activeMediaState,
  className = "",
  disableRouteShell = true,
  initialSelectedCommentId = null,
  initialSelectedReplyId = null,
}) {
  const { t } = useI18n();
  const safeOpinion = opinion ?? {};
const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;

  const createdByUser = safeOpinion.createdBy ?? {};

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
    opinionStatusId,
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

  const otherStanceOption = { id: "__stance-other__", label: t("post.pollOptions.other", {}, "Other") };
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
          <VisuallyHidden>{t("composer.attachMediaLabel", {}, "Attach media")}</VisuallyHidden>
        </label>
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}
          aria-pressed={false}
        >
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <VisuallyHidden>{t("composer.addLink", {}, "Add link")}</VisuallyHidden>
        </button>
        {stanceSelectOptions.length ? (
          <div className={styles.commentComposerStanceRow}>
            <select
              className={styles.commentComposerStanceSelect}
              aria-label={t("post.selectStanceLabel", {}, "Select stance")}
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
                  placeholder={t("post.pollOptions.other", {}, "Other")}
                  maxLength={30}
                />
                {stanceDraft ? (
                  <button
                    type="button"
                    className={styles.commentComposerStanceOtherClear}
                    onClick={() => setStanceDraft("")}
                    aria-label={t("post.clearStanceLabel", {}, "Clear stance")}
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
  ...(opinion ?? {}),
  id: opinion.id,
  displayName: displayName ?? "",
  handle: handle ?? "",
  avatarUrl: createdByUser.avatarUrl ?? opinion.avatarUrl ?? null,
  text: safeOpinion.context,
  publishedAt: resolvePublishedAt(safeOpinion),
  media: safeOpinion.media ?? null,
  attachments: {
    media: [],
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
    ? t("post.opinionTypes.poll", {}, "Poll")
    : shouldUseStanceMode
    ? t("post.opinionTypes.debate", {}, "Debate")
    : isAma
    ? t("post.opinionTypes.ama", {}, "AMA")
    : t("post.opinionTypes.opinion", {}, "Opinion");
  const amaStatusDetail = isAma
    ? t("post.amaQuestionsCount", { count: amaQuestions.length }, "{{count}} questions")
    : "";
  const statusDetailLabel = isPoll
    ? pollInfoLabel
    : isAma
    ? amaStatusDetail
    : opinionStatus.detail;
  const integrityState = getOpinionIntegrityState(safeOpinion, { t });
  const statusRow = (
    <div className={styles.metaRowSecondary}>
      <span className={secondaryMetaStyles.statusGroup}>
        {opinionStatusId ? (
          <span
            className={`${styles.metaBadge} ${
              opinionStatusId === "active"
                ? styles.pollStatusActive
                : styles.pollStatusInactive
            }`.trim()}
          >
            {opinionStatus.label}
          </span>
        ) : null}
        {specialFormatMetaLabel ? (
          <span className={styles.metaDetail}>{specialFormatMetaLabel}</span>
        ) : null}
        {statusDetailLabel ? (
          <span className={styles.metaDetail}>{statusDetailLabel}</span>
        ) : null}
        <ReputationBadge
          severity={getOpinionIntegritySeverity(integrityState.status)}
          label={integrityState.label}
          icon={integrityState.icon}
        />
      </span>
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
    onOpenProfile: resolvedOpenProfile,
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
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <PostDetailPanel
      className={panelClassName}
      onBack={onBack}
      item={mappedNews}
      config={detailConfig}
      visibilityRootRef={visibilityRootRef}
      hideHeader={hideHeader}
      useminiHeader={useminiHeader}
      variant={variant}
      onMediaSelect={onMediaSelect}
      activeMediaState={activeMediaState}
      disableRouteShell={disableRouteShell}
      initialSelectedCommentId={initialSelectedCommentId}
      initialSelectedReplyId={initialSelectedReplyId}
      />
    </PostProfileProvider>
  );
}
