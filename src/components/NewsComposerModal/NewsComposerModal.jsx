import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

import composerStyles from "../../shared/styles/PostComposer.module.css";
import TagChip from "../TagChip";
import styles from "./NewsComposerModal.module.css";

const createInitialComposerState = () => ({
  content: "",
  contentError: false,
  topicValue: "",
  topicDraft: "",
  isEditingTopic: false,
  mediaItems: [],
  linkItems: [],
  isAddingLink: false,
  linkValue: "",
  attachmentError: false,
});

const releaseMediaPreviews = (items) => {
  items.forEach((item) => {
    if (item?.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
  });
};

/**
 * Modal reutilizable que concentra la creación de noticias desde cualquier vista
 * sin alterar la navegación actual. Replica los flujos de adjuntar recursos,
 * añadir enlaces y gestionar la temática ya disponibles en la portada.
 */
const NewsComposerModal = ({ isOpen, onClose, onPublish, currentUser }) => {
  const [composerState, setComposerState] = useState(createInitialComposerState);
  const [isPublishing, setIsPublishing] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const linkInputRef = useRef(null);
  const topicInputRef = useRef(null);

  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, []);

  const resetComposer = useCallback(() => {
    setComposerState((previous) => {
      releaseMediaPreviews(previous.mediaItems);
      return createInitialComposerState();
    });
    setIsPublishing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetComposer();
      return undefined;
    }

    adjustTextareaHeight();
    const frame = requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [adjustTextareaHeight, isOpen, resetComposer]);

  useEffect(() => {
    if (!composerState.isAddingLink) {
      return;
    }

    linkInputRef.current?.focus();
  }, [composerState.isAddingLink]);

  useEffect(() => {
    if (!composerState.isEditingTopic) {
      return;
    }

    topicInputRef.current?.focus();
  }, [composerState.isEditingTopic]);

  const handleClose = useCallback(() => {
    if (isPublishing) {
      return;
    }
    onClose?.();
  }, [isPublishing, onClose]);

  const handleContentChange = (event) => {
    const { value } = event.target;
    setComposerState((previous) => ({
      ...previous,
      content: value,
      contentError: previous.contentError && !value.trim(),
    }));
    adjustTextareaHeight();
  };

  const handleFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const acceptedFiles = files.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    setComposerState((previous) => ({
      ...previous,
      mediaItems: [
        ...previous.mediaItems,
        ...acceptedFiles.map((file, index) => ({
          id: `${Date.now()}-${index}`,
          name: file.name,
          type: file.type.startsWith("video") ? "video" : "image",
          previewUrl: URL.createObjectURL(file),
        })),
      ],
      attachmentError: false,
    }));

    event.target.value = "";
  };

  const handleRemoveMedia = (id) => {
    setComposerState((previous) => {
      const removed = previous.mediaItems.find((item) => item.id === id);
      if (removed) {
        releaseMediaPreviews([removed]);
      }

      return {
        ...previous,
        mediaItems: previous.mediaItems.filter((item) => item.id !== id),
      };
    });
  };

  const handleToggleLinkInput = () => {
    setComposerState((previous) => ({
      ...previous,
      isAddingLink: !previous.isAddingLink,
      linkValue: "",
      attachmentError: false,
    }));
  };

  const handleLinkValueChange = (event) => {
    const { value } = event.target;
    setComposerState((previous) => ({ ...previous, linkValue: value }));
  };

  const handleAddLink = () => {
    setComposerState((previous) => {
      const value = previous.linkValue.trim();
      if (!value) {
        return previous;
      }

      return {
        ...previous,
        linkItems: [
          ...previous.linkItems,
          { id: `${Date.now()}-${previous.linkItems.length}`, url: value },
        ],
        linkValue: "",
        isAddingLink: false,
        attachmentError: false,
      };
    });
  };

  const handleRemoveLink = (id) => {
    setComposerState((previous) => ({
      ...previous,
      linkItems: previous.linkItems.filter((item) => item.id !== id),
    }));
  };

  const handleStartTopicEditing = () => {
    setComposerState((previous) => ({
      ...previous,
      topicDraft: previous.topicValue,
      isEditingTopic: true,
    }));
  };

  const handleConfirmTopic = () => {
    setComposerState((previous) => {
      const trimmed = previous.topicDraft.trim();
      return {
        ...previous,
        topicValue: trimmed,
        topicDraft: trimmed,
        isEditingTopic: false,
      };
    });
  };

  const handleCancelTopicEditing = () => {
    setComposerState((previous) => ({
      ...previous,
      topicDraft: previous.topicValue,
      isEditingTopic: false,
    }));
  };

  const handleRemoveTopic = () => {
    setComposerState((previous) => ({
      ...previous,
      topicValue: "",
      topicDraft: "",
      isEditingTopic: false,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedContent = composerState.content.trim();
    const hasAttachments =
      composerState.mediaItems.length > 0 || composerState.linkItems.length > 0;

    setComposerState((previous) => ({
      ...previous,
      contentError: !trimmedContent,
      attachmentError: !hasAttachments,
    }));

    if (!trimmedContent || !hasAttachments) {
      return;
    }

    setIsPublishing(true);

    const payload = {
      topic: composerState.topicValue.trim() || null,
      text: trimmedContent,
      media: composerState.mediaItems.map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
      })),
      links: composerState.linkItems.map((item) => item.url),
    };

    try {
      const result = await onPublish?.(payload);
      resetComposer();
      onClose?.();
      return result;
    } catch (error) {
      console.error("Error al publicar la noticia", error);
      setIsPublishing(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  const canPublish =
    Boolean(composerState.content.trim()) &&
    (composerState.mediaItems.length > 0 || composerState.linkItems.length > 0) &&
    !isPublishing;

  return (
    <div className={styles.overlay} role="presentation" onClick={handleClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label="Crear noticia"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <span className={styles.title}>Crear noticia</span>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label="Cerrar"
            disabled={isPublishing}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </header>

        <form
          className={`${composerStyles.composer} ${composerStyles.composerModal}`.trim()}
          onSubmit={handleSubmit}
        >
          <div className={composerStyles.composerBody}>
            <span className={composerStyles.composerAvatar} aria-hidden="true">
              {currentUser.initials}
            </span>
            <div className={composerStyles.composerFields}>
              <label
                className={`${composerStyles.composerField} ${
                  composerState.contentError ? composerStyles.composerFieldError : ""
                }`.trim()}
              >
                <textarea
                  ref={textareaRef}
                  className={composerStyles.composerTextarea}
                  placeholder="¿Qué está pasando?"
                  rows={1}
                  value={composerState.content}
                  onChange={handleContentChange}
                  aria-invalid={composerState.contentError || undefined}
                  disabled={isPublishing}
                ></textarea>
              </label>
              {composerState.contentError ? (
                <span
                  className={`${composerStyles.composerError} ${composerStyles.composerFieldMessage}`.trim()}
                  role="alert"
                >
                  Describe la noticia. Este campo no puede quedar vacío.
                </span>
              ) : null}

              <TagChip
                className={composerStyles.composerTopicContainer}
                label={composerState.topicValue}
                isEditing={composerState.isEditingTopic}
                draftValue={composerState.topicDraft}
                onDraftChange={(value) =>
                  setComposerState((previous) => ({ ...previous, topicDraft: value }))
                }
                onConfirm={handleConfirmTopic}
                onCancel={handleCancelTopicEditing}
                onRemove={handleRemoveTopic}
                onEditRequest={handleStartTopicEditing}
                placeholder="Escribe la temática..."
                maxLength={80}
                confirmLabel="Guardar"
                cancelLabel="Cancelar"
                removeAriaLabel="Quitar temática"
                chipAriaLabel="Haz clic para editar la temática"
                inputRef={(node) => {
                  topicInputRef.current = node ?? null;
                }}
              />

              {composerState.isAddingLink ? (
                <div className={composerStyles.composerLinkForm}>
                  <input
                    ref={linkInputRef}
                    type="url"
                    value={composerState.linkValue}
                    onChange={handleLinkValueChange}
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
                    disabled={isPublishing}
                  />
                  <div className={composerStyles.composerLinkActions}>
                    <button type="button" onClick={handleToggleLinkInput} disabled={isPublishing}>
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleAddLink}
                      disabled={!composerState.linkValue.trim() || isPublishing}
                    >
                      Añadir
                    </button>
                  </div>
                </div>
              ) : null}

              {composerState.mediaItems.length > 0 ? (
                <div className={composerStyles.composerMediaGrid}>
                  {composerState.mediaItems.map((item) => (
                    <div key={item.id} className={composerStyles.composerMediaItem}>
                      {item.type === "video" ? (
                        <video
                          src={item.previewUrl}
                          className={composerStyles.composerMedia}
                          muted
                          loop
                          playsInline
                        ></video>
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          className={composerStyles.composerMedia}
                          loading="lazy"
                        />
                      )}
                      <button
                        type="button"
                        className={composerStyles.composerRemoveAttachment}
                        onClick={() => handleRemoveMedia(item.id)}
                        aria-label="Quitar archivo"
                        disabled={isPublishing}
                      >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {composerState.linkItems.length > 0 ? (
                <ul className={composerStyles.composerLinkList}>
                  {composerState.linkItems.map((item) => (
                    <li key={item.id} className={composerStyles.composerLinkItem}>
                      <span className={composerStyles.composerLinkIcon} aria-hidden="true">
                        <i className="fa-solid fa-link"></i>
                      </span>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.url}
                      </a>
                      <button
                        type="button"
                        className={composerStyles.composerRemoveLink}
                        onClick={() => handleRemoveLink(item.id)}
                        aria-label="Quitar enlace"
                        disabled={isPublishing}
                      >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className={composerStyles.composerFooter}>
            <div className={composerStyles.composerToolbar}>
              <button
                type="button"
                className={`${composerStyles.composerActionButton} ${composerStyles.composerActionButtonRequired}`.trim()}
                onClick={() => fileInputRef.current?.click()}
                title="Añadir imagen o vídeo"
                aria-label="Añadir imagen o vídeo"
                disabled={isPublishing}
              >
                <i className="fa-regular fa-image" aria-hidden="true"></i>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className={composerStyles.hiddenInput}
                onChange={handleFilesSelected}
                tabIndex={-1}
              />
              <button
                type="button"
                className={`${composerStyles.composerActionButton} ${composerStyles.composerActionButtonRequired}`.trim()}
                onClick={handleToggleLinkInput}
                title="Añadir enlace"
                aria-label="Añadir enlace"
                aria-pressed={composerState.isAddingLink}
                disabled={isPublishing}
              >
                <i className="fa-solid fa-link" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                className={`${composerStyles.composerActionButton} ${composerStyles.composerActionButtonOptional}`.trim()}
                onClick={() => {
                  if (composerState.isEditingTopic) {
                    topicInputRef.current?.focus();
                  } else {
                    handleStartTopicEditing();
                  }
                }}
                title={
                  composerState.topicValue
                    ? "Editar temática (opcional)"
                    : "Añadir temática (opcional)"
                }
                aria-label={
                  composerState.topicValue
                    ? "Editar temática (opcional)"
                    : "Añadir temática (opcional)"
                }
                aria-pressed={composerState.isEditingTopic}
                disabled={isPublishing}
              >
                <i className="fa-solid fa-tag" aria-hidden="true"></i>
              </button>
            </div>
            <div className={composerStyles.composerAttachmentFeedback}>
              <span className={composerStyles.composerHelper}>
                Añade al menos un recurso multimedia o un enlace.
              </span>
              {composerState.attachmentError ? (
                <span className={composerStyles.composerError} role="alert">
                  Añade al menos un recurso multimedia o un enlace. Este campo no puede quedar vacío.
                </span>
              ) : null}
            </div>
            <button
              type="submit"
              className={composerStyles.composerSubmit}
              disabled={!canPublish}
              aria-disabled={!canPublish}
            >
              {isPublishing ? "Publicando..." : "Publicar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

NewsComposerModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onPublish: PropTypes.func,
  currentUser: PropTypes.shape({
    initials: PropTypes.string,
  }),
};

NewsComposerModal.defaultProps = {
  isOpen: false,
  onClose: undefined,
  onPublish: undefined,
  currentUser: { initials: "" },
};

export default NewsComposerModal;
