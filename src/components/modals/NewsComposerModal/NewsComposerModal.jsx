import { MediaCropModal } from "../MediaCropModal";
import {
  NEWS_COMPOSER_MODAL_ARIA_LABEL,
  NEWS_COMPOSER_MODAL_TITLE,
} from "./config/newsComposerConfig";
import { isOpinionPresetNews } from "./state/newsComposerDraft";
import styles from "./NewsComposerModal.module.css";
import { NewsComposerProvider } from "./context/NewsComposerContext";
import useNewsComposerController from "./hooks/useNewsComposerController";
import NewsComposerEntriesList from "./parts/NewsComposerEntriesList/NewsComposerEntriesList";
import NewsComposerHeaderBar from "./parts/NewsComposerHeaderBar/NewsComposerHeaderBar";
import NewsComposerModalShell from "./parts/NewsComposerModalShell/NewsComposerModalShell";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the complete news composer modal.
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
 * @param {object|null} props.presetNews Existing feed entity when editing.
 * @param {object} props.currentUser Current user data used for the avatar.
 * @param {object|null} [props.forumContext=null] Optional forum publishing
 * constraints.
 * @param {Array<object>} [props.availableForums=[]] Forum audience options.
 * @returns {import("react").ReactElement|null} Composer modal or null when
 * closed.
 */
export default function NewsComposerModal({
  isOpen,
  title,
  ariaLabel,
  onClose,
  onPublish,
  presetNews,
  currentUser,
  forumContext = null,
  availableForums = [],
}) {
  const { t } = useI18n();
  const isEditingPreset = Boolean(presetNews?.id);
  const isOpinionEditPreset = isEditingPreset && isOpinionPresetNews(presetNews);
  const resolvedTitle =
    title ??
    (isEditingPreset
      ? isOpinionEditPreset
        ? t("composer.editOpinionTitle", {}, "Editar opinión")
        : t("composer.editNewsTitle", {}, "Editar noticia")
      : t(NEWS_COMPOSER_MODAL_TITLE, {}, "Crear publicación"));
  const resolvedAriaLabel =
    ariaLabel ?? t(NEWS_COMPOSER_MODAL_ARIA_LABEL, {}, "Crear publicación");
  const { state, derived, actions, refs } = useNewsComposerController({
    isOpen,
    onClose,
    onPublish,
    presetNews,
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
      <NewsComposerProvider
        state={state}
        derived={derived}
        actions={actions}
        refs={refs}
        data={{ availableForums }}
      >
        <NewsComposerModalShell ariaLabel={resolvedAriaLabel} title={resolvedTitle} onClose={handleClose}>
          <form className={composerClassNames.join(" ")} onSubmit={handleModalSubmit}>
            <div className={styles.composerBody}>
              <span className={styles.composerAvatar} aria-hidden="true">
                {currentUser?.initials ?? "TU"}
              </span>
              <div className={styles.composerFields}>
                <NewsComposerHeaderBar
                  state={state}
                  derived={derived}
                  actions={actions}
                  refs={refs}
                  data={{ availableForums }}
                />
                <NewsComposerEntriesList
                  state={state}
                  derived={derived}
                  actions={actions}
                  refs={refs}
                />
              </div>
            </div>
          </form>
        </NewsComposerModalShell>
      </NewsComposerProvider>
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
