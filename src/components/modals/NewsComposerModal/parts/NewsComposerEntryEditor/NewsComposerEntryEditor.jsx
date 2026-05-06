import TagChip from "../../../../uiUtils/TagChip";
import { NEWS_COMPOSER_LIMITS } from "../../newsComposerConfig";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./NewsComposerEntryEditor.module.css";
import NewsComposerFooter from "../NewsComposerFooter/NewsComposerFooter";
import NewsComposerLinkList from "../NewsComposerLinkList/NewsComposerLinkList";
import NewsComposerMediaGrid from "../NewsComposerMediaGrid/NewsComposerMediaGrid";
import NewsComposerPollOptions from "../NewsComposerPollOptions/NewsComposerPollOptions";

/**
 * Renders the editable controls for the currently active composer entry.
 *
 * The editor works for both the root news item and additional pages. Entry
 * mutations are routed through controller recipes so the same UI can update the
 * correct draft target without knowing whether it is editing a page.
 *
 * @param {object} props
 * @param {object} props.state Composer state from the controller.
 * @param {object} props.derived Derived composer values.
 * @param {object} props.actions Composer action handlers.
 * @param {object} props.refs DOM refs for focus and textarea sizing.
 * @param {object} props.entryContext Active entry plus its capped media items.
 * @returns {import("react").ReactElement} Active entry editor.
 */
export default function NewsComposerEntryEditor({ state, derived, actions, refs, entryContext }) {
  const { t } = useI18n();
  const { composerDraft, isFocused, composerMode, opinionType, pollOptions, pollDurationDays, pollAllowsMultiple, pollError, isOpinionTypeListOpen, opinionTypeListStyle } =
    state;
  const {
    shouldRequireAttachments,
    activeEntry,
    canPublish,
    canAddPage,
    isPollMode,
    isPollOptionLimitReached,
    isEditingPollPreset,
    topicButtonTitle,
    opinionTypeOptions,
    activeOpinionType,
  } = derived;
  const {
    setIsFocused,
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
  } = actions;
  const { topicInputRef, linkInputRef, composerTextareaRef } = refs;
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
          placeholder={t("composer.whatsHappening", {}, "¿Qué está pasando?")}
          rows={1}
          maxLength={NEWS_COMPOSER_LIMITS.contentMaxLength}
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
          {t("composer.describeNewsRequired", {}, "Describe la noticia. Este campo no puede quedar vacío.")}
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
        placeholder={t("composer.topicPlaceholder", {}, "Escribe la temática...")}
        confirmLabel={t("buttons.save", {}, "Guardar")}
        cancelLabel={t("buttons.cancel", {}, "Cancelar")}
        removeAriaLabel={t("composer.removeTopic", {}, "Quitar temática")}
        chipAriaLabel={t("composer.editTopicAria", {}, "Haz clic para editar la temática")}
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
            placeholder={t("composer.linkPlaceholder", {}, "Pega aquí el enlace...")}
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
              {t("buttons.cancel", {}, "Cancelar")}
            </button>
            <button
              type="button"
              className={styles.composerLinkConfirm}
              onClick={handleAddLink}
              disabled={!entry.linkValue.trim()}
            >
              {t("buttons.add", {}, "Añadir")}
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
        isEditingPollPreset={isEditingPollPreset}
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
        opinionTypeListStyle={opinionTypeListStyle}
        canAddPage={canAddPage}
        canPublish={canPublish}
        isPublishing={composerDraft.isPublishing}
        isEditingPollPreset={isEditingPollPreset}
      />
    </>
  );
}
