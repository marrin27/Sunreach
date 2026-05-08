import styles from "./SecondaryTopicFilterBar.module.css";

/**
 * SecondaryTopicFilterBar component.
 *
 * Renders a bar of topic filter chips for secondary filtering.
 *
 * @param {Object} props - Component props.
 * @param {Array} [props.items=[]] - Array of topic items.
 * @param {string} props.activeId - Active topic ID.
 * @param {string} props.ariaLabel - Aria label for the bar.
 * @param {Function} props.onSelect - Callback when a topic is selected.
 * @returns {import("react").ReactElement} The filter bar.
 */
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
