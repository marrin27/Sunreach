import IconButton from "../IconButton";
import TagChip from "../TagChip";
import { MediaCropModal } from "../MediaCropModal";
import {
  NEWS_COMPOSER_MODAL_ARIA_LABEL,
  NEWS_COMPOSER_MODAL_TITLE,
} from "./NewsComposerModal.data";
import styles from "./NewsComposerModal.module.css";
import { LIMITS } from "../../shared/config/constants";
import useNewsComposerController from "./hooks/useNewsComposerController";
import NewsComposerFooter from "./parts/NewsComposerFooter";
import NewsComposerLinkList from "./parts/NewsComposerLinkList";
import NewsComposerMediaGrid from "./parts/NewsComposerMediaGrid";
import NewsComposerPollOptions from "./parts/NewsComposerPollOptions";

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
  const { state, derived, actions, refs } = useNewsComposerController({
    isOpen,
    onClose,
    onPublish,
    presetPost,
    forumContext,
    availableForums,
  });

  const {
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
  } = state;

  const {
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
  } = derived;

  const {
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
  } = actions;

  const {
    forumButtonRef,
    forumListRef,
    opinionTypeButtonRef,
    opinionTypeListRef,
    fileInputRef,
    topicInputRef,
    linkInputRef,
    composerTextareaRef,
  } = refs;

  if (!isOpen) {
    return null;
  }

  const composerClassNames = [styles.composer, styles.composerModal];
  if (isFocused) {
    composerClassNames.push(styles.composerFocused);
  }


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
            const limitedMediaItems = entry.mediaItems.slice(0, LIMITS.postMediaMaxItems);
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

                    <NewsComposerMediaGrid
                      items={limitedMediaItems}
                      canEdit
                      onCrop={(item) =>
                        handleOpenCropModal(composerDraft.activePageIndex, item)
                      }
                      onRemove={(itemId) => handleRemoveAttachment("media", itemId)}
                    />

                    <NewsComposerLinkList
                      links={entry.linkItems}
                      canEdit
                      onRemove={(itemId) => handleRemoveAttachment("links", itemId)}
                    />

                    <NewsComposerPollOptions
                      isPollMode={isPollMode}
                      pollAllowsMultiple={pollAllowsMultiple}
                      pollOptions={pollOptions}
                      pollError={pollError}
                      pollDurationDays={pollDurationDays}
                      isPollOptionLimitReached={isPollOptionLimitReached}
                      onToggleAllowsMultiple={setPollAllowsMultiple}
                      onPollOptionChange={handlePollOptionChange}
                      onRemovePollOption={handleRemovePollOption}
                      onPollDurationChange={handlePollDurationChange}
                      onAddPollOption={handleAddPollOption}
                    />
                    <NewsComposerFooter
                      shouldRequireAttachments={shouldRequireAttachments}
                      activeEntry={activeEntry}
                      topicButtonTitle={topicButtonTitle}
                      composerMode={composerMode}
                      activeOpinionType={activeOpinionType}
                      opinionTypeOptions={opinionTypeOptions}
                      opinionType={opinionType}
                      isOpinionTypeListOpen={isOpinionTypeListOpen}
                      opinionTypeButtonRef={opinionTypeButtonRef}
                      opinionTypeListRef={opinionTypeListRef}
                      opinionTypeListStyle={opinionTypeListStyle}
                      canAddPage={canAddPage}
                      canPublish={canPublish}
                      isPublishing={composerDraft.isPublishing}
                      onAddMediaClick={handleAddMediaClick}
                      onFileSelect={handleFilesSelected}
                      fileInputRef={fileInputRef}
                      onToggleLinkInput={handleToggleLinkInput}
                      onStartTopicEditing={handleStartTopicEditing}
                      onFocusTopic={(ref) => ref.current?.focus()}
                      topicInputRef={topicInputRef}
                      onToggleOpinionTypeList={() => setIsOpinionTypeListOpen((v) => !v)}
                      onSelectOpinionType={(value) => {
                        setOpinionType(value);
                        setIsOpinionTypeListOpen(false);
                      }}
                      onAddPage={() => {
                        if (canAddPage) {
                          handleAddComposerPage();
                        }
                      }}
                    />
                  </>
                ) : (
                  <>
                    {entry.topicValue ? (
                      <span className={styles.composerTopicStatic}>{entry.topicValue}</span>
                    ) : null}
                    {entry.contentValue ? (
                      <p className={styles.composerEntryText}>{entry.contentValue}</p>
                    ) : null}
                    <NewsComposerMediaGrid items={limitedMediaItems} />
                    <NewsComposerLinkList links={entry.linkItems} />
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