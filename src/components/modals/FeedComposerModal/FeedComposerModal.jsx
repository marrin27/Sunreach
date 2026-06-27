import { MediaCropModal } from "../MediaCropModal";
import {
  FEED_COMPOSER_MODAL_ARIA_LABEL,
  FEED_COMPOSER_MODAL_TITLE,
} from "./config/feedComposerConfig";
import { isOpinionPresetFeed } from "./state/feedComposerDraft";
import styles from "./FeedComposerModal.module.css";
import { FeedComposerProvider } from "./context/FeedComposerContext";
import useFeedComposerController from "./hooks/useFeedComposerController";
import FeedComposerEntriesList from "./parts/FeedComposerEntriesList/FeedComposerEntriesList";
import FeedComposerHeaderBar from "./parts/FeedComposerHeaderBar/FeedComposerHeaderBar";
import FeedComposerModalShell from "./parts/FeedComposerModalShell/FeedComposerModalShell";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the complete feed composer modal.
 *
 * This component is the UI boundary for the composer controller: it resolves
 * edit/create titles, provides controller state to nested parts, and hosts the
 * media crop modal outside the form so crop confirmation stays independent from
 * form submission.
 *
 * @param {object} props
 * @param {boolean} props.isOpen Whether the composer is visible.
 * @param {string} [props.title] Optional title override.
 * @param {string} [props.ariaLabel] Optional dialog aria-label override.
 * @param {Function} props.onClose Close callback.
 * @param {Function} props.onPublish Publish callback receiving the composer
 * payload.
 * @param {object|null} props.presetFeed Existing feed entity when editing.
 * @param {object} props.currentUser Current user data used for the avatar.
 * @param {object|null} [props.forumContext=null] Optional forum publishing
 * constraints.
 * @param {Array<object>} [props.availableForums=[]] Forum audience options.
 * @returns {import("react").ReactElement|null} Composer modal or null when
 * closed.
 */
export default function FeedComposerModal({
  isOpen,
  title,
  ariaLabel,
  onClose,
  onPublish,
  presetFeed,
  currentUser,
  forumContext = null,
  availableForums = [],
}) {
  const { t } = useI18n();
  const isEditingPreset = Boolean(presetFeed?.id);
  const isOpinionEditPreset = isEditingPreset && isOpinionPresetFeed(presetFeed);
  const resolvedTitle =
    title ??
    (isEditingPreset
      ? isOpinionEditPreset
        ? t("composer.editOpinionTitle", {}, "Editar opinión")
        : t("composer.editNewsTitle", {}, "Editar noticia")
      : t(FEED_COMPOSER_MODAL_TITLE, {}, "Crear publicación"));
  const resolvedAriaLabel =
    ariaLabel ?? t(FEED_COMPOSER_MODAL_ARIA_LABEL, {}, "Crear publicación");
  const { state, derived, actions, refs } = useFeedComposerController({
    isOpen,
    onClose,
    onPublish,
    presetFeed,
    forumContext,
    availableForums,
  });

  const { isFocused, cropModalState } = state;
  const { handleModalSubmit, handleClose, handleCloseCropModal, handleConfirmCrop } = actions;

  if (!isOpen) {
    return null;
  }

  const composerClassNames = [styles.composer, styles.composerModal];
  if (isFocused) {
    composerClassNames.push(styles.composerFocused);
  }

  return (
    <>
      <FeedComposerProvider
        state={state}
        derived={derived}
        actions={actions}
        refs={refs}
        data={{ availableForums }}
      >
        <FeedComposerModalShell ariaLabel={resolvedAriaLabel} title={resolvedTitle} onClose={handleClose}>
          <form className={composerClassNames.join(" ")} onSubmit={handleModalSubmit}>
            <div className={styles.composerBody}>
              <span className={styles.composerAvatar} aria-hidden="true">
                {currentUser?.initials ?? "TU"}
              </span>
              <div className={styles.composerFields}>
                <FeedComposerHeaderBar
                  state={state}
                  derived={derived}
                  actions={actions}
                  refs={refs}
                  data={{ availableForums }}
                />
                <FeedComposerEntriesList
                  state={state}
                  derived={derived}
                  actions={actions}
                  refs={refs}
                />
              </div>
            </div>
          </form>
        </FeedComposerModalShell>
      </FeedComposerProvider>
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
