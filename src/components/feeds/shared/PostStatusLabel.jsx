import styles from "./PostStatusLabel.module.css";

export default function PostStatusLabel({ status, label }) {
  if (!label) return null;

  return (
    <span className={styles.statusLabel} data-status={status ?? "no-verificada"}>
      {label}
    </span>
  );
}
