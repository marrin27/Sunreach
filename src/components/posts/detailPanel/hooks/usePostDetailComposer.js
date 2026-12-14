import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "@/i18n/I18nContext";
import { CONTRIBUTION_INTENT_OPTIONS } from "../utils/postDetailConstants";
import { getMediaValidationMessage, validateMediaFile } from "@/utils/mediaValidation";
import { useContributionIntent } from "@/components/posts/comments/hooks/useContributionIntent";
import { uploadMediaFile } from "@/features/media/repositories";

/**
 * Owns the inline comment composer and contribution state for a
 * post detail panel: the comment draft, contribution mode toggle, contribution
 * evidence (attachments/links), and submitting a new comment or contribution.
 *
 * @param {Object} config - Composer config.
 * @param {Object|null} config.currentNews - Current (possibly locally updated) post entity.
 * @param {Function} config.setCurrentNews - Setter for the parent's currentNews state.
 * @param {boolean} config.resolvedAllowContribution - Whether contribution mode is allowed for this entity.
 * @param {string} config.initialConversationMode - Initial conversation mode ("contribution" or "comments").
 * @param {Function} [config.onCreateComment] - Optional async comment creation handler.
 * @param {Function} config.onNewsUpdate - Called when a local comment updates the entity.
 * @param {Function} config.showFeedback - Feedback/toast handler for upload/validation errors.
 * @param {React.RefObject<HTMLElement>} config.scrollContainerRef - Scroll container scrolled to top when opening a contribution.
 * @returns {Object} Composer state, derived labels, and its handlers.
 */
