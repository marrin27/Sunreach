import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "@/i18n/I18nContext";
import { DISCUSSION_INTENT_OPTIONS } from "../utils/feedDetailConstants";
import { getMediaValidationMessage, validateMediaFile } from "@/utils/mediaValidation";
import { uploadMediaFile } from "@/features/media/repositories";

/**
 * Owns the inline comment composer and discussion-contribution state for a
 * feed detail panel: the comment draft, discussion mode toggle, discussion
 * evidence (attachments/links), and submitting a new comment or discussion.
 *
 * @param {Object} config - Composer config.
 * @param {Object|null} config.currentNews - Current (possibly locally updated) feed entity.
 * @param {Function} config.setCurrentNews - Setter for the parent's currentNews state.
 * @param {boolean} config.resolvedAllowDiscussion - Whether discussion mode is allowed for this entity.
 * @param {string} config.initialConversationMode - Initial conversation mode ("discursion" or "comentarios").
 * @param {Function} [config.onCreateComment] - Optional async comment creation handler.
 * @param {Function} [config.onNewsUpdate] - Called when a local comment updates the entity.
 * @param {Function} config.showFeedback - Feedback/toast handler for upload/validation errors.
 * @param {React.RefObject<HTMLElement>} config.scrollContainerRef - Scroll container scrolled to top when opening a discussion.
 * @returns {Object} Composer state, derived labels, and its handlers.
 */
