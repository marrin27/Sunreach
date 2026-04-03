import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { LIMITS } from "../../../../shared/constants/constants";
import { useFeedback } from "../../../../shared/contexts/FeedbackContext";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../../../shared/utils/mediaValidation";
import {
  CROP_RATIO_OPTIONS,
  buildComposerDraftFromNews,
  createComposerDraft,
  createComposerEntry,
  findCropOptionByAspect,
  isOpinionPresetNews,
  resolveOpinionTypeFromPresetNews,
  resolvePollOptionsFromPresetNews,
} from "../NewsComposerModal.helpers.js";

export function useNewsComposerController({
  isOpen,
  onClose,
  onPublish,
  presetNews,
  forumContext,
  availableForums,
}) {
  const pollOptionLimit = 5;
  const { t } = useI18n();
  const { showFeedback } = useFeedback();
  const [composerDraft, setComposerDraft] = useState(() => createComposerDraft());
  const [isFocused, setIsFocused] = useState(false);
  const [composerMode, setComposerMode] = useState("noticia");
  const [opinionType, setOpinionType] = useState("default");
  const [pollOptions, setPollOptions] = useState(() => ["", ""]);
  const [pollDurationDays, setPollDurationDays] = useState(3);
  const [pollAllowsMultiple, setPollAllowsMultiple] = useState(false);
  const [pollError, setPollError] = useState("");
  const [selectedForumIds, setSelectedForumIds] = useState([]);
  const [isOpinionTypeListOpen, setIsOpinionTypeListOpen] = useState(false);
  const [opinionTypeListStyle, setOpinionTypeListStyle] = useState(null);
  const opinionTypeButtonRef = useRef(null);
  const opinionTypeListRef = useRef(null);
  const [isForumListOpen, setIsForumListOpen] = useState(false);
  const [forumListStyle, setForumListStyle] = useState(null);
  const forumButtonRef = useRef(null);
  const forumListRef = useRef(null);
  const [cropModalState, setCropModalState] = useState(null);
  const fileInputRef = useRef(null);
  const linkInputRef = useRef(null);
  const topicInputRef = useRef(null);
  const composerTextareaRef = useRef(null);

  const isEditingPreset = Boolean(presetNews?.id);

  const forcedComposerMode =
    forumContext?.composerMode === "opinion" || forumContext?.composerMode === "noticia"
      ? forumContext.composerMode
      : null;
  const isComposerModeLocked = Boolean(forumContext?.lockComposerMode && forcedComposerMode) || isEditingPreset;
  const isForumAudienceLocked = Boolean(forumContext?.lockForumAudience && forumContext?.forumId) || isEditingPreset;

  const resetComposerState = useCallback(
    (nextDraft = createComposerDraft(), options = {}) => {
      setComposerDraft(nextDraft);
      setIsFocused(false);
      setComposerMode(options.composerMode ?? (forcedComposerMode ?? "noticia"));
      setOpinionType(options.opinionType ?? "default");
      setPollOptions(options.pollOptions ?? ["", ""]);
      setPollDurationDays(options.pollDurationDays ?? 3);
      setPollAllowsMultiple(options.pollAllowsMultiple ?? false);
      setPollError("");
      setSelectedForumIds(() => (forumContext?.forumId ? [forumContext.forumId] : []));
      setIsOpinionTypeListOpen(false);
      setIsForumListOpen(false);
      setCropModalState(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      if (linkInputRef.current) {
        linkInputRef.current.value = "";
      }
      if (composerTextareaRef.current) {
        composerTextareaRef.current.style.height = "";
      }
    },
    [forcedComposerMode, forumContext?.forumId]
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

  const opinionTypeOptions = useMemo(
    () => [
      { value: "default", label: t("composer.opinionTypes.default", {}, "Sin formato"), icon: "fa-regular fa-message" },
      { value: "ama", label: t("composer.opinionTypes.ama", {}, "AMA"), icon: "fa-solid fa-microphone-lines" },
      { value: "debate", label: t("composer.opinionTypes.debate", {}, "Debate"), icon: "fa-solid fa-scale-balanced" },
      { value: "poll", label: t("composer.opinionTypes.poll", {}, "Encuesta"), icon: "fa-solid fa-square-poll-vertical" },
    ],
    [t]
  );

  const activeOpinionType = useMemo(
    () => opinionTypeOptions.find((opt) => opt.value === opinionType) ?? opinionTypeOptions[0],
    [opinionType, opinionTypeOptions]
  );

  const updateForumListPosition = useCallback(() => {
    const trigger = forumButtonRef.current;
    if (!trigger) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    setForumListStyle({
      top: rect.bottom + 8,
      left: rect.left,
      width: Math.max(rect.width + 48, 320),
    });
  }, []);

  const updateOpinionTypeListPosition = useCallback(() => {
    const trigger = opinionTypeButtonRef.current;
    if (!trigger) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    setOpinionTypeListStyle({
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpinionTypeListOpen) {
      return;
    }
    updateOpinionTypeListPosition();
  }, [isOpinionTypeListOpen, updateOpinionTypeListPosition]);

  useLayoutEffect(() => {
    if (!isForumListOpen) {
      return;
    }
    updateForumListPosition();
  }, [isForumListOpen, updateForumListPosition]);

  useEffect(() => {
    if (!isForumListOpen) {
      return;
    }

    const handleResize = () => updateForumListPosition();
    const handleScroll = () => updateForumListPosition();

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isForumListOpen, updateForumListPosition]);

  useEffect(() => {
    if (!isOpinionTypeListOpen) {
      return;
    }

    const handleResize = () => updateOpinionTypeListPosition();
    const handleScroll = () => updateOpinionTypeListPosition();

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpinionTypeListOpen, updateOpinionTypeListPosition]);

  useEffect(() => {
    if (!isOpinionTypeListOpen) {
      return;
    }

    const handleOutsidePointerDown = (event) => {
      const opinionTrigger = opinionTypeButtonRef.current;
      const opinionMenu = opinionTypeListRef.current;
      const forumTrigger = forumButtonRef.current;
      const forumMenu = forumListRef.current;

      if (opinionTrigger?.contains(event.target) || opinionMenu?.contains(event.target)) {
        return;
      }

      if (forumTrigger?.contains(event.target) || forumMenu?.contains(event.target)) {
        return;
      }

      setIsOpinionTypeListOpen(false);
      setIsForumListOpen(false);
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpinionTypeListOpen(false);
        setIsForumListOpen(false);
        opinionTypeButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpinionTypeListOpen]);

  useEffect(() => {
    setPollError("");
  }, [composerMode, opinionType]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (presetNews) {
      const isOpinionPreset = isOpinionPresetNews(presetNews);
      const nextOpinionType = isOpinionPreset
        ? resolveOpinionTypeFromPresetNews(presetNews)
        : "default";
      resetComposerState(buildComposerDraftFromNews(presetNews), {
        composerMode: isOpinionPreset ? "opinion" : "noticia",
        opinionType: nextOpinionType,
        pollOptions: nextOpinionType === "poll" ? resolvePollOptionsFromPresetNews(presetNews) : ["", ""],
        pollAllowsMultiple: Boolean(presetNews?.poll?.allowMultiple),
      });
      return;
    }

    resetComposerState(createComposerDraft(), {
      composerMode: forcedComposerMode ?? "noticia",
    });
  }, [forcedComposerMode, isOpen, presetNews, resetComposerState]);

  const updateComposerDraft = useCallback((recipe) => {
    setComposerDraft((previous) => recipe(previous));
  }, []);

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

  const resolveComposerEntry = useCallback((draft) => {
    if (draft.activePageIndex == null) {
      return draft;
    }

    return draft.pages[draft.activePageIndex] ?? createComposerEntry();
  }, []);

  const activeEntry = useMemo(() => resolveComposerEntry(composerDraft), [composerDraft, resolveComposerEntry]);

  const getComposerEntries = useCallback((draft) => [draft, ...(draft.pages ?? [])], []);

  const evaluateComposerEntry = useCallback((entry) => {
    const limitedMediaItems = entry.mediaItems.slice(0, LIMITS.newsMediaMaxItems);
    const hasAttachments = limitedMediaItems.length > 0 || entry.linkItems.length > 0;
    const contentIsEmpty = !entry.contentValue.trim();
    const attachmentsAreEmpty = !hasAttachments;

    return {
      limitedMediaItems,
      hasAttachments,
      contentIsEmpty,
      attachmentsAreEmpty,
    };
  }, []);

  const adjustTextareaHeight = useCallback(() => {
    const textarea = composerTextareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "";
    const nextHeight = Math.max(44, textarea.scrollHeight);
    textarea.style.height = `${nextHeight}px`;
  }, []);

  const handlePollOptionChange = useCallback((index, value) => {
    setPollOptions((current) => {
      const nextOptions = [...current];
      nextOptions[index] = value;
      return nextOptions;
    });
    setPollError("");
  }, []);

  const handleAddPollOption = useCallback(() => {
    setPollOptions((current) => {
      if (current.length >= pollOptionLimit) {
        return current;
      }
      return [...current, ""];
    });
  }, [pollOptionLimit]);

  const handleRemovePollOption = useCallback((index) => {
    setPollOptions((current) => current.filter((_, idx) => idx !== index));
    setPollError("");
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

  const handleAddMediaClick = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const acceptedFiles = files.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    const validationResults = await Promise.all(
      acceptedFiles.map(async (file) => {
        try {
          const result = await validateMediaFile(file);
          return { file, ...result };
        } catch (error) {
          console.error("No se pudo validar el archivo multimedia", error);
          return { file, isValid: false, reason: "format" };
        }
      })
    );

    const validFiles = validationResults.filter((result) => result.isValid);
    const invalidFiles = validationResults.filter((result) => !result.isValid);

    if (invalidFiles.length) {
      invalidFiles.forEach((result) => {
        showFeedback?.({
          message: getMediaValidationMessage(result.file, result.reason),
        });
      });
    }

    updateComposerEntry((draft) => {
      const remainingSlots = Math.max(0, LIMITS.newsMediaMaxItems - draft.mediaItems.length);
      const filesToInclude = validFiles.slice(0, remainingSlots);

      return {
        ...draft,
        mediaItems: [
          ...draft.mediaItems,
          ...filesToInclude.map((result, index) => ({
            id: `${Date.now()}-modal-${index}`,
            name: result.file.name,
            type: result.file.type.startsWith("video") ? "video" : "image",
            previewUrl: URL.createObjectURL(result.file),
            aspectRatio: result.aspectRatio ?? null,
            objectFit: result.objectFit ?? null,
          })),
        ],
        attachmentError: false,
      };
    });

    event.target.value = "";
  };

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
      updateComposerEntry((draft) => ({
        ...draft,
        mediaItems: draft.mediaItems.filter((item) => item.id !== id),
      }));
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

  const handleOpenCropModal = useCallback((pageIndex, item) => {
    if (!item || item.type !== "image") {
      return;
    }

    const autoOption = findCropOptionByAspect(item.aspectRatio);

    setCropModalState({
      pageIndex,
      itemId: item.id,
      previewUrl: item.previewUrl,
      name: item.name,
      aspectOptions: CROP_RATIO_OPTIONS,
      autoOption,
      initialCrop: item.crop ? { ...item.crop } : null,
    });
  }, []);

  const handleCloseCropModal = useCallback(() => {
    setCropModalState(null);
  }, []);

  const handleConfirmCrop = useCallback(
    (nextCrop) => {
      if (!cropModalState || !nextCrop) {
        return;
      }

      updateComposerEntryByIndex(cropModalState.pageIndex, (entry) => ({
        ...entry,
        mediaItems: entry.mediaItems.map((item) =>
          item.id === cropModalState.itemId
            ? {
                ...item,
                crop: {
                  ...nextCrop,
                },
              }
            : item
        ),
      }));
      handleCloseCropModal();
    },
    [cropModalState, handleCloseCropModal, updateComposerEntryByIndex]
  );

  const shouldRequireAttachments = composerMode === "noticia";

  const publishComposer = async () => {
    const entries = getComposerEntries(composerDraft);
    let hasErrors = false;

    entries.forEach((entry) => {
      const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(entry);
      if (contentIsEmpty || (shouldRequireAttachments && attachmentsAreEmpty)) {
        hasErrors = true;
      }
    });

    if (composerMode === "opinion" && opinionType === "poll") {
      const filledOptions = pollOptions.map((opt) => opt.trim()).filter(Boolean);
      if (filledOptions.length < 2) {
        const message = "Rellena al menos 2 opciones para poder publicar la encuesta.";
        setPollError(message);
        showFeedback?.(message, { type: "error" });
        return false;
      }
    }

    updateComposerDraft((current) => {
      const nextPages = current.pages.map((page, index) => {
        const target = entries[index + 1] ?? page;
        const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(target);
        return {
          ...page,
          contentError: contentIsEmpty,
          attachmentError: shouldRequireAttachments ? attachmentsAreEmpty : false,
        };
      });

      const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(current);

      return {
        ...current,
        contentError: contentIsEmpty,
        attachmentError: shouldRequireAttachments ? attachmentsAreEmpty : false,
        pages: nextPages,
      };
    });

    if (hasErrors) {
      return false;
    }

    updateComposerDraft((current) => ({
      ...current,
      isPublishing: true,
    }));

    const topic = composerDraft.topicValue.trim();
    const { limitedMediaItems } = evaluateComposerEntry(composerDraft);

    const safePollDurationDays = Math.min(7, Math.max(1, pollDurationDays || 1));
    const pollEndsAt = new Date(
      Date.now() + safePollDurationDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const payload = {
      mode: composerMode,
      opinion:
        composerMode === "opinion"
          ? {
              type: opinionType,
              poll:
                opinionType === "poll"
                  ? {
                      options: pollOptions.map((opt) => opt.trim()).filter(Boolean),
                      allowsMultiple: pollAllowsMultiple,
                      endsAt: pollEndsAt,
                    }
                  : null,
            }
          : null,
      topic: topic || null,
      text: composerDraft.contentValue.trim(),
      media: limitedMediaItems.map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
        previewUrl: item.previewUrl,
        aspectRatio: item.aspectRatio ?? null,
        objectFit: item.objectFit ?? null,
        crop: item.crop ?? null,
      })),
      links: composerDraft.linkItems.map((item) => item.url),
      forumVisibility:
        selectedForumIds.length > 0
          ? {
              forumIds: selectedForumIds,
              onlyInForum: selectedForumIds.length === 1,
            }
          : null,
      pages: composerDraft.pages.map((page, index) => {
        const { limitedMediaItems: pageMediaItems } = evaluateComposerEntry(page);
        const pageTopic = page.topicValue.trim();
        return {
          id: `draft-page-modal-${index}-${Date.now()}`,
          topic: pageTopic || null,
          text: page.contentValue.trim(),
          media: pageMediaItems.map((item) => ({
            id: item.id,
            name: item.name,
            type: item.type,
            previewUrl: item.previewUrl,
            aspectRatio: item.aspectRatio ?? null,
            objectFit: item.objectFit ?? null,
            crop: item.crop ?? null,
          })),
          links: page.linkItems.map((item) => item.url),
        };
      }),
    };

    try {
      const result = await onPublish?.(payload);
      return Boolean(result);
    } catch (error) {
      console.error("Error al publicar la noticia", error);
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
    [isForumAudienceLocked]
  );

  const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(activeEntry);
  const hasInvalidEntries = getComposerEntries(composerDraft).some((entry) => {
    const { contentIsEmpty: entryEmpty, attachmentsAreEmpty: entryAttachmentsEmpty } =
      evaluateComposerEntry(entry);
    return entryEmpty || (shouldRequireAttachments && entryAttachmentsEmpty);
  });
  const isPollMode = composerMode === "opinion" && opinionType === "poll";
  const isEditingPollPreset = isEditingPreset && isPollMode;
  const filledPollOptionsCount = isPollMode ? pollOptions.map((opt) => opt.trim()).filter(Boolean).length : 0;
  const isPollOptionLimitReached = isPollMode && pollOptions.length >= pollOptionLimit;
  const canPublish = !hasInvalidEntries && (!isPollMode || filledPollOptionsCount >= 2);
  const canAddPage = shouldRequireAttachments ? !contentIsEmpty && !attachmentsAreEmpty : !contentIsEmpty;
  const hasPages = composerDraft.pages.length > 0;
  const topicButtonTitle = activeEntry.topicValue
    ? t("composer.editTopicOptional", {}, "Editar temática (opcional)")
    : t("composer.addTopicOptional", {}, "Añadir temática (opcional)");
  const composerEntries = [
    { entry: composerDraft, pageIndex: null },
    ...composerDraft.pages.map((page, index) => ({
      entry: page,
      pageIndex: index,
    })),
  ];

  const composerClassNames = ["composer", "composerModal", isFocused ? "composerFocused" : ""];

  const handlePollDurationChange = (nextValueRaw) => {
    const nextValue = Number.parseInt(nextValueRaw, 10);
    if (Number.isNaN(nextValue)) {
      setPollDurationDays(1);
      return;
    }
    setPollDurationDays(Math.min(7, Math.max(1, nextValue)));
  };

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

export default useNewsComposerController;
