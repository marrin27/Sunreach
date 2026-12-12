import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useFeedback } from "@/components/feedback/contexts/FeedbackContext.jsx";
import { useI18n } from "@/i18n/I18nContext";
import {
  buildComposerDraftFromPost,
  createComposerDraft,
  createComposerEntry,
  isOpinionPresetPost,
  resolveOpinionTypeFromPresetPost,
  resolvePollOptionsFromPresetPost,
} from "../state/postComposerDraft.js";
import {
  buildPostComposerPayload,
  evaluateComposerEntry,
  getComposerEntries,
  hasInvalidComposerEntries,
  markComposerDraftValidation,
} from "../payload/postComposerPayload.js";
import usePostComposerDropdowns from "./usePostComposerDropdowns.js";
import usePostComposerMedia from "./usePostComposerMedia.js";
import usePostComposerPoll from "./usePostComposerPoll.js";

/**
 * Coordinates the PostComposer modal state, validation, draft editing, and
 * publish payload creation.
 *
 * The controller owns the workflow-level decisions: opening in create or edit
 * mode, locking forum/opinion settings from context, switching between root
 * entry and page entries, validating attachments, and delegating specialized
 * concerns to media, poll, and dropdown hooks.
 *
 * @param {object} params
 * @param {boolean} params.isOpen Whether the modal is currently visible.
 * @param {Function} params.onClose Modal close callback.
 * @param {Function} params.onPublish Publish callback that receives the final
 * composer payload.
 * @param {object|null} params.presetPost Existing entity used when editing.
 * @param {object|null} params.forumContext Forum context that may lock composer
 * mode or audience.
 * @param {Array<object>} params.availableForums Forums available as publish
 * targets.
 * @returns {object} Grouped state, derived values, actions, and refs for the
 * composer provider.
 */
