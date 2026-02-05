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
  POLL_DURATION_OPTIONS,
} from "./NewsComposerModal.data";
import {
  CROP_RATIO_OPTIONS,
  buildComposerDraftFromPost,
  createComposerDraft,
  createComposerEntry,
  createPollOption,
  findCropOptionByAspect,
} from "./NewsComposerModal.js";
import styles from "./NewsComposerModal.module.css";
import { LIMITS } from "../../shared/config/constants";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { getPollTimeStatus } from "../../shared/utils/polls";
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
}) {
  const { showFeedback } = useFeedback();
  const [composerDraft, setComposerDraft] = useState(() => createComposerDraft());
  const [isFocused, setIsFocused] = useState(false);
  const [cropModalState, setCropModalState] = useState(null);
  const [pollPreviewNow, setPollPreviewNow] = useState(() => Date.now());
  const fileInputRef = useRef(null);
  const linkInputRef = useRef(null);
  const topicInputRef = useRef(null);
  const composerTextareaRef = useRef(null);

  const resetComposerState = useCallback(
    (nextDraft = createComposerDraft()) => {
      setComposerDraft(nextDraft);
      setIsFocused(false);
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
    []
  );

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
    const pollOptions = Array.isArray(entry.pollOptions) ? entry.pollOptions : [];
    const pollOptionCount = pollOptions.filter((option) =>
      option?.label?.trim()
    ).length;
    const hasPoll = entry.formatType === "opinion" && pollOptionCount >= 2;
    const hasAttachments =
      limitedMediaItems.length > 0 || entry.linkItems.length > 0 || hasPoll;
    const contentIsEmpty = !entry.contentValue.trim();
    const attachmentsAreEmpty = !hasAttachments;

    return {
      limitedMediaItems,
      hasAttachments,
      contentIsEmpty,
      attachmentsAreEmpty,
      pollOptionCount,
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

  const ensurePollOptions = useCallback((options = []) => {
    if (options.length >= 2) {
      return options;
    }
    const nextOptions = [...options];
    while (nextOptions.length < 2) {
      nextOptions.push(createPollOption());
    }
    return nextOptions;
  }, []);

  const handleSelectFormat = (formatType) => {
    updateComposerDraft((current) => ({
      ...current,
      formatType,
      pollOptions:
        formatType === "opinion"
          ? ensurePollOptions(current.pollOptions)
          : current.pollOptions,
      pollDuration: current.pollDuration,
    }));
  };

  const handleAddPollOption = () => {
    updateComposerDraft((current) => {
      if (current.pollOptions.length >= 5) {
        return current;
      }
      return {
        ...current,
        pollOptions: [...current.pollOptions, createPollOption()],
      };
    });
  };

  const handleRemovePollOption = (optionId) => {
    updateComposerDraft((current) => {
      if (current.pollOptions.length <= 2) {
        return current;
      }
      return {
        ...current,
        pollOptions: current.pollOptions.filter((option) => option.id !== optionId),
      };
    });
  };

  const handlePollOptionChange = (optionId, value) => {
    updateComposerDraft((current) => ({
      ...current,
      pollOptions: current.pollOptions.map((option) =>
        option.id === optionId ? { ...option, label: value } : option
      ),
    }));
  };

  const handlePollDurationChange = (value) => {
    updateComposerDraft((current) => ({
      ...current,
      pollDuration: value,
    }));
  };

  useEffect(() => {
    if (!isOpen || composerDraft.formatType !== "opinion") {
      return;
    }
    const interval = setInterval(() => {
      setPollPreviewNow(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, [isOpen, composerDraft.formatType]);

  useEffect(() => {
    if (!isOpen || composerDraft.formatType !== "opinion") {
      return;
    }
    if (composerDraft.pollOptions.length >= 2) {
      return;
    }
    updateComposerDraft((current) => ({
      ...current,
      pollOptions: ensurePollOptions(current.pollOptions),
    }));
  }, [
    composerDraft.formatType,
    composerDraft.pollOptions,
    ensurePollOptions,
    isOpen,
    updateComposerDraft,
  ]);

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
      if (contentIsEmpty || attachmentsAreEmpty) {
        hasErrors = true;
      }
    });

    updateComposerDraft((current) => {
      const nextPages = current.pages.map((page, index) => {
        const target = entries[index + 1] ?? page;
        const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(target);
        return {
          ...page,
          contentError: contentIsEmpty,
          attachmentError: attachmentsAreEmpty,
        };
      });

      const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(current);

      return {
        ...current,
        contentError: contentIsEmpty,
        attachmentError: attachmentsAreEmpty,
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
    const pollOptions = composerDraft.pollOptions
      .map((option) => ({
        id: option.id,
        label: option.label.trim(),
      }))
      .filter((option) => option.label);
    const shouldIncludePoll =
      composerDraft.formatType === "opinion" && pollOptions.length >= 2;
    const pollEndsAt =
      shouldIncludePoll && pollDurationMs
        ? new Date(Date.now() + pollDurationMs).toISOString()
        : null;
    const pollPayload = shouldIncludePoll
      ? {
          allowMultiple: false,
          endsAt: pollEndsAt,
          options: pollOptions.map((option, index) => ({
            id: option.id ?? `poll-option-${Date.now()}-${index}`,
            label: option.label,
            votes: 0,
          })),
        }
      : null;

    const payload = {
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
      poll: pollPayload,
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

  if (!isOpen) {
    return null;
  }

  const composerClassNames = [styles.composer, styles.composerModal];
  if (isFocused) {
    composerClassNames.push(styles.composerFocused);
  }
  const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(activeEntry);
  const hasInvalidEntries = getComposerEntries(composerDraft).some((entry) => {
    const { contentIsEmpty: entryEmpty, attachmentsAreEmpty: entryAttachmentsEmpty } =
      evaluateComposerEntry(entry);
    return entryEmpty || entryAttachmentsEmpty;
  });
  const canPublish = !hasInvalidEntries;
  const canAddPage = !contentIsEmpty && !attachmentsAreEmpty;
  const hasPages = composerDraft.pages.length > 0;
  const topicButtonTitle = activeEntry.topicValue
    ? "Editar temática (opcional)"
    : "Añadir temática (opcional)";
  const isMasterEntry = composerDraft.activePageIndex == null;
  const isOpinionFormat = composerDraft.formatType === "opinion";
  const pollDurationOption = POLL_DURATION_OPTIONS.find(
    (option) => option.id === composerDraft.pollDuration
  );
  const pollDurationMs = pollDurationOption?.ms ?? 0;
  const pollEndsAtPreview =
    isOpinionFormat && pollDurationMs
      ? new Date(pollPreviewNow + pollDurationMs).toISOString()
      : null;
  const pollTimeStatus = pollEndsAtPreview
    ? getPollTimeStatus(pollEndsAtPreview, { now: pollPreviewNow })
    : { label: "", isClosed: false };
  const composerEntries = [
    { entry: composerDraft, pageIndex: null },
    ...composerDraft.pages.map((page, index) => ({
      entry: page,
      pageIndex: index,
    })),
  ];

  const renderComposerFooter = () => (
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
  );

  const composerForm = (
    <form className={composerClassNames.join(" ")} onSubmit={handleModalSubmit}>
      <div className={styles.composerBody}>
        <span className={styles.composerAvatar} aria-hidden="true">
          {currentUser?.initials ?? "TU"}
        </span>
        <div className={styles.composerFields}>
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

                    {isMasterEntry ? (
                      <div className={styles.formatSelector} role="group">
                        <button
                          type="button"
                          className={`${styles.formatOption} ${
                            !isOpinionFormat ? styles.formatOptionActive : ""
                          }`.trim()}
                          onClick={() => handleSelectFormat("news")}
                          aria-pressed={!isOpinionFormat}
                        >
                          Noticia
                        </button>
                        <button
                          type="button"
                          className={`${styles.formatOption} ${
                            isOpinionFormat ? styles.formatOptionActive : ""
                          }`.trim()}
                          onClick={() => handleSelectFormat("opinion")}
                          aria-pressed={isOpinionFormat}
                        >
                          Opinión
                        </button>
                      </div>
                    ) : null}

                    {isMasterEntry && isOpinionFormat ? (
                      <div className={styles.pollPanel}>
                        <div className={styles.pollHeader}>
                          <span className={styles.pollTitle}>Encuesta</span>
                          <button
                            type="button"
                            className={styles.pollAddOption}
                            onClick={handleAddPollOption}
                            disabled={composerDraft.pollOptions.length >= 5}
                            aria-disabled={composerDraft.pollOptions.length >= 5}
                          >
                            Añadir opción
                          </button>
                        </div>
                        <div className={styles.pollOptions}>
                          {composerDraft.pollOptions.map((option, index) => {
                            const shouldHideRemove =
                              composerDraft.pollOptions.length <= 2;
                            return (
                              <div key={option.id} className={styles.pollOptionRow}>
                                <input
                                  type="text"
                                  className={styles.pollOptionInput}
                                  value={option.label}
                                  onChange={(event) =>
                                    handlePollOptionChange(
                                      option.id,
                                      event.target.value
                                    )
                                  }
                                  placeholder={`Opción ${index + 1}`}
                                  maxLength={80}
                                />
                                <button
                                  type="button"
                                  className={`${styles.pollOptionRemove} ${
                                    shouldHideRemove ? styles.pollOptionRemoveHidden : ""
                                  }`.trim()}
                                  onClick={() => handleRemovePollOption(option.id)}
                                  aria-label="Quitar opción"
                                  disabled={shouldHideRemove}
                                  aria-disabled={shouldHideRemove}
                                >
                                  <i
                                    className="fa-solid fa-xmark"
                                    aria-hidden="true"
                                  ></i>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <div className={styles.pollFooter}>
                          <label className={styles.pollDuration}>
                            <span className={styles.pollDurationLabel}>
                              Tiempo límite
                            </span>
                            <select
                              className={styles.pollDurationSelect}
                              value={composerDraft.pollDuration}
                              onChange={(event) =>
                                handlePollDurationChange(event.target.value)
                              }
                            >
                              {POLL_DURATION_OPTIONS.map((option) => (
                                <option key={option.id} value={option.id}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </label>
                          {pollTimeStatus.label ? (
                            <span className={styles.pollTimeStatus}>
                              {pollTimeStatus.label}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ) : null}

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