export function usePostDetailComposer({
  currentNews,
  setCurrentNews,
  resolvedAllowContribution,
  initialConversationMode,
  onCreateComment,
  onNewsUpdate,
  showFeedback,
  scrollContainerRef,
}) {
  const { t } = useI18n();

  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [conversationMode, setConversationMode] = useState(initialConversationMode);
  const { contributionIntent, setContributionIntent } = useContributionIntent();
  const [contributionAttachments, setContributionAttachments] = useState({ media: [], links: [] });
  const [contributionError, setContributionError] = useState(false);
  const [isAddingContributionLink, setIsAddingContributionLink] = useState(false);
  const [contributionLinkDraft, setContributionLinkDraft] = useState("");

  const isContributionMode = resolvedAllowContribution && conversationMode === "contribution";

  useEffect(() => {
    if (!resolvedAllowContribution && conversationMode !== "comments") {
      setConversationMode("comments");
    }
  }, [resolvedAllowContribution, conversationMode]);

  useEffect(() => {
    if (conversationMode !== "contribution") {
      setContributionError(false);
      return;
    }
    const hasEvidence =
      (Array.isArray(contributionAttachments?.media) && contributionAttachments.media.length > 0) ||
      (Array.isArray(contributionAttachments?.links) && contributionAttachments.links.length > 0);
    if (hasEvidence && contributionError) setContributionError(false);
  }, [conversationMode, contributionAttachments, contributionError]);

  const handleConversationModeToggle = useCallback(() => {
    if (!resolvedAllowContribution) return;
    setConversationMode((previous) => (previous === "contribution" ? "comments" : "contribution"));
    setContributionError(false);
  }, [resolvedAllowContribution]);

  const handleOpenContributionSection = useCallback(() => {
    if (!resolvedAllowContribution) return;
    setConversationMode("contribution");
    setContributionError(false);
    requestAnimationFrame(() => {
      if (!scrollContainerRef.current) return;
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, [resolvedAllowContribution, scrollContainerRef]);

  const handleContributionLinkToggle = useCallback(() => {
    setIsAddingContributionLink((previous) => !previous);
  }, []);

  const handleContributionLinkConfirm = useCallback(() => {
    const value = contributionLinkDraft.trim();
    if (!value) return;
    setContributionAttachments((previous) => ({ ...previous, links: [...(previous.links ?? []), value] }));
    setContributionLinkDraft("");
    setIsAddingContributionLink(false);
    setContributionError(false);
  }, [contributionLinkDraft]);

  const handleContributionMediaRemove = useCallback((mediaId) => {
    setContributionAttachments((previous) => ({
      ...previous,
      media: (previous.media ?? []).filter((item) => item.id !== mediaId),
    }));
  }, []);

  const handleContributionLinkRemove = useCallback((index) => {
    setContributionAttachments((previous) => ({
      ...previous,
      links: (previous.links ?? []).filter((_, linkIndex) => linkIndex !== index),
    }));
  }, []);

  const handleInlineCommentSubmit = useCallback(async (event, sourceNews) => {
    event?.preventDefault?.();
    const baseNews = sourceNews ?? currentNews;
    const targetNewsId = baseNews?.id;
    const trimmedValue = (inlineCommentValue ?? "").trim();
    if (!targetNewsId || !trimmedValue) return;

    const nextMode = resolvedAllowContribution ? conversationMode : "comments";
    const isContribution = resolvedAllowContribution && nextMode === "contribution";
    const attachmentPayload = contributionAttachments;
    const intentPayload = contributionIntent;
    const hasEvidence =
      !isContribution ||
      (Array.isArray(attachmentPayload?.media) && attachmentPayload.media.length > 0) ||
      (Array.isArray(attachmentPayload?.links) && attachmentPayload.links.length > 0);

    if (isContribution && (!hasEvidence || !intentPayload)) {
      setContributionError(true);
      return;
    }

    // A comment is optimistic from the UI: when no async callback is supplied,
    // create a session-local comment and update the entity once. When a callback
    // exists, it owns persistence and supplies the canonical comment shape.
    setIsSubmittingInlineComment(true);
    try {
      let newComment = null;
      if (typeof onCreateComment === "function") {
        newComment = await onCreateComment(targetNewsId, {
          text: trimmedValue,
          mode: nextMode,
          intent: isContribution ? intentPayload : undefined,
          attachments: isContribution ? attachmentPayload : undefined,
        });
      }
      if (!newComment) {
        const nowIso = new Date().toISOString();
        newComment = {
          id: `local-comment-${Date.now()}`,
          text: trimmedValue,
          publishedAt: nowIso,
          updatedAt: nowIso,
          mode: nextMode,
          intent: isContribution ? intentPayload : undefined,
          attachments: isContribution ? attachmentPayload : undefined,
          replies: [],
        };
      }
      const updatedNews = {
        ...baseNews,
        comments: [...(baseNews.comments ?? []), newComment],
        stats: baseNews.stats
          ? { ...baseNews.stats, replies: (baseNews.stats.replies ?? 0) + 1 }
          : baseNews.stats,
      };
      setCurrentNews(updatedNews);
      onNewsUpdate?.(updatedNews);
      setInlineCommentValue("");
      setContributionAttachments({ media: [], links: [] });
      setContributionError(false);
      setContributionIntent("aclarar");
    } finally {
      setIsSubmittingInlineComment(false);
    }
  }, [conversationMode, currentNews, contributionAttachments, contributionIntent, inlineCommentValue, onCreateComment, onNewsUpdate, resolvedAllowContribution, setCurrentNews, setContributionIntent]);

  const handleContributionFilesSelected = useCallback(async (event) => {
    const files = Array.from(event?.target?.files ?? []);
    if (!files.length) return;
    const remainingSlots = Math.max(4 - (contributionAttachments.media?.length ?? 0), 0);
    if (remainingSlots <= 0) return;

    const validationResults = await Promise.all(
      files.map(async (file) => {
        try {
          const result = await validateMediaFile(file);
          return { file, ...result };
        } catch {
          return { file, isValid: false, reason: "format" };
        }
      })
    );

    const validFiles = validationResults.filter((result) => result.isValid).slice(0, remainingSlots);
    const invalidFiles = validationResults.filter((result) => !result.isValid);
    invalidFiles.forEach((result) => showFeedback?.({ message: getMediaValidationMessage(result.file, result.reason) }));

    const uploadResults = await Promise.all(
      validFiles.map(async (result) => {
        try {
          const media = await uploadMediaFile(result.file);
          return { ...result, media };
        } catch {
          showFeedback?.({ message: getMediaValidationMessage(result.file, "format") });
          return null;
        }
      })
    );

    const selectedItems = uploadResults.filter(Boolean).map((result, index) => {
      const previewUrl = result.media?.url ?? URL.createObjectURL(result.file);
      const isVideo = result.file.type?.startsWith("video");
      return {
        id: result.media?.id ?? `contribution-media-${Date.now()}-${index}`,
        mediaId: result.media?.id ?? null,
        url: previewUrl,
        previewUrl,
        type: isVideo ? "video" : "image",
        name: result.file.name,
        metadata: result.media ?? null,
        aspectRatio: result.media?.aspectRatio ?? null,
        objectFit: result.media?.objectFit ?? null,
      };
    });

    setContributionAttachments((previous) => ({
      ...previous,
      media: [...(previous.media ?? []), ...selectedItems],
    }));
    setContributionError(false);
    if (event?.target) event.target.value = "";
  }, [contributionAttachments.media?.length, showFeedback]);

  const hasContributionEvidence = useMemo(() => {
    if (!isContributionMode) return true;
    return (
      (Array.isArray(contributionAttachments?.media) && contributionAttachments.media.length > 0) ||
      (Array.isArray(contributionAttachments?.links) && contributionAttachments.links.length > 0)
    );
  }, [contributionAttachments, isContributionMode]);

  const composerPlaceholder = isContributionMode
    ? t("post.contributionPlaceholder", {}, "Write a public contribution")
    : t("post.publicCommentPlaceholder", {}, "Write a public comment…");
  const composerAriaLabel = isContributionMode
    ? t("post.contributionComposerAria", {}, "Add an evidence-based contribution")
    : t("post.publicCommentPlaceholder", {}, "Write a public comment…");
  const composerSubmitLabel = isContributionMode
    ? t("post.contributeAction", {}, "Contribute")
    : isSubmittingInlineComment
    ? t("post.commenting", {}, "Commenting...")
    : t("post.commentAction", {}, "Comment");

  const isComposerSubmitDisabled =
    isSubmittingInlineComment || !inlineCommentValue.trim() || (isContributionMode && !hasContributionEvidence);

  const localizedContributionIntentOptions = useMemo(
    () =>
      CONTRIBUTION_INTENT_OPTIONS.map((option) => ({
        ...option,
        label: t(option.labelKey, {}, option.fallbackLabel ?? option.id),
      })),
    [t]
  );

  const resetForNews = useCallback(() => {
    const nextMode = initialConversationMode === "contribution" ? "contribution" : "comments";
    setInlineCommentValue("");
    setConversationMode(nextMode);
    setIsSubmittingInlineComment(false);
    setContributionIntent("aclarar");
    setContributionAttachments({ media: [], links: [] });
    setContributionError(false);
    setIsAddingContributionLink(false);
    setContributionLinkDraft("");
    return nextMode;
  }, [initialConversationMode, setContributionIntent]);

  return {
    inlineCommentValue,
    isSubmittingInlineComment,
    conversationMode,
    contributionIntent,
    contributionAttachments,
    contributionError,
    isAddingContributionLink,
    contributionLinkDraft,
    setInlineCommentValue,
    setContributionIntent,
    setContributionLinkDraft,
    isContributionMode,
    hasContributionEvidence,
    composerPlaceholder,
    composerAriaLabel,
    composerSubmitLabel,
    isComposerSubmitDisabled,
    localizedContributionIntentOptions,
    handleConversationModeToggle,
    handleOpenContributionSection,
    handleContributionLinkToggle,
    handleContributionLinkConfirm,
    handleContributionMediaRemove,
    handleContributionLinkRemove,
    handleInlineCommentSubmit,
    handleContributionFilesSelected,
    resetForNews,
  };
}

export default usePostDetailComposer;