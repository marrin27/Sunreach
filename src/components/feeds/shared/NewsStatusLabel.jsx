import styles from "./NewsStatusLabel.module.css";

export default function NewsStatusLabel({ status, label, icon }) {
  if (!label) return null;

  return (
    <span className={styles.statusLabel} data-status={status ?? "no-verificada"}>
      {icon ? <i className={`${icon} ${styles.statusIcon}`.trim()} aria-hidden="true"></i> : null}
      <span>{label}</span>
    </span>
  );
}
