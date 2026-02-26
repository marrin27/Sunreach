import TagChip from "../../TagChip";
import { LIMITS } from "../../../shared/config/constants";
import styles from "../NewsComposerModal.module.css";
import NewsComposerFooter from "./NewsComposerFooter";
import NewsComposerLinkList from "./NewsComposerLinkList";
import NewsComposerMediaGrid from "./NewsComposerMediaGrid";
import NewsComposerPollOptions from "./NewsComposerPollOptions";

export default function NewsComposerEntryEditor({ state, derived, actions, refs, entryContext }) {
  const { composerDraft, isFocused, composerMode, opinionType, pollOptions, pollDurationDays, pollAllowsMultiple, pollError, isOpinionTypeListOpen, opinionTypeListStyle } =
    state;
  const {
    shouldRequireAttachments,
    activeEntry,
    canPublish,
    canAddPage,
    isPollMode,
    isPollOptionLimitReached,
    topicButtonTitle,
    opinionTypeOptions,
    activeOpinionType,
  } = derived;
  const {
    setIsFocused,
    setOpinionType,
    setIsOpinionTypeListOpen,
    setPollAllowsMultiple,
    updateComposerEntry,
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
  } = actions;
  const { opinionTypeButtonRef, opinionTypeListRef, fileInputRef, topicInputRef, linkInputRef, composerTextareaRef } = refs;
  const { entry, limitedMediaItems } = entryContext;

  return (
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
              contentError: value.trim() ? false : previousDraft.contentError,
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
        <span className={`${styles.composerError} ${styles.composerFieldMessage}`.trim()} role="alert">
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
        onCrop={(item) => handleOpenCropModal(composerDraft.activePageIndex, item)}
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
  );
}
