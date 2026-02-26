import { MediaCropModal } from "../MediaCropModal";
import {
  NEWS_COMPOSER_MODAL_ARIA_LABEL,
  NEWS_COMPOSER_MODAL_TITLE,
} from "./NewsComposerModal.data";
import styles from "./NewsComposerModal.module.css";
import { NewsComposerProvider } from "./context/NewsComposerContext";
import useNewsComposerController from "./hooks/useNewsComposerController";
import NewsComposerEntriesList from "./parts/NewsComposerEntriesList";
import NewsComposerHeaderBar from "./parts/NewsComposerHeaderBar";
import NewsComposerModalShell from "./parts/NewsComposerModalShell";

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
        <NewsComposerModalShell ariaLabel={ariaLabel} title={title} onClose={handleClose}>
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
