import styles from "./PostDetailContributionToolbar.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders evidence controls for contribution mode.
 *
 * Validation and attachment normalization live in the detail controller; this
 * toolbar only exposes intent, media, and link controls using controller-owned
 * state.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailContributionToolbar({
  contributionIntent,
  contributionAttachments,
  contributionError,
  isAddingContributionLink,
  contributionLinkDraft,
  contributionIntentOptions,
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
    <div className={styles.contributionToolbar}>
      <div className={styles.contributionToolbarActions}>
        <div className={styles.contributionToggleGroup}>
          {contributionIntentOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${styles.contributionSwitchButton} ${contributionIntent === option.id ? styles.contributionSwitchButtonActive : ""}`.trim()}
              onClick={() => onIntentChange(option.id)}
            >
              <i className={option.icon} aria-hidden="true"></i>
              <span className={styles.contributionSwitchLabel}>{option.label}</span>
            </button>
          ))}
        </div>
        <label className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}>
          <input type="file" accept="image/*,video/*" multiple hidden onChange={onFileSelect} />
          <i className="fa-regular fa-image" aria-hidden="true"></i>
          <span className={styles.contributionSwitchLabelSrOnly}>{t("composer.attachMediaLabel", {}, "Attach media")}</span>
        </label>
        <button type="button" className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()} onClick={onToggleLinkInput}>
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className={styles.contributionSwitchLabelSrOnly}>{t("composer.addLink", {}, "Add link")}</span>
        </button>
      </div>
      <div className={styles.contributionFields}>
        {(contributionAttachments.media ?? []).length ? (
          <div className={styles.contributionMediaGrid}>
            {(contributionAttachments.media ?? []).map((media) => (
              <div key={media.id} className={styles.contributionMediaItem}>
                <img src={media.url} alt={media.name ?? t("common.attachment", {}, "Attachment")} className={styles.contributionMedia} />
                <button type="button" className={styles.contributionRemoveAttachment} onClick={() => onRemoveMedia(media.id)}>
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </div>
            ))}
          </div>
        ) : null}
        {(contributionAttachments.links ?? []).length ? (
          <ul className={styles.contributionLinkList}>
            {(contributionAttachments.links ?? []).map((link, index) => (
              <li key={`${link}-${index}`} className={styles.contributionLinkItem}>
                <i className={`fa-solid fa-link ${styles.contributionLinkIcon}`} aria-hidden="true"></i>
                <span className={styles.contributionLinkText}>{link}</span>
                <button type="button" className={styles.contributionRemoveLink} onClick={() => onRemoveLink(index)}>
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {isAddingContributionLink ? (
          <div className={styles.contributionLinkInputRow}>
            <input type="url" value={contributionLinkDraft} onChange={(event) => onLinkDraftChange(event.target.value)} placeholder={t("ui.url.placeholder", {}, "https://")} />
            <div className={styles.contributionLinkActions}>
              <button type="button" className={styles.contributionLinkCancel} onClick={onToggleLinkInput}>{t("buttons.cancel", {}, "Cancel")}</button>
              <button type="button" className={styles.contributionLinkConfirm} onClick={onConfirmLink} disabled={!contributionLinkDraft.trim()}>{t("buttons.add", {}, "Add")}</button>
            </div>
          </div>
        ) : null}
        {contributionError ? <p className={styles.contributionError}>{t("composer.attachmentsRequired", {}, "Add at least one evidence media or link.")}</p> : null}
      </div>
    </div>
  );
}
