import { MediaCropModal } from "../MediaCropModal";
import {
  POST_COMPOSER_MODAL_ARIA_LABEL,
  POST_COMPOSER_MODAL_TITLE,
} from "./config/postComposerConfig";
import { isOpinionPresetPost } from "./state/postComposerDraft";
import styles from "./PostComposerModal.module.css";
import { PostComposerProvider } from "./context/PostComposerContext";
import usePostComposerController from "./hooks/usePostComposerController";
import PostComposerEntriesList from "./parts/PostComposerEntriesList/PostComposerEntriesList";
import PostComposerHeaderBar from "./parts/PostComposerHeaderBar/PostComposerHeaderBar";
import PostComposerModalShell from "./parts/PostComposerModalShell/PostComposerModalShell";
import { useI18n } from "@/i18n/I18nContext";
import Avatar from "@/components/uiUtils/Avatar";
import { getCurrentUser } from "@/features/user/repositories/currentUser";

/**
 * Renders the complete post composer modal.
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
 * @param {object|null} props.presetPost Existing post entity when editing.
 * @param {object} props.currentUser Current user data used for the avatar.
 * @param {object|null} [props.forumContext=null] Optional forum publishing
 * constraints.
 * @param {Array<object>} [props.availableForums=[]] Forum audience options.
 * @returns {import("react").ReactElement|null} Composer modal or null when
 * closed.
 */
export default function PostComposerModal({
  isOpen,
  title,
  ariaLabel,
  onClose,
  onPublish,
  presetPost,
  currentUser,
  forumContext = null,
  availableForums = [],
}) {
  const { t } = useI18n();
  const sessionUser = getCurrentUser() ?? currentUser;
  const isEditingPreset = Boolean(presetPost?.id);
  const isOpinionEditPreset = isEditingPreset && isOpinionPresetPost(presetPost);
  const resolvedTitle =
    title ??
    (isEditingPreset
      ? isOpinionEditPreset
        ? t("composer.editOpinionTitle", {}, "Edit opinion")
        : t("composer.editNewsTitle", {}, "Edit post")
      : t(POST_COMPOSER_MODAL_TITLE, {}, "Create post"));
  const resolvedAriaLabel =
    ariaLabel ?? t(POST_COMPOSER_MODAL_ARIA_LABEL, {}, "Create post");
  const { state, derived, actions, refs } = usePostComposerController({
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
      <PostComposerProvider
        state={state}
        derived={derived}
        actions={actions}
        refs={refs}
        data={{ availableForums }}
      >
        <PostComposerModalShell ariaLabel={resolvedAriaLabel} title={resolvedTitle} onClose={handleClose}>
          <form className={composerClassNames.join(" ")} onSubmit={handleModalSubmit}>
            <div className={styles.composerBody}>
              <Avatar
                className={styles.composerAvatar}
                avatarUrl={sessionUser?.avatarUrl}
                displayName={sessionUser?.displayName}
                handle={sessionUser?.handle}
              />
              <div className={styles.composerFields}>
                <PostComposerHeaderBar
                  state={state}
                  derived={derived}
                  actions={actions}
                  refs={refs}
                  data={{ availableForums }}
                />
                <PostComposerEntriesList
                  state={state}
                  derived={derived}
                  actions={actions}
                  refs={refs}
                />
              </div>
            </div>
          </form>
        </PostComposerModalShell>
      </PostComposerProvider>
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
