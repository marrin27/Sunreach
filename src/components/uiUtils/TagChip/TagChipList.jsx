import styles from "./TagChip.module.css";

function TagChipListItem({ children, className = "" }) {
  return <li className={`${styles.chipListItem} ${className}`.trim()}>{children}</li>;
}

export default function TagChipList({ children, className = "", ariaLabel }) {
  return (
    <ul className={`${styles.chipList} ${className}`.trim()} aria-label={ariaLabel}>
      {children}
    </ul>
  );
}

TagChipList.Item = TagChipListItem;
