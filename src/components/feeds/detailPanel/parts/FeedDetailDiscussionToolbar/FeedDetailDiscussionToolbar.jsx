import styles from "./FeedDetailDiscussionToolbar.module.css";
import { useI18n } from "../../../../../contexts/I18nContext";

/**
 * Renders evidence controls for contribution/discussion mode.
 *
 * Validation and attachment normalization live in the detail controller; this
 * toolbar only exposes intent, media, and link controls using controller-owned
 * state.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailDiscussionToolbar({
  discussionIntent,
  discussionAttachments,
  discussionError,
  isAddingDiscussionLink,
  discussionLinkDraft,
  discussionIntentOptions,
  onIntentChange,
  onFileSelect,
  onToggleLinkInput,
  onRemoveMedia,
  onRemoveLink,
  onLinkDraftChange,
  onConfirmLink,
}) {
  const { t } = useI18n();
  return (
    <div className={styles.discussionToolbar}>
      <div className={styles.discussionToolbarActions}>
        <div className={styles.discussionToggleGroup}>
          {discussionIntentOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${styles.discussionSwitchButton} ${discussionIntent === option.id ? styles.discussionSwitchButtonActive : ""}`.trim()}
              onClick={() => onIntentChange(option.id)}
            >
              <i className={option.icon} aria-hidden="true"></i>
              <span className={styles.discussionSwitchLabel}>{option.label}</span>
            </button>
          ))}
        </div>
        <label className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}>
          <input type="file" accept="image/*,video/*" multiple hidden onChange={onFileSelect} />
          <i className="fa-regular fa-image" aria-hidden="true"></i>
          <span className={styles.discussionSwitchLabelSrOnly}>{t("composer.attachMediaLabel", {}, "Adjuntar multimedia")}</span>
        </label>
        <button type="button" className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()} onClick={onToggleLinkInput}>
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className={styles.discussionSwitchLabelSrOnly}>{t("composer.addLinkLabel", {}, "Añadir enlace")}</span>
        </button>
      </div>
      <div className={styles.discussionFields}>
        {(discussionAttachments.media ?? []).length ? (
          <div className={styles.discussionMediaGrid}>
            {(discussionAttachments.media ?? []).map((media) => (
              <div key={media.id} className={styles.discussionMediaItem}>
                <img src={media.url} alt={media.name ?? t("common.attachment", {}, "Adjunto")} className={styles.discussionMedia} />
                <button type="button" className={styles.discussionRemoveAttachment} onClick={() => onRemoveMedia(media.id)}>
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </div>
            ))}
          </div>
        ) : null}
        {(discussionAttachments.links ?? []).length ? (
          <ul className={styles.discussionLinkList}>
            {(discussionAttachments.links ?? []).map((link, index) => (
              <li key={`${link}-${index}`} className={styles.discussionLinkItem}>
                <i className={`fa-solid fa-link ${styles.discussionLinkIcon}`} aria-hidden="true"></i>
                <span className={styles.discussionLinkText}>{link}</span>
                <button type="button" className={styles.discussionRemoveLink} onClick={() => onRemoveLink(index)}>
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {isAddingDiscussionLink ? (
          <div className={styles.discussionLinkInputRow}>
            <input type="url" value={discussionLinkDraft} onChange={(event) => onLinkDraftChange(event.target.value)} placeholder={t("ui.url.placeholder", {}, "https://")} />
            <div className={styles.discussionLinkActions}>
              <button type="button" className={styles.discussionLinkCancel} onClick={onToggleLinkInput}>{t("buttons.cancel", {}, "Cancelar")}</button>
              <button type="button" className={styles.discussionLinkConfirm} onClick={onConfirmLink} disabled={!discussionLinkDraft.trim()}>{t("buttons.add", {}, "Añadir")}</button>
            </div>
          </div>
        ) : null}
        {discussionError ? <p className={styles.discussionError}>{t("composer.attachmentsRequired", {}, "Añade al menos una evidencia multimedia o enlace.")}</p> : null}
      </div>
    </div>
  );
}
