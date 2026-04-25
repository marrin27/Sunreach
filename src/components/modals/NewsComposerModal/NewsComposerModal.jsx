import { MediaCropModal } from "../MediaCropModal";
import {
  NEWS_COMPOSER_MODAL_ARIA_LABEL,
  NEWS_COMPOSER_MODAL_TITLE,
} from "./feature-data";
import { isOpinionPresetNews } from "./NewsComposerModal.helpers";
import styles from "./NewsComposerModal.module.css";
import { NewsComposerProvider } from "./context/NewsComposerContext";
import useNewsComposerController from "./hooks/useNewsComposerController";
import NewsComposerEntriesList from "./parts/NewsComposerEntriesList/NewsComposerEntriesList";
import NewsComposerHeaderBar from "./parts/NewsComposerHeaderBar/NewsComposerHeaderBar";
import NewsComposerModalShell from "./parts/NewsComposerModalShell/NewsComposerModalShell";
import { useI18n } from "../../../shared/contexts/I18nContext";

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
      : t(NEWS_COMPOSER_MODAL_TITLE, {}, "Crear noticia"));
  const resolvedAriaLabel =
    ariaLabel ?? t(NEWS_COMPOSER_MODAL_ARIA_LABEL, {}, "Añadir noticia");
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
