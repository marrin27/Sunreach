import styles from "./SecondaryTopicFilterBar.module.css";

export default function SecondaryTopicFilterBar({ items = [], activeId, ariaLabel, onSelect }) {
  return (
    <div className={styles.topicFilters} aria-label={ariaLabel}>
      {items.map((topic) => {
        const isActive = topic.id === activeId;
        return (
          <button
            key={topic.id}
            type="button"
            className={`${styles.topicChip} ${isActive ? styles.topicChipActive : ""}`.trim()}
            onClick={() => onSelect?.(topic.id)}
          >
            {topic.label}
          </button>
        );
      })}
    </div>
  );
}
