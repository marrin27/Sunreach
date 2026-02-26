import ContextNoticeBar from "../../../../uiUtils/ContextNoticeBar/ContextNoticeBar";
import styles from "./FeedDetailMeta.module.css";

export default function FeedDetailMeta({
  threadNotice,
  isThreadNoticeDocked,
  threadNoticeBarRef,
  onDismiss,
}) {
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
          Viendo respuestas de <strong>{threadNotice.displayName ?? ""}</strong>.
        </>
      }
      actionLabel="Cerrar hilo"
      actionAriaLabel={
        threadNotice.displayName
          ? `Cerrar hilo de respuestas de ${threadNotice.displayName}`
          : "Cerrar hilo de respuestas"
      }
      onAction={onDismiss}
    />
  );
}