export function usePostComposerController({
  isOpen,
  onClose,
  onPublish,
  presetPost,
  forumContext,
  availableForums,
}) {
  const { t } = useI18n();
  const { showFeedback } = useFeedback();
  const [composerDraft, setComposerDraft] = useState(() => createComposerDraft());
  const [isFocused, setIsFocused] = useState(false);
  const [composerMode, setComposerMode] = useState("noticia");
  const [opinionType, setOpinionType] = useState("default");
  const {
    pollOptions,
    pollDurationDays,
    pollAllowsMultiple,
    pollError,
    filledPollOptionsCount,
    isPollOptionLimitReached: isPollOptionLimitReachedBase,
    clearPollError,
    resetPollState,
    setPollAllowsMultiple,
    handleAddPollOption,
    handlePollDurationChange,
    handlePollOptionChange,
    handleRemovePollOption,
    validatePollForPublish,
    buildPollPayload,
  } = usePostComposerPoll();
  const [selectedForumIds, setSelectedForumIds] = useState([]);
  const dropdowns = usePostComposerDropdowns();
  const {
    isForumListOpen,
    forumListStyle,
    isOpinionTypeListOpen,
    opinionTypeListStyle,
  } = dropdowns.state;
  const {
    forumButtonRef,
    forumListRef,
    opinionTypeButtonRef,
    opinionTypeListRef,
  } = dropdowns.refs;
  const {
    closeDropdowns,
    setIsForumListOpen,
    setIsOpinionTypeListOpen,
  } = dropdowns.actions;
  const linkInputRef = useRef(null);
  const topicInputRef = useRef(null);
  const composerTextareaRef = useRef(null);

  const isEditingPreset = Boolean(presetPost?.id);

  const forcedComposerMode =
    forumContext?.composerMode === "opinion" || forumContext?.composerMode === "noticia"
      ? forumContext.composerMode
      : null;
  const isComposerModeLocked = Boolean(forumContext?.lockComposerMode && forcedComposerMode) || isEditingPreset;
  const isForumAudienceLocked = Boolean(forumContext?.lockForumAudience && forumContext?.forumId) || isEditingPreset;

  const opinionTypeOptions = useMemo(() => {
    const options = [
      { value: "default", label: t("composer.opinionTypes.default", {}, "Sin formato"), icon: "fa-regular fa-message" },
      { value: "ama", label: t("composer.opinionTypes.ama", {}, "AMA"), icon: "fa-solid fa-microphone-lines" },
      { value: "debate", label: t("composer.opinionTypes.debate", {}, "Debate"), icon: "fa-solid fa-scale-balanced" },
      { value: "poll", label: t("composer.opinionTypes.poll", {}, "Encuesta"), icon: "fa-solid fa-square-poll-vertical" },
    ];

    return options;
  }, [t]);

  const activeOpinionType = useMemo(
    () => opinionTypeOptions.find((opt) => opt.value === opinionType) ?? opinionTypeOptions[0],
    [opinionType, opinionTypeOptions]
  );

  useEffect(() => {
    clearPollError();
  }, [clearPollError, composerMode, opinionType]);

  const updateComposerDraft = useCallback((recipe) => {
    setComposerDraft((previous) => recipe(previous));
  }, []);

  // Root content and additional pages share the same entry shape. Updating
  // the active index therefore keeps root/page handlers identical while the
  // draft state remains a single source of truth.
  const updateComposerEntry = useCallback((recipe) => {
    setComposerDraft((previous) => {
      const activeIndex = previous.activePageIndex;

      if (activeIndex == null) {
        const nextEntry = recipe({ ...previous });
        return {
          ...previous,
          ...nextEntry,
        };
      }

      const pages = [...previous.pages];
      const currentPage = pages[activeIndex] ?? createComposerEntry();
      const nextPage = recipe({ ...currentPage });
      pages[activeIndex] = nextPage;

      return {
        ...previous,
        pages,
      };
    });
  }, []);

  const updateComposerEntryByIndex = useCallback((pageIndex, recipe) => {
    setComposerDraft((previous) => {
      if (pageIndex == null) {
        return {
          ...previous,
          ...recipe({ ...previous }),
        };
      }

      const pages = [...previous.pages];
      const currentPage = pages[pageIndex] ?? createComposerEntry();
      const nextPage = recipe({ ...currentPage });
      pages[pageIndex] = nextPage;

      return {
        ...previous,
        pages,
      };
    });
  }, []);

  const {
    cropModalState,
    fileInputRef,
    handleAddMediaClick,
    handleFilesSelected,
    handleOpenCropModal,
    handleCloseCropModal,
    handleConfirmCrop,
    handleRemoveMediaItem,
    resetMediaState,
  } = usePostComposerMedia({
    showFeedback,
    updateComposerEntry,
    updateComposerEntryByIndex,
  });

  const resetComposerState = useCallback(
    (nextDraft = createComposerDraft(), options = {}) => {
      setComposerDraft(nextDraft);
      setIsFocused(false);
      setComposerMode(options.composerMode ?? (forcedComposerMode ?? "noticia"));
      setOpinionType(options.opinionType ?? "default");
      resetPollState(options);
      setSelectedForumIds(() => (forumContext?.forumId ? [forumContext.forumId] : []));
      closeDropdowns();
      resetMediaState();

      if (linkInputRef.current) {
        linkInputRef.current.value = "";
      }
      if (composerTextareaRef.current) {
        composerTextareaRef.current.style.height = "";
      }
    },
    [
      closeDropdowns,
      forcedComposerMode,
      forumContext?.forumId,
      resetMediaState,
      resetPollState,
    ]
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (forcedComposerMode) {
      setComposerMode(forcedComposerMode);
    }

    if (forumContext?.forumId && isForumAudienceLocked) {
      setSelectedForumIds([forumContext.forumId]);
    }
  }, [forcedComposerMode, forumContext?.forumId, isForumAudienceLocked, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // Editing preserves context fixed by the post. Creation adopts only explicit
    // restrictions supplied by the current forum.
    if (presetPost) {
      const isOpinionPreset = isOpinionPresetPost(presetPost);
      const nextOpinionType = isOpinionPreset
        ? resolveOpinionTypeFromPresetPost(presetPost)
        : "default";
      resetComposerState(buildComposerDraftFromPost(presetPost), {
        composerMode: isOpinionPreset ? "opinion" : "noticia",
        opinionType: nextOpinionType,
        pollOptions: nextOpinionType === "poll" ? resolvePollOptionsFromPresetPost(presetPost) : ["", ""],
        pollAllowsMultiple: Boolean(presetPost?.poll?.allowMultiple),
      });
      return;
    }

    resetComposerState(createComposerDraft(), {
      composerMode: forcedComposerMode ?? "noticia",
    });
  }, [forcedComposerMode, isOpen, presetPost, resetComposerState]);

  const resolveComposerEntry = useCallback((draft) => {
    if (draft.activePageIndex == null) {
      return draft;
    }

    return draft.pages[draft.activePageIndex] ?? createComposerEntry();
  }, []);

  const activeEntry = useMemo(() => resolveComposerEntry(composerDraft), [composerDraft, resolveComposerEntry]);

  const adjustTextareaHeight = useCallback(() => {
    const textarea = composerTextareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    adjustTextareaHeight();
  }, [isOpen, adjustTextareaHeight, composerDraft.activePageIndex, activeEntry.contentValue]);

  useEffect(() => {
    if (activeEntry.isAddingLink) {
      linkInputRef.current?.focus();
    }
  }, [activeEntry.isAddingLink]);

  useEffect(() => {
    if (activeEntry.isEditingTopic) {
      topicInputRef.current?.focus();
    }
  }, [activeEntry.isEditingTopic]);

  const handleToggleLinkInput = () => {
    updateComposerEntry((draft) => ({
      ...draft,
      isAddingLink: !draft.isAddingLink,
      linkValue: "",
      attachmentError: false,
    }));
  };

  const handleStartTopicEditing = () => {
    updateComposerEntry((draft) => ({
      ...draft,
      topicDraft: draft.topicValue,
      isEditingTopic: true,
    }));
  };

  const handleConfirmTopic = () => {
    updateComposerEntry((draft) => {
      const trimmed = draft.topicDraft.trim();
      return {
        ...draft,
        topicValue: trimmed,
        topicDraft: trimmed,
        isEditingTopic: false,
      };
    });
  };

  const handleCancelTopicEditing = () => {
    updateComposerEntry((draft) => ({
      ...draft,
      topicDraft: draft.topicValue,
      isEditingTopic: false,
    }));
  };

  const handleRemoveTopic = () => {
    updateComposerEntry((draft) => ({
      ...draft,
      topicValue: "",
      topicDraft: "",
      isEditingTopic: false,
    }));
  };

  const handleAddLink = () => {
    updateComposerEntry((draft) => {
      const trimmed = draft.linkValue.trim();
      if (!trimmed) {
        return {
          ...draft,
          isAddingLink: false,
          linkValue: "",
        };
      }

      return {
        ...draft,
        linkItems: [
          ...draft.linkItems,
          {
            id: `link-${Date.now()}-${draft.linkItems.length}`,
            url: trimmed,
          },
        ],
        isAddingLink: false,
        linkValue: "",
        attachmentError: false,
      };
    });
  };

  const handleRemoveAttachment = (type, id) => {
    if (!id) {
      return;
    }

    if (type === "media") {
      handleRemoveMediaItem(id);
      return;
    }

    if (type === "links") {
      updateComposerEntry((draft) => ({
        ...draft,
        linkItems: draft.linkItems.filter((item) => item.id !== id),
      }));
    }
  };

  const handleAddComposerPage = () => {
    updateComposerDraft((current) => {
      const nextPages = [...current.pages, createComposerEntry()];
      return {
        ...current,
        pages: nextPages,
        // Make the new page active to avoid visual jumps when the user starts
        // typing immediately after adding it.
        activePageIndex: nextPages.length - 1,
      };
    });
    setIsFocused(true);
  };

  const handleSelectComposerPage = (pageIndex) => {
    updateComposerDraft((current) => ({
      ...current,
      activePageIndex: pageIndex,
    }));
  };

  const handleRemoveActiveComposerPage = () => {
    updateComposerDraft((current) => {
      const currentIndex = current.activePageIndex;
      if (currentIndex == null) {
        return current;
      }

      return {
        ...current,
        pages: current.pages.filter((_, index) => index !== currentIndex),
        activePageIndex: null,
      };
    });
  };

  const shouldRequireAttachments = composerMode === "noticia";

  /**
   * Runs validation for the complete draft before building the public payload.
   * Polls are validated separately because they belong to opinion mode and are
   * not part of regular content entries.
   *
   * @returns {Promise<boolean>} `true` only when publishing completes successfully.
   */
  const publishComposer = async () => {
    const entries = getComposerEntries(composerDraft);
    const hasErrors = hasInvalidComposerEntries(entries, { shouldRequireAttachments });

    const isPublishingPoll = composerMode === "opinion" && opinionType === "poll";
    if (!validatePollForPublish({ isPollMode: isPublishingPoll, showFeedback })) {
      return false;
    }

    updateComposerDraft((current) =>
      markComposerDraftValidation(current, { shouldRequireAttachments })
    );

    if (hasErrors) {
      return false;
    }

    updateComposerDraft((current) => ({
      ...current,
      isPublishing: true,
    }));

    const payload = buildPostComposerPayload({
      composerDraft,
      composerMode,
      opinionType,
      pollPayload: buildPollPayload({ isPollMode: isPublishingPoll }),
      selectedForumIds,
    });

    try {
      const result = await onPublish?.(payload);
      return Boolean(result);
    } catch {
      return false;
    } finally {
      updateComposerDraft((current) => ({
        ...current,
        isPublishing: false,
      }));
    }
  };

  const handleModalSubmit = async (event) => {
    event.preventDefault();
    const published = await publishComposer();
    if (published) {
      onClose?.({ published: true });
    }
  };

  const handleClose = () => {
    onClose?.({ published: false });
  };

  const hasAvailableForums = Array.isArray(availableForums) && availableForums.length > 0;
  const forumSelectionLabel = useMemo(() => {
    if (!selectedForumIds.length) {
      return t("composer.allAudiences", {}, "Todas");
    }

    const selectedForum = availableForums.find((forum) => forum.id === selectedForumIds[0]);

    return selectedForum?.title ?? t("composer.allAudiences", {}, "Todas");
  }, [availableForums, selectedForumIds, t]);

  const handleSelectForumTarget = useCallback(
    (forumId) => {
      if (isForumAudienceLocked) {
        return;
      }

      if (forumId === "all") {
        setSelectedForumIds([]);
        setIsForumListOpen(false);
        return;
      }

      if (!forumId) {
        return;
      }

      setSelectedForumIds([forumId]);
      setIsForumListOpen(false);
    },
    [isForumAudienceLocked, setIsForumListOpen]
  );

  const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(activeEntry);
  const hasInvalidEntries = getComposerEntries(composerDraft).some((entry) => {
    const { contentIsEmpty: entryEmpty, attachmentsAreEmpty: entryAttachmentsEmpty } =
      evaluateComposerEntry(entry);
    return entryEmpty || (shouldRequireAttachments && entryAttachmentsEmpty);
  });
  const isPollMode = composerMode === "opinion" && opinionType === "poll";
  const isEditingPollPreset = isEditingPreset && isPollMode;
  const activeFilledPollOptionsCount = isPollMode ? filledPollOptionsCount : 0;
  const isPollOptionLimitReached = isPollMode && isPollOptionLimitReachedBase;
  const canPublish = !hasInvalidEntries && (!isPollMode || activeFilledPollOptionsCount >= 2);
  const canAddPage = shouldRequireAttachments ? !contentIsEmpty && !attachmentsAreEmpty : !contentIsEmpty;
  const hasPages = composerDraft.pages.length > 0;
  const topicButtonTitle = activeEntry.topicValue
    ? t("composer.editTopicOptional", {}, "Edit topic (optional)")
    : t("composer.addTopicOptional", {}, "Add topic (optional)");
  const composerEntries = [
    { entry: composerDraft, pageIndex: null },
    ...composerDraft.pages.map((page, index) => ({
      entry: page,
      pageIndex: index,
    })),
  ];

  const composerClassNames = ["composer", "composerModal", isFocused ? "composerFocused" : ""];

  return {
    state: {
      composerDraft,
      isFocused,
      composerMode,
      opinionType,
      pollOptions,
      pollDurationDays,
      pollAllowsMultiple,
      pollError,
      selectedForumIds,
      isOpinionTypeListOpen,
      opinionTypeListStyle,
      isForumListOpen,
      forumListStyle,
      cropModalState,
    },
    derived: {
      composerClassNames,
      shouldRequireAttachments,
      activeEntry,
      canPublish,
      canAddPage,
      isPollMode,
      isPollOptionLimitReached,
      hasPages,
      topicButtonTitle,
      composerEntries,
      hasAvailableForums,
      forumSelectionLabel,
      opinionTypeOptions,
      activeOpinionType,
      isComposerModeLocked,
      isForumAudienceLocked,
      isEditingPreset,
      isEditingPollPreset,
    },
    actions: {
      setIsFocused,
      setComposerMode,
      setOpinionType,
      setIsForumListOpen,
      setIsOpinionTypeListOpen,
      setPollAllowsMultiple,
      updateComposerEntry,
      handleModalSubmit,
      handleClose,
      handleSelectForumTarget,
      handleSelectComposerPage,
      handleRemoveActiveComposerPage,
      adjustTextareaHeight,
      handleConfirmTopic,
      handleCancelTopicEditing,
      handleRemoveTopic,
      handleStartTopicEditing,
      handleAddLink,
      handleToggleLinkInput,
      handleOpenCropModal,
      handleRemoveAttachment,
      handlePollOptionChange,
      handleRemovePollOption,
      handlePollDurationChange,
      handleAddPollOption,
      handleAddMediaClick,
      handleFilesSelected,
      handleAddComposerPage,
      handleCloseCropModal,
      handleConfirmCrop,
    },
    refs: {
      forumButtonRef,
      forumListRef,
      opinionTypeButtonRef,
      opinionTypeListRef,
      fileInputRef,
      topicInputRef,
      linkInputRef,
      composerTextareaRef,
    },
  };
}

export default usePostComposerController;
