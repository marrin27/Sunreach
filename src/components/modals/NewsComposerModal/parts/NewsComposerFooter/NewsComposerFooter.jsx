import {
  useNewsComposerActions,
  useNewsComposerRefs,
  useNewsComposerState,
} from "../../context/NewsComposerContext";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./NewsComposerFooter.module.css";
import sharedStyles from "../../styles/NewsComposerShared.module.css";

/**
 * Renders entry actions, opinion subtype controls, and publish controls.
 *
 * The footer accepts explicit props for focused tests and falls back to composer
 * contexts in production. That keeps nested modal parts decoupled from prop
 * chains while preserving a narrow test seam for individual controls.
 *
 * @param {object} props Optional state/action/ref overrides.
 * @returns {import("react").ReactElement|null} Footer controls, or null when
 * required composer context is missing.
 */
export default function NewsComposerFooter(props) {
  const { t } = useI18n();
  const contextState = useNewsComposerState();
  const contextActions = useNewsComposerActions();
  const contextRefs = useNewsComposerRefs();

  const resolvedState = props.state ?? contextState?.state;
  const resolvedDerived = props.derived ?? contextState?.derived;
  const resolvedActions = props.actions ?? contextActions;
  const resolvedRefs = props.refs ?? contextRefs;

  const shouldRequireAttachments =
    props.shouldRequireAttachments ?? resolvedDerived?.shouldRequireAttachments;
  const activeEntry = props.activeEntry ?? resolvedDerived?.activeEntry;
  const topicButtonTitle = props.topicButtonTitle ?? resolvedDerived?.topicButtonTitle;
  const composerMode = props.composerMode ?? resolvedState?.composerMode;
  const activeOpinionType = props.activeOpinionType ?? resolvedDerived?.activeOpinionType;
  const opinionTypeOptions = props.opinionTypeOptions ?? resolvedDerived?.opinionTypeOptions ?? [];
  const opinionType = props.opinionType ?? resolvedState?.opinionType;
  const isOpinionTypeListOpen = props.isOpinionTypeListOpen ?? resolvedState?.isOpinionTypeListOpen;
  const opinionTypeListStyle = props.opinionTypeListStyle ?? resolvedState?.opinionTypeListStyle;
  const canAddPage = props.canAddPage ?? resolvedDerived?.canAddPage;
  const canPublish = props.canPublish ?? resolvedDerived?.canPublish;
  const isPublishing = props.isPublishing ?? resolvedState?.composerDraft?.isPublishing;
  const isEditingPollPreset = props.isEditingPollPreset ?? resolvedDerived?.isEditingPollPreset;

  const opinionTypeButtonRef = props.opinionTypeButtonRef ?? resolvedRefs?.opinionTypeButtonRef;
  const opinionTypeListRef = props.opinionTypeListRef ?? resolvedRefs?.opinionTypeListRef;
  const fileInputRef = props.fileInputRef ?? resolvedRefs?.fileInputRef;
  const topicInputRef = props.topicInputRef ?? resolvedRefs?.topicInputRef;

  const onAddMediaClick = props.onAddMediaClick ?? resolvedActions?.handleAddMediaClick;
  const onFileSelect = props.onFileSelect ?? resolvedActions?.handleFilesSelected;
  const onToggleLinkInput = props.onToggleLinkInput ?? resolvedActions?.handleToggleLinkInput;
  const onStartTopicEditing = props.onStartTopicEditing ?? resolvedActions?.handleStartTopicEditing;
  const onToggleOpinionTypeList =
    props.onToggleOpinionTypeList ?? (() => resolvedActions?.setIsOpinionTypeListOpen?.((v) => !v));
  const onSelectOpinionType =
    props.onSelectOpinionType ??
    ((value) => {
      resolvedActions?.setOpinionType?.(value);
      resolvedActions?.setIsOpinionTypeListOpen?.(false);
    });
  const onAddPage =
    props.onAddPage ??
    (() => {
      if (canAddPage) {
        resolvedActions?.handleAddComposerPage?.();
      }
    });
  const onFocusTopic = props.onFocusTopic ?? ((ref) => ref?.current?.focus());

  if (!activeEntry || !resolvedState || !resolvedDerived || !resolvedActions || !resolvedRefs) {
    return null;
  }

  return (
    <div className={`${styles.composerFooter} ${styles.composerEntryFooter}`.trim()}>
      <div className={styles.composerToolbar}>
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
          onClick={onAddMediaClick}
          title={t("composer.addMedia", {}, "Añadir imagen o vídeo")}
          aria-label={t("composer.addMedia", {}, "Añadir imagen o vídeo")}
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
          title={t("composer.addLink", {}, "Añadir enlace")}
          aria-label={t("composer.addLink", {}, "Añadir enlace")}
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
            {t("composer.attachmentsRequired", {}, "Añade al menos un recurso multimedia o un enlace.")}
          </span>
          {activeEntry.attachmentError ? (
            <span className={styles.composerError} role="alert">
              {t("composer.attachmentsRequiredError", {}, "Añade al menos un recurso multimedia o un enlace. Este campo no puede quedar vacío.")}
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
              className={`${sharedStyles.composerOpinionTypeButton} ${sharedStyles.composerOpinionTypeButtonActive}`.trim()}
              onClick={onToggleOpinionTypeList}
              disabled={isEditingPollPreset}
              aria-disabled={isEditingPollPreset}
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
                className={sharedStyles.composerOpinionTypeList}
                aria-label={t("composer.opinionFormat", {}, "Formato de opinión")}
                style={opinionTypeListStyle ?? undefined}
              >
                {opinionTypeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={opt.value === opinionType}
                    className={`${sharedStyles.composerOpinionTypeButton} ${
                      opt.value === opinionType
                        ? sharedStyles.composerOpinionTypeButtonActive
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
          title={t("composer.addPageTitle", {}, "Añade una nueva página a esta noticia")}
          aria-label={t("composer.addPage", {}, "Añadir página")}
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
          {isPublishing ? t("composer.publishing", {}, "Publicando...") : t("composer.publish", {}, "Publicar")}
        </button>
      </div>
    </div>
  );
}
