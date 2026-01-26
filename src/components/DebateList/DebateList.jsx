import { DebateCard } from "../DebateCard";
import styles from "./DebateList.module.css";
import { normalizeDebates } from "./DebateList.data";

export default function DebateList({
  debates = [],
  className = "",
  onSelect,
  onOpenProfile,
}) {
  const normalizedDebates = normalizeDebates(debates);

  if (!normalizedDebates.length) {
    return null;
  }

  return (
    <ul className={`${styles.debatesList} ${className}`.trim()}>
      {normalizedDebates.map((debate) => (
        <li key={debate.id} className={styles.debatesListItem}>
          <DebateCard
            debate={debate}
            onSelect={onSelect ? () => onSelect(debate) : undefined}
            onOpenProfile={onOpenProfile}
          />
        </li>
      ))}
    </ul>
  );
}
