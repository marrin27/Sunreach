import styles from "../NewsComposerModal.module.css";

export default function NewsComposerFooter({
  shouldRequireAttachments,
  activeEntry,
  topicButtonTitle,
  composerMode,
  activeOpinionType,
  opinionTypeOptions,
  opinionType,
  isOpinionTypeListOpen,
  opinionTypeButtonRef,
  opinionTypeListRef,
  opinionTypeListStyle,
  canAddPage,
  canPublish,
  isPublishing,
  onAddMediaClick,
  onFileSelect,
  fileInputRef,
  onToggleLinkInput,
  onStartTopicEditing,
  onFocusTopic,
  topicInputRef,
  onToggleOpinionTypeList,
  onSelectOpinionType,
  onAddPage,
}) {
  return (
    <div className={`${styles.composerFooter} ${styles.composerEntryFooter}`.trim()}>
      <div className={styles.composerToolbar}>
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
          onClick={onAddMediaClick}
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
          onChange={onFileSelect}
          tabIndex={-1}
        />
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
          onClick={onToggleLinkInput}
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
              onFocusTopic(topicInputRef);
            } else {
              onStartTopicEditing();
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
              onClick={onToggleOpinionTypeList}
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
                    onClick={() => onSelectOpinionType(opt.value)}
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
          onClick={onAddPage}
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
          disabled={!canPublish || isPublishing}
          aria-disabled={!canPublish || isPublishing}
        >
          {isPublishing ? "Publicando..." : "Publicar"}
        </button>
      </div>
    </div>
  );
}
