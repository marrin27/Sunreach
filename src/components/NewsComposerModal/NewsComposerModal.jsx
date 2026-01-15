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
import ConfirmationDialog from "../ConfirmationDialog";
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
}) {
  const { showFeedback } = useFeedback();
  const [composerDraft, setComposerDraft] = useState(() => createComposerDraft());
  const [isFocused, setIsFocused] = useState(false);
  const [cropModalState, setCropModalState] = useState(null);
  const [cropEditorState, setCropEditorState] = useState(null);
  const [isCropCloseConfirmOpen, setIsCropCloseConfirmOpen] = useState(false);
  const fileInputRef = useRef(null);
  const linkInputRef = useRef(null);
  const topicInputRef = useRef(null);
  const composerTextareaRef = useRef(null);
  const cropContainerRef = useRef(null);
  const cropDragStateRef = useRef(null);

  const resetComposerState = useCallback(
    (nextDraft = createComposerDraft()) => {
      setComposerDraft(nextDraft);
      setIsFocused(false);
      setCropModalState(null);
      setCropEditorState(null);
      setIsCropCloseConfirmOpen(false);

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

  const computeCenteredCrop = useCallback((ratio) => {
    const rect = cropContainerRef.current?.getBoundingClientRect();
    if (!rect || !ratio) {
      return {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
      };
    }

    const containerRatio = rect.width / rect.height;
    let width = 1;
    let height = 1;

    if (containerRatio > ratio) {
      width = ratio / containerRatio;
      height = 1;
    } else {
      width = 1;
      height = containerRatio / ratio;
    }

    return {
      x: (1 - width) / 2,
      y: (1 - height) / 2,
      width,
      height,
    };
  }, []);

  const handleOpenCropModal = useCallback((pageIndex, item) => {
    if (!item || item.type !== "image") {
      return;
    }

    const autoOption = findCropOptionByAspect(item.aspectRatio);
    const defaultCropState = {
      aspectId: autoOption?.id ?? "original",
      aspectRatio: autoOption?.ratio ?? null,
      zoom: 1,
      rect: {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
      },
    };

    setCropModalState({
      pageIndex,
      itemId: item.id,
      previewUrl: item.previewUrl,
      name: item.name,
      aspectRatio: item.aspectRatio ?? null,
      autoOptionId: autoOption?.id ?? null,
      autoAspectRatio: autoOption?.ratio ?? null,
    });
    setCropEditorState(item.crop ? { ...item.crop } : defaultCropState);
  }, []);

  const handleCloseCropModal = useCallback(() => {
    setCropModalState(null);
    setCropEditorState(null);
    setIsCropCloseConfirmOpen(false);
  }, []);

  const handleRequestCloseCropModal = useCallback(() => {
    if (!cropModalState) {
      return;
    }
    setIsCropCloseConfirmOpen(true);
  }, [cropModalState]);

  const handleCancelCropClose = useCallback(() => {
    setIsCropCloseConfirmOpen(false);
  }, []);

  const handleConfirmCropClose = useCallback(() => {
    handleCloseCropModal();
  }, [handleCloseCropModal]);

  const handleConfirmCrop = useCallback(() => {
    if (!cropModalState || !cropEditorState) {
      return;
    }

    updateComposerEntryByIndex(cropModalState.pageIndex, (entry) => ({
      ...entry,
      mediaItems: entry.mediaItems.map((item) =>
        item.id === cropModalState.itemId
          ? {
              ...item,
              crop: {
                ...cropEditorState,
              },
            }
          : item
      ),
    }));
    handleCloseCropModal();
  }, [cropEditorState, cropModalState, handleCloseCropModal, updateComposerEntryByIndex]);

  const handleSelectCropRatio = useCallback(
    (ratioOption) => {
      if (!ratioOption) {
        return;
      }

      setCropEditorState((previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          aspectId: ratioOption.id,
          aspectRatio: ratioOption.ratio,
          rect: computeCenteredCrop(ratioOption.ratio),
        };
      });
    },
    [computeCenteredCrop]
  );

  const handleResetCrop = useCallback(() => {
    if (!cropModalState) {
      return;
    }

    setCropEditorState({
      aspectId: cropModalState.autoOptionId ?? "original",
      aspectRatio: cropModalState.autoAspectRatio ?? null,
      zoom: 1,
      rect: {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
      },
    });
  }, [cropModalState]);

  const handleCropPointerDown = useCallback(
    (event) => {
      if (!cropEditorState) {
        return;
      }

      event.preventDefault();
      const rect = cropContainerRef.current?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      cropDragStateRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        originX: cropEditorState.rect.x,
        originY: cropEditorState.rect.y,
        width: cropEditorState.rect.width,
        height: cropEditorState.rect.height,
        containerWidth: rect.width,
        containerHeight: rect.height,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [cropEditorState]
  );

  const handleCropPointerMove = useCallback((event) => {
    const dragState = cropDragStateRef.current;
    if (!dragState) {
      return;
    }

    const deltaX = (event.clientX - dragState.startX) / dragState.containerWidth;
    const deltaY = (event.clientY - dragState.startY) / dragState.containerHeight;
    const nextX = Math.min(
      Math.max(dragState.originX + deltaX, 0),
      1 - dragState.width
    );
    const nextY = Math.min(
      Math.max(dragState.originY + deltaY, 0),
      1 - dragState.height
    );

    setCropEditorState((previous) =>
      previous
        ? {
            ...previous,
            rect: {
              ...previous.rect,
              x: nextX,
              y: nextY,
            },
          }
        : previous
    );
  }, []);

  const handleCropPointerUp = useCallback((event) => {
    if (!cropDragStateRef.current) {
      return;
    }

    cropDragStateRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }, []);

  useEffect(() => {
    if (!cropModalState || !cropEditorState?.aspectRatio) {
      return;
    }

    if (cropEditorState.rect.width !== 1 || cropEditorState.rect.height !== 1) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setCropEditorState((previous) => {
        if (!previous?.aspectRatio) {
          return previous;
        }
        if (previous.rect.width !== 1 || previous.rect.height !== 1) {
          return previous;
        }

        return {
          ...previous,
          rect: computeCenteredCrop(previous.aspectRatio),
        };
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [cropEditorState, cropModalState, computeCenteredCrop]);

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
            const entryLabel = pageIndex == null ? "#0" : `#${pageIndex + 1}`;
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

  const cropModal = cropModalState ? (
    <div
      className={styles.modalOverlay}
      role="presentation"
      onClick={handleRequestCloseCropModal}
    >
      <div
        className={styles.cropModal}
        role="dialog"
        aria-modal="true"
        aria-label="Seleccionar recorte"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header className={styles.cropModalHeader}>
          <span className={styles.modalTitle}>Seleccionar recorte</span>
          <IconButton
            className={styles.modalClose}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={handleRequestCloseCropModal}
          />
        </header>
        <div className={styles.cropModalBody}>
          <div className={styles.cropStage} ref={cropContainerRef}>
            <img
              src={cropModalState.previewUrl}
              alt={cropModalState.name}
              className={styles.cropImage}
              style={
                cropEditorState?.zoom
                  ? { transform: `scale(${cropEditorState.zoom})` }
                  : undefined
              }
              loading="lazy"
            />
            {cropEditorState ? (
              <div
                className={styles.cropSelection}
                style={{
                  left: `${cropEditorState.rect.x * 100}%`,
                  top: `${cropEditorState.rect.y * 100}%`,
                  width: `${cropEditorState.rect.width * 100}%`,
                  height: `${cropEditorState.rect.height * 100}%`,
                }}
                onPointerDown={handleCropPointerDown}
                onPointerMove={handleCropPointerMove}
                onPointerUp={handleCropPointerUp}
              ></div>
            ) : null}
          </div>
          <div className={styles.cropControls}>
            <div className={styles.cropRatioControls}>
              {CROP_RATIO_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.cropControlButton} ${
                    cropEditorState?.aspectId === option.id
                      ? styles.cropControlButtonActive
                      : ""
                  }`.trim()}
                  onClick={() => handleSelectCropRatio(option)}
                  title={option.label}
                  aria-label={option.label}
                >
                  <span className={styles.cropRatioIcon} data-ratio={option.id}></span>
                </button>
              ))}
              <button
                type="button"
                className={styles.cropControlButton}
                onClick={handleResetCrop}
                title="Restablecer recorte"
                aria-label="Restablecer recorte"
              >
                <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
              </button>
            </div>
            <div className={styles.cropZoomControl}>
              <i className="fa-solid fa-magnifying-glass-minus" aria-hidden="true"></i>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.05"
                value={cropEditorState?.zoom ?? 1}
                onChange={(event) =>
                  setCropEditorState((previous) =>
                    previous
                      ? {
                          ...previous,
                          zoom: Number(event.target.value),
                        }
                      : previous
                  )
                }
                aria-label="Zoom de la imagen"
              />
              <i className="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i>
            </div>
            <button
              type="button"
              className={styles.cropConfirmButton}
              onClick={handleConfirmCrop}
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const cropCloseConfirmModal = (
    <ConfirmationDialog
      isOpen={isCropCloseConfirmOpen}
      title="Descartar ajustes"
      description="Si cierras ahora, se perderán los cambios del recorte. ¿Quieres continuar?"
      confirmLabel="Cerrar"
      cancelLabel="Cancelar"
      closeLabel="Cerrar"
      onCancel={handleCancelCropClose}
      onConfirm={handleConfirmCropClose}
      onClose={handleCancelCropClose}
    />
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
      {cropModal}
      {cropCloseConfirmModal}
    </>
  );
}
