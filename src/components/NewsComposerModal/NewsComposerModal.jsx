import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import IconButton from "../IconButton";
import TagChip from "../TagChip";
import { MediaCropModal } from "../MediaCropModal";
import {
  NEWS_COMPOSER_MODAL_ARIA_LABEL,
  NEWS_COMPOSER_MODAL_TITLE,
} from "./NewsComposerModal.data";
import {
  CROP_RATIO_OPTIONS,
  buildComposerDraftFromPost,
  createComposerDraft,
  createComposerEntry,
  findCropOptionByAspect,
} from "./NewsComposerModal.js";
import styles from "./NewsComposerModal.module.css";
import { LIMITS } from "../../shared/config/constants";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../shared/utils/mediaValidation";

export default function NewsComposerModal({
  isOpen,
  title = NEWS_COMPOSER_MODAL_TITLE,
  ariaLabel = NEWS_COMPOSER_MODAL_ARIA_LABEL,
  onClose,
  onPublish,
  presetPost,
  currentUser,
  forumContext = null,
  availableForums = [],
}) {
  const pollOptionLimit = 5;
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

  const forcedComposerMode =
    forumContext?.composerMode === "opinion" || forumContext?.composerMode === "noticia"
      ? forumContext.composerMode
      : null;
  const isComposerModeLocked = Boolean(forumContext?.lockComposerMode && forcedComposerMode);
  const isForumAudienceLocked = Boolean(forumContext?.lockForumAudience && forumContext?.forumId);

  const resetComposerState = useCallback(
    (nextDraft = createComposerDraft()) => {
      setComposerDraft(nextDraft);
      setIsFocused(false);
      setComposerMode(forcedComposerMode ?? "noticia");
      setOpinionType("default");
      setPollOptions(["", ""]);
      setPollDurationDays(3);
      setPollAllowsMultiple(false);
      setPollError("");
      setSelectedForumIds(() =>
        forumContext?.forumId ? [forumContext.forumId] : []
      );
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
      { value: "default", label: "Sin formato", icon: "fa-regular fa-message" },
      { value: "ama", label: "AMA", icon: "fa-solid fa-microphone-lines" },
      { value: "debate", label: "Debate", icon: "fa-solid fa-scale-balanced" },
      { value: "poll", label: "Encuesta", icon: "fa-solid fa-square-poll-vertical" },
    ],
    []
  );

  const activeOpinionType = useMemo(
    () =>
      opinionTypeOptions.find((opt) => opt.value === opinionType) ??
      opinionTypeOptions[0],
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
    // Al cambiar de modo o tipo, limpiamos errores específicos.
    setPollError("");
  }, [composerMode, opinionType]);


  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (presetPost) {
      resetComposerState(buildComposerDraftFromPost(presetPost));
    } else {
      resetComposerState(createComposerDraft());
    }
  }, [isOpen, presetPost, resetComposerState]);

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

  const activeEntry = useMemo(
    () => resolveComposerEntry(composerDraft),
    [composerDraft, resolveComposerEntry]
  );

  const getComposerEntries = useCallback(
    (draft) => [draft, ...(draft.pages ?? [])],
    []
  );

  const evaluateComposerEntry = useCallback((entry) => {
    const limitedMediaItems = entry.mediaItems.slice(0, LIMITS.postMediaMaxItems);
    const hasAttachments =
      limitedMediaItems.length > 0 || entry.linkItems.length > 0;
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

  // Poll option handlers must be declared at the top level, not inside any conditional code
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
      const remainingSlots = Math.max(
        0,
        LIMITS.postMediaMaxItems - draft.mediaItems.length
      );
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
        const message =
          "Rellena al menos 2 opciones para poder publicar la encuesta.";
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
      return "Todas";
    }

    const selectedForum = availableForums.find(
      (forum) => forum.id === selectedForumIds[0]
    );

    return selectedForum?.title ?? "Todas";
  }, [availableForums, selectedForumIds]);

  const handleSelectForumTarget = useCallback((forumId) => {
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
  }, [isForumAudienceLocked]);

  if (!isOpen) {
    return null;
  }

  const composerClassNames = [styles.composer, styles.composerModal];
  if (isFocused) {
    composerClassNames.push(styles.composerFocused);
  }
  const shouldRequireAttachments = composerMode === "noticia";
  const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(activeEntry);
  const hasInvalidEntries = getComposerEntries(composerDraft).some((entry) => {
    const { contentIsEmpty: entryEmpty, attachmentsAreEmpty: entryAttachmentsEmpty } =
      evaluateComposerEntry(entry);
    return entryEmpty || (shouldRequireAttachments && entryAttachmentsEmpty);
  });
  const isPollMode = composerMode === "opinion" && opinionType === "poll";
  const filledPollOptionsCount = isPollMode
    ? pollOptions.map((opt) => opt.trim()).filter(Boolean).length
    : 0;
  const isPollOptionLimitReached = isPollMode && pollOptions.length >= pollOptionLimit;
  const canPublish =
    !hasInvalidEntries && (!isPollMode || filledPollOptionsCount >= 2);
  const canAddPage = shouldRequireAttachments
    ? !contentIsEmpty && !attachmentsAreEmpty
    : !contentIsEmpty;
  const hasPages = composerDraft.pages.length > 0;
  const topicButtonTitle = activeEntry.topicValue
    ? "Editar temática (opcional)"
    : "Añadir temática (opcional)";
  const composerEntries = [
    { entry: composerDraft, pageIndex: null },
    ...composerDraft.pages.map((page, index) => ({
      entry: page,
      pageIndex: index,
    })),
  ];

  const renderPollOptions = () => {
    if (!(composerMode === "opinion" && opinionType === "poll")) {
      return null;
    }

    return (
      <div className={styles.composerPollContainer}>
        <div className={styles.composerPollList}>
          <label className={styles.composerPollToggle}>
            <input
              type="checkbox"
              checked={pollAllowsMultiple}
              onChange={(event) => setPollAllowsMultiple(event.target.checked)}
            />
            <span>{"Respuesta múltiple"}</span>
          </label>
          {pollOptions.map((option, index) => (
            <div key={`poll-option-${index}`} className={styles.composerPollRow}>
              <input
                type="text"
                className={styles.composerPollInput}
                placeholder={`Opción ${index + 1}`}
                value={option}
                onChange={(event) =>
                  handlePollOptionChange(index, event.target.value)
                }
              />
              {pollOptions.length > 2 ? (
                <button
                  type="button"
                  className={styles.composerPollRemove}
                  onClick={() => handleRemovePollOption(index)}
                  aria-label="Eliminar opción"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              ) : (
                <span className={styles.composerPollRemoveSpacer} aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
        {pollError ? (
          <span className={styles.composerError} role="alert">
            {pollError}
          </span>
        ) : null}
        <div className={styles.composerPollFooterRow}>
          <label className={styles.composerPollDuration}>
            <span>Duración (días)</span>
            <input
              type="number"
              min={1}
              max={7}
              value={pollDurationDays}
              onChange={(event) => {
                const nextValue = Number.parseInt(event.target.value, 10);
                if (Number.isNaN(nextValue)) {
                  setPollDurationDays(1);
                  return;
                }
                setPollDurationDays(Math.min(7, Math.max(1, nextValue)));
              }}
            />
          </label>
          <button
            type="button"
            className={styles.composerPollAdd}
            onClick={handleAddPollOption}
            aria-disabled={isPollOptionLimitReached}
            disabled={isPollOptionLimitReached}
          >
            <i className="fa-solid fa-plus" aria-hidden="true"></i>
            <span>Añadir opción</span>
          </button>
        </div>
      </div>
    );
  };

  const renderComposerFooter = () => {
    return (
      <div className={`${styles.composerFooter} ${styles.composerEntryFooter}`.trim()}>
        <div className={styles.composerToolbar}>
          <button
            type="button"
            className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
            onClick={handleAddMediaClick}
            title="Añadir imagen o vídeo"
            aria-label="Añadir imagen o vídeo"
          >
            <i className="fa-regular fa-image" aria-hidden="true"></i>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className={styles.hiddenInput}
            onChange={handleFilesSelected}
            tabIndex={-1}
          />
          <button
            type="button"
            className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
            onClick={handleToggleLinkInput}
            title="Añadir enlace"
            aria-label="Añadir enlace"
            aria-pressed={activeEntry.isAddingLink}
          >
            <i className="fa-solid fa-link" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            className={`${styles.composerActionButton} ${styles.composerActionButtonOptional}`.trim()}
            onClick={() => {
              if (activeEntry.isEditingTopic) {
                topicInputRef.current?.focus();
              } else {
                handleStartTopicEditing();
              }
            }}
            title={topicButtonTitle}
            aria-label={topicButtonTitle}
            aria-pressed={activeEntry.isEditingTopic}
          >
            <i className="fa-solid fa-tag" aria-hidden="true"></i>
          </button>
        </div>
        {shouldRequireAttachments ? (
          <div className={styles.composerAttachmentFeedback}>
            <span className={styles.composerHelper}>
              Añade al menos un recurso multimedia o un enlace.
            </span>
            {activeEntry.attachmentError ? (
              <span className={styles.composerError} role="alert">
                Añade al menos un recurso multimedia o un enlace. Este campo no puede
                quedar vacío.
              </span>
            ) : null}
          </div>
        ) : null}
        {composerMode === "opinion" ? (
          <div className={styles.composerOpinionFooter}>
            <div className={styles.composerOpinionTypeSelect}>
              <button
                ref={opinionTypeButtonRef}
                type="button"
                className={`${styles.composerOpinionTypeButton} ${styles.composerOpinionTypeButtonActive}`.trim()}
                onClick={() => setIsOpinionTypeListOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={isOpinionTypeListOpen}
              >
                <i className={activeOpinionType.icon} aria-hidden="true"></i>
                <span>{activeOpinionType.label}</span>
                <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
              </button>
              {isOpinionTypeListOpen ? (
                <div
                  role="listbox"
                  ref={opinionTypeListRef}
                  className={styles.composerOpinionTypeList}
                  aria-label="Formato de opinión"
                  style={opinionTypeListStyle ?? undefined}
                >
                  {opinionTypeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={opt.value === opinionType}
                      className={`${styles.composerOpinionTypeButton} ${
                        opt.value === opinionType
                          ? styles.composerOpinionTypeButtonActive
                          : ""
                      }`.trim()}
                      onClick={() => {
                        setOpinionType(opt.value);
                        setIsOpinionTypeListOpen(false);
                      }}
                    >
                      <i className={opt.icon} aria-hidden="true"></i>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
        <div className={styles.composerFooterActions}>
          <button
            type="button"
            className={styles.composerAddPage}
            onClick={() => {
              if (canAddPage) {
                handleAddComposerPage();
              }
            }}
            title="Añade una nueva página a esta noticia"
            aria-label="Añadir página"
            aria-disabled={!canAddPage}
            disabled={!canAddPage}
          >
            <i className="fa-solid fa-plus" aria-hidden="true"></i>
          </button>
          <button
            type="submit"
            className={styles.composerSubmit}
            disabled={!canPublish || composerDraft.isPublishing}
            aria-disabled={!canPublish || composerDraft.isPublishing}
          >
            {composerDraft.isPublishing ? "Publicando..." : "Publicar"}
          </button>
        </div>
      </div>
    );
  };

  const composerForm = (
    <form className={composerClassNames.join(" ")} onSubmit={handleModalSubmit}>
      <div className={styles.composerBody}>
        <span className={styles.composerAvatar} aria-hidden="true">
          {currentUser?.initials ?? "TU"}
        </span>
        <div className={styles.composerFields}>
          <div className={styles.composerModesRow}>
            <div className={styles.composerModes}>
              <button
                type="button"
                className={`${styles.composerModeButton} ${
                  composerMode === "noticia" ? styles.composerModeButtonActive : ""
                }`.trim()}
                onClick={() => setComposerMode("noticia")}
                disabled={isComposerModeLocked}
                aria-disabled={isComposerModeLocked}
                aria-pressed={composerMode === "noticia"}
              >
                <i className="fa-regular fa-newspaper" aria-hidden="true"></i>
                <span>Noticia</span>
              </button>
              <button
                type="button"
                className={`${styles.composerModeButton} ${
                  composerMode === "opinion" ? styles.composerModeButtonActive : ""
                }`.trim()}
                onClick={() => setComposerMode("opinion")}
                disabled={isComposerModeLocked}
                aria-disabled={isComposerModeLocked}
                aria-pressed={composerMode === "opinion"}
              >
                <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
                <span>Opinión</span>
              </button>
            </div>
            {hasAvailableForums ? (
              <>
                <div className={styles.composerForumSelect}>
                  <button
                    ref={forumButtonRef}
                    type="button"
                    className={`${styles.composerOpinionTypeButton} ${styles.composerOpinionTypeButtonActive}`.trim()}
                    onClick={() => setIsForumListOpen((v) => !v)}
                    disabled={isForumAudienceLocked}
                    aria-disabled={isForumAudienceLocked}
                    aria-haspopup="listbox"
                    aria-expanded={isForumListOpen}
                  >
                    <span className={styles.composerForumButtonValue}>{forumSelectionLabel}</span>
                    <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
                  </button>
                  {isForumListOpen ? (
                    <div
                      role="listbox"
                      ref={forumListRef}
                      className={`${styles.composerOpinionTypeList} ${styles.composerForumList}`.trim()}
                      aria-label="A quién va dirigido"
                      style={forumListStyle ?? undefined}
                    >
                      {!isForumAudienceLocked ? (
                        <button
                          type="button"
                          role="option"
                          aria-selected={selectedForumIds.length === 0}
                          className={`${styles.composerOpinionTypeButton} ${styles.composerForumOption} ${
                            selectedForumIds.length === 0
                              ? styles.composerOpinionTypeButtonActive
                              : ""
                          }`.trim()}
                          onClick={() => handleSelectForumTarget("all")}
                        >
                          <span className={styles.composerForumOptionMedia} aria-hidden="true">
                            <i className="fa-solid fa-globe"></i>
                          </span>
                          <span className={styles.composerForumOptionText}>Todas</span>
                        </button>
                      ) : null}
                      {availableForums.map((forum) => (
                        <button
                          key={forum.id}
                          type="button"
                          role="option"
                          aria-selected={selectedForumIds[0] === forum.id}
                          className={`${styles.composerOpinionTypeButton} ${styles.composerForumOption} ${
                            selectedForumIds[0] === forum.id
                              ? styles.composerOpinionTypeButtonActive
                              : ""
                          }`.trim()}
                          onClick={() => handleSelectForumTarget(forum.id)}
                        >
                          {forum.bannerUrl ? (
                            <img
                              src={forum.bannerUrl}
                              alt={forum.bannerAlt ?? forum.title}
                              className={styles.composerForumOptionMedia}
                              loading="lazy"
                            />
                          ) : (
                            <span className={styles.composerForumOptionMedia} aria-hidden="true">
                              <i className="fa-solid fa-users"></i>
                            </span>
                          )}
                          <span className={styles.composerForumOptionText}>{forum.title}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>
          {composerEntries.map(({ entry, pageIndex }) => {
            const isActive = composerDraft.activePageIndex === pageIndex;
            const { limitedMediaItems } = evaluateComposerEntry(entry);
            const entryLabel =
              pageIndex == null ? "Página 1" : `Página ${pageIndex + 2}`;
            const entryBadgeClassName =
              pageIndex == null
                ? styles.composerEntryBadgeMaster
                : styles.composerEntryBadgePage;
            const entryClassName = `${styles.composerEntry} ${
              !isActive ? styles.composerEntryInactive : ""
            }`.trim();
            const handleEntryClick = () => {
              if (!isActive) {
                handleSelectComposerPage(pageIndex);
              }
            };

            return (
              <div
                key={pageIndex ?? "master"}
                className={entryClassName}
                onClick={handleEntryClick}
                role={!isActive ? "button" : undefined}
                tabIndex={!isActive ? 0 : undefined}
                onKeyDown={(event) => {
                  if (isActive) {
                    return;
                  }
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleEntryClick();
                  }
                }}
              >
                {hasPages ? (
                  <div className={styles.composerEntryHeader}>
                    <span
                      className={`${styles.composerEntryBadge} ${entryBadgeClassName}`.trim()}
                    >
                      {entryLabel}
                    </span>
                    {pageIndex != null && isActive ? (
                      <button
                        type="button"
                        className={styles.composerEntryRemovePage}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleRemoveActiveComposerPage();
                        }}
                        aria-label="Eliminar página"
                      >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                      </button>
                    ) : null}
                  </div>
                ) : null}
                {isActive ? (
                  <>
                    <label
                      className={`${styles.composerField} ${
                        entry.contentError ? styles.composerFieldError : ""
                      }`.trim()}
                    >
                      <textarea
                        ref={(node) => {
                          composerTextareaRef.current = node;
                          if (node) {
                            adjustTextareaHeight();
                          }
                        }}
                        className={styles.composerTextarea}
                        placeholder="¿Qué está pasando?"
                        rows={1}
                        maxLength={LIMITS.postContentMaxLength}
                        value={entry.contentValue}
                        onChange={(event) => {
                          const { value } = event.target;
                          updateComposerEntry((previousDraft) => ({
                            ...previousDraft,
                            contentValue: value,
                            contentError: value.trim()
                              ? false
                              : previousDraft.contentError,
                          }));
                          adjustTextareaHeight();
                        }}
                        onFocus={() => {
                          setIsFocused(true);
                        }}
                        onBlur={() => {
                          setIsFocused(false);
                        }}
                        aria-invalid={entry.contentError || undefined}
                      ></textarea>
                    </label>
                    {entry.contentError ? (
                      <span
                        className={`${styles.composerError} ${styles.composerFieldMessage}`.trim()}
                        role="alert"
                      >
                        Describe la noticia. Este campo no puede quedar vacío.
                      </span>
                    ) : null}
                    <span
                      className={`${styles.composerDivider} ${
                        isFocused ? styles.composerDividerVisible : ""
                      }`.trim()}
                      aria-hidden="true"
                    ></span>

                    <TagChip
                      className={styles.composerTopicContainer}
                      label={entry.topicValue}
                      isEditing={entry.isEditingTopic}
                      draftValue={entry.topicDraft}
                      onDraftChange={(value) =>
                        updateComposerEntry((previousDraft) => ({
                          ...previousDraft,
                          topicDraft: value,
                        }))
                      }
                      onConfirm={handleConfirmTopic}
                      onCancel={handleCancelTopicEditing}
                      onRemove={handleRemoveTopic}
                      onEditRequest={handleStartTopicEditing}
                      placeholder="Escribe la temática..."
                      maxLength={LIMITS.tagChipMaxLength}
                      confirmLabel="Guardar"
                      cancelLabel="Cancelar"
                      removeAriaLabel="Quitar temática"
                      chipAriaLabel="Haz clic para editar la temática"
                      inputRef={topicInputRef}
                    />

                    {entry.isAddingLink ? (
                      <div className={styles.composerLinkForm}>
                        <input
                          ref={linkInputRef}
                          type="url"
                          value={entry.linkValue}
                          onChange={(event) =>
                            updateComposerEntry((previousDraft) => ({
                              ...previousDraft,
                              linkValue: event.target.value,
                            }))
                          }
                          placeholder="Pega aquí el enlace..."
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              handleAddLink();
                            } else if (event.key === "Escape") {
                              event.preventDefault();
                              handleToggleLinkInput();
                            }
                          }}
                          required
                        />
                        <div className={styles.composerLinkActions}>
                          <button
                            type="button"
                            className={styles.composerLinkCancel}
                            onClick={handleToggleLinkInput}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className={styles.composerLinkConfirm}
                            onClick={handleAddLink}
                            disabled={!entry.linkValue.trim()}
                          >
                            Añadir
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {limitedMediaItems.length > 0 ? (
                      <div
                        className={styles.composerMediaGrid}
                        data-count={limitedMediaItems.length}
                      >
                        {limitedMediaItems.map((item) => (
                          <div
                            key={item.id}
                            className={styles.composerMediaItem}
                            style={
                              item.aspectRatio
                                ? { "--media-aspect-ratio": item.aspectRatio }
                                : undefined
                            }
                          >
                            {item.type === "video" ? (
                              <video
                                src={item.previewUrl}
                                className={styles.composerMedia}
                                style={
                                  item.objectFit
                                    ? { objectFit: item.objectFit }
                                    : undefined
                                }
                                muted
                                loop
                                playsInline
                              ></video>
                            ) : (
                              <img
                                src={item.previewUrl}
                                alt={item.name}
                                className={styles.composerMedia}
                                style={
                                  item.objectFit
                                    ? { objectFit: item.objectFit }
                                    : undefined
                                }
                                loading="lazy"
                              />
                            )}
                            {item.type === "image" ? (
                              <button
                                type="button"
                                className={styles.composerCropAttachment}
                                onClick={() =>
                                  handleOpenCropModal(
                                    composerDraft.activePageIndex,
                                    item
                                  )
                                }
                                aria-label="Seleccionar recorte"
                                title="Seleccionar recorte"
                              >
                                <i className="fa-solid fa-crop" aria-hidden="true"></i>
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className={styles.composerRemoveAttachment}
                              onClick={() => handleRemoveAttachment("media", item.id)}
                              aria-label="Quitar archivo"
                            >
                              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {entry.linkItems.length > 0 ? (
                      <ul className={styles.composerLinkList}>
                        {entry.linkItems.map((item) => (
                          <li key={item.id} className={styles.composerLinkItem}>
                            <span className={styles.composerLinkIcon} aria-hidden="true">
                              <i className="fa-solid fa-link"></i>
                            </span>
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              {item.url}
                            </a>
                            <button
                              type="button"
                              className={styles.composerRemoveLink}
                              onClick={() => handleRemoveAttachment("links", item.id)}
                              aria-label="Quitar enlace"
                            >
                              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                     {renderPollOptions()}
                     {renderComposerFooter()}
                  </>
                ) : (
                  <>
                    {entry.topicValue ? (
                      <span className={styles.composerTopicStatic}>{entry.topicValue}</span>
                    ) : null}
                    {entry.contentValue ? (
                      <p className={styles.composerEntryText}>{entry.contentValue}</p>
                    ) : null}
                    {limitedMediaItems.length > 0 ? (
                      <div
                        className={styles.composerMediaGrid}
                        data-count={limitedMediaItems.length}
                      >
                        {limitedMediaItems.map((item) => (
                          <div
                            key={item.id}
                            className={styles.composerMediaItem}
                            style={
                              item.aspectRatio
                                ? { "--media-aspect-ratio": item.aspectRatio }
                                : undefined
                            }
                          >
                            {item.type === "video" ? (
                              <video
                                src={item.previewUrl}
                                className={styles.composerMedia}
                                style={
                                  item.objectFit
                                    ? { objectFit: item.objectFit }
                                    : undefined
                                }
                                muted
                                loop
                                playsInline
                              ></video>
                            ) : (
                              <img
                                src={item.previewUrl}
                                alt={item.name}
                                className={styles.composerMedia}
                                style={
                                  item.objectFit
                                    ? { objectFit: item.objectFit }
                                    : undefined
                                }
                                loading="lazy"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {entry.linkItems.length > 0 ? (
                      <ul className={styles.composerLinkList}>
                        {entry.linkItems.map((item) => (
                          <li key={item.id} className={styles.composerLinkItem}>
                            <span className={styles.composerLinkIcon} aria-hidden="true">
                              <i className="fa-solid fa-link"></i>
                            </span>
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              {item.url}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </form>
  );

  return (
    <>
      <div className={styles.modalOverlay} role="presentation" onClick={handleClose}>
        <div
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <div className={styles.modalSurface}>
            <header className={styles.modalHeader}>
              <span className={styles.composerModalTitle}>{title}</span>
              <IconButton
                className={styles.modalClose}
                icon="fa-solid fa-xmark"
                label="Cerrar"
                onClick={handleClose}
              />
            </header>
            {composerForm}
          </div>
        </div>
      </div>
      {cropModalState ? (
        <MediaCropModal
          isOpen={Boolean(cropModalState)}
          previewUrl={cropModalState.previewUrl}
          name={cropModalState.name}
          aspectOptions={cropModalState.aspectOptions}
          autoOption={cropModalState.autoOption}
          initialCrop={cropModalState.initialCrop}
          onConfirm={handleConfirmCrop}
          onClose={handleCloseCropModal}
        />
      ) : null}
    </>
  );
}
