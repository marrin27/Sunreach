import ContextNoticeBar from "../../../../uiUtils/ContextNoticeBar/ContextNoticeBar";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./FeedDetailMeta.module.css";

/**
 * Renders the docked thread notice when a comment reply thread is selected.
 *
 * The visual offset/progress is updated imperatively by the comment visibility
 * hook, so this component exposes stable data attributes and CSS variables.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
export default function FeedDetailMeta({
  threadNotice,
  isThreadNoticeDocked,
  threadNoticeBarRef,
  onDismiss,
}) {
  const { t } = useI18n();
  
  if (!threadNotice || !isThreadNoticeDocked) {
    return null;
  }

  return (
    <ContextNoticeBar
      ref={threadNoticeBarRef}
      className={styles.threadNoticeBar}
      data-feed-detail-thread-notice="true"
      data-interactive="false"
      style={{
        "--thread-notice-progress": 0,
        "--thread-notice-dock-y": "0px",
      }}
      text={
        <>
          {t("feed.viewingRepliesFrom", {}, "Viendo respuestas de")}{" "}
          <strong>{threadNotice.displayName ?? ""}</strong>.
        </>
      }
      actionLabel={t('feed.closeThread', {}, 'Cerrar hilo')}
      actionAriaLabel={
        threadNotice.displayName
          ? t('feed.closeThreadUser', { name: threadNotice.displayName }, `Cerrar hilo de respuestas de ${threadNotice.displayName}`)
          : t('feed.closeThread', {}, 'Cerrar hilo')
      }
      onAction={onDismiss}
    />
  );
}