export function useFeedDetailComposer({
  currentNews,
  setCurrentNews,
  resolvedAllowDiscussion,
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
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [discussionAttachments, setDiscussionAttachments] = useState({ media: [], links: [] });
  const [discussionError, setDiscussionError] = useState(false);
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [discussionLinkDraft, setDiscussionLinkDraft] = useState("");

  const isDiscussionMode = resolvedAllowDiscussion && conversationMode === "discursion";

  useEffect(() => {
    if (!resolvedAllowDiscussion && conversationMode !== "comentarios") {
      setConversationMode("comentarios");
    }
  }, [resolvedAllowDiscussion, conversationMode]);

  useEffect(() => {
    if (conversationMode !== "discursion") {
      setDiscussionError(false);
      return;
    }
    const hasEvidence =
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0);
    if (hasEvidence && discussionError) setDiscussionError(false);
  }, [conversationMode, discussionAttachments, discussionError]);

  const handleConversationModeToggle = useCallback(() => {
    if (!resolvedAllowDiscussion) return;
    setConversationMode((previous) => (previous === "discursion" ? "comentarios" : "discursion"));
    setDiscussionError(false);
  }, [resolvedAllowDiscussion]);

  const handleOpenContributionSection = useCallback(() => {
    if (!resolvedAllowDiscussion) return;
    setConversationMode("discursion");
    setDiscussionError(false);
    requestAnimationFrame(() => {
      if (!scrollContainerRef.current) return;
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, [resolvedAllowDiscussion, scrollContainerRef]);

  const handleDiscussionLinkToggle = useCallback(() => {
    setIsAddingDiscussionLink((previous) => !previous);
  }, []);

  const handleDiscussionLinkConfirm = useCallback(() => {
    const value = discussionLinkDraft.trim();
    if (!value) return;
    setDiscussionAttachments((previous) => ({ ...previous, links: [...(previous.links ?? []), value] }));
    setDiscussionLinkDraft("");
    setIsAddingDiscussionLink(false);
    setDiscussionError(false);
  }, [discussionLinkDraft]);

  const handleDiscussionMediaRemove = useCallback((mediaId) => {
    setDiscussionAttachments((previous) => ({
      ...previous,
      media: (previous.media ?? []).filter((item) => item.id !== mediaId),
    }));
  }, []);

  const handleDiscussionLinkRemove = useCallback((index) => {
    setDiscussionAttachments((previous) => ({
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

    const nextMode = resolvedAllowDiscussion ? conversationMode : "comentarios";
    const isDiscussion = resolvedAllowDiscussion && nextMode === "discursion";
    const attachmentPayload = discussionAttachments;
    const intentPayload = discussionIntent;
    const hasEvidence =
      !isDiscussion ||
      (Array.isArray(attachmentPayload?.media) && attachmentPayload.media.length > 0) ||
      (Array.isArray(attachmentPayload?.links) && attachmentPayload.links.length > 0);

    if (isDiscussion && (!hasEvidence || !intentPayload)) {
      setDiscussionError(true);
      return;
    }

    setIsSubmittingInlineComment(true);
    try {
      let newComment = null;
      if (typeof onCreateComment === "function") {
        newComment = await onCreateComment(targetNewsId, {
          text: trimmedValue,
          mode: nextMode,
          intent: isDiscussion ? intentPayload : undefined,
          attachments: isDiscussion ? attachmentPayload : undefined,
        });
      }
      if (!newComment) {
        const nowIso = new Date().toISOString();
        newComment = {
          id: `local-comment-${Date.now()}`,
          text: trimmedValue,
          newsedAt: nowIso,
          mode: nextMode,
          intent: isDiscussion ? intentPayload : undefined,
          attachments: isDiscussion ? attachmentPayload : undefined,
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
      setDiscussionAttachments({ media: [], links: [] });
      setDiscussionError(false);
      setDiscussionIntent("aclarar");
    } finally {
      setIsSubmittingInlineComment(false);
    }
  }, [conversationMode, currentNews, discussionAttachments, discussionIntent, inlineCommentValue, onCreateComment, onNewsUpdate, resolvedAllowDiscussion, setCurrentNews]);

  const handleDiscussionFilesSelected = useCallback(async (event) => {
    const files = Array.from(event?.target?.files ?? []);
    if (!files.length) return;
    const remainingSlots = Math.max(4 - (discussionAttachments.media?.length ?? 0), 0);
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
        id: result.media?.id ?? `discussion-media-${Date.now()}-${index}`,
        mediaId: result.media?.id ?? null,
        url: previewUrl,
        previewUrl,
        type: isVideo ? "video" : "image",
        name: result.file.name,
        metadata: result.media ?? null,
        aspectRatio: result.aspectRatio ?? null,
        objectFit: result.objectFit ?? null,
      };
    });

    setDiscussionAttachments((previous) => ({
      ...previous,
      media: [...(previous.media ?? []), ...selectedItems],
    }));
    setDiscussionError(false);
    if (event?.target) event.target.value = "";
  }, [discussionAttachments.media?.length, showFeedback]);

  const hasDiscussionEvidence = useMemo(() => {
    if (!isDiscussionMode) return true;
    return (
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0)
    );
  }, [discussionAttachments, isDiscussionMode]);

  const composerPlaceholder = isDiscussionMode
    ? t("feed.discussionContributionPlaceholder", {}, "Escribe una aportación pública")
    : t("feed.publicCommentPlaceholder", {}, "Escribe un comentario público…");
  const composerAriaLabel = isDiscussionMode
    ? t("feed.discussionComposerAria", {}, "Añade una discusión con evidencias")
    : t("feed.publicCommentPlaceholder", {}, "Escribe un comentario público");
  const composerSubmitLabel = isDiscussionMode
    ? t("feed.contributeAction", {}, "Aportar")
    : isSubmittingInlineComment
    ? t("feed.commenting", {}, "Comentando...")
    : t("feed.commentAction", {}, "Comentar");

  const isComposerSubmitDisabled =
    isSubmittingInlineComment || !inlineCommentValue.trim() || (isDiscussionMode && !hasDiscussionEvidence);

  const localizedDiscussionIntentOptions = useMemo(
    () =>
      DISCUSSION_INTENT_OPTIONS.map((option) => ({
        ...option,
        label: t(option.labelKey, {}, option.fallbackLabel ?? option.id),
      })),
    [t]
  );

  const resetForNews = useCallback(() => {
    const nextMode = initialConversationMode === "discursion" ? "discursion" : "comentarios";
    setInlineCommentValue("");
    setConversationMode(nextMode);
    setIsSubmittingInlineComment(false);
    setDiscussionIntent("aclarar");
    setDiscussionAttachments({ media: [], links: [] });
    setDiscussionError(false);
    setIsAddingDiscussionLink(false);
    setDiscussionLinkDraft("");
    return nextMode;
  }, [initialConversationMode]);

  return {
    inlineCommentValue,
    isSubmittingInlineComment,
    conversationMode,
    discussionIntent,
    discussionAttachments,
    discussionError,
    isAddingDiscussionLink,
    discussionLinkDraft,
    setInlineCommentValue,
    setDiscussionIntent,
    setDiscussionLinkDraft,
    isDiscussionMode,
    hasDiscussionEvidence,
    composerPlaceholder,
    composerAriaLabel,
    composerSubmitLabel,
    isComposerSubmitDisabled,
    localizedDiscussionIntentOptions,
    handleConversationModeToggle,
    handleOpenContributionSection,
    handleDiscussionLinkToggle,
    handleDiscussionLinkConfirm,
    handleDiscussionMediaRemove,
    handleDiscussionLinkRemove,
    handleInlineCommentSubmit,
    handleDiscussionFilesSelected,
    resetForNews,
  };
}

export default useFeedDetailComposer;