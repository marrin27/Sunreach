import { OpinionCard } from "../OpinionCard";
import styles from "./OpinionList.module.css";
import { normalizeOpinions } from "./OpinionList.data";

export default function OpinionList({
  opinions = [],
  className = "",
  onSelect,
  onOpenProfile,
}) {
  const normalizedOpinions = normalizeOpinions(opinions);

  if (!normalizedOpinions.length) {
    return null;
  }

  return (
    <ul className={`${styles.opinionsList} ${className}`.trim()}>
      {normalizedOpinions.map((opinion) => (
        <li key={opinion.id} className={styles.opinionsListItem}>
          <OpinionCard
            opinion={opinion}
            onSelect={onSelect ? () => onSelect(opinion) : undefined}
            onOpenProfile={onOpenProfile}
          />
        </li>
      ))}
    </ul>
  );
}
