import { OpinionCard } from "../OpinionCard";
import styles from "./OpinionList.module.css";
import { normalizeOpinions } from "./OpinionList.data";

export default function OpinionList({
  opinions = [],
  className = "",
  onSelect,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const normalizedOpinions = normalizeOpinions(opinions);
  const handleSelectOpinion = typeof onSelect === "function" ? onSelect : () => {};

  if (!normalizedOpinions.length) {
    return null;
  }

  return (
    <ul className={`${styles.opinionsList} ${className}`.trim()}>
      {normalizedOpinions.map((opinion) => (
        <li key={opinion.id} className={styles.opinionsListItem}>
          <OpinionCard
            opinion={opinion}
            onSelect={() => handleSelectOpinion(opinion)}
            onOpenProfile={onOpenProfile}
            onReportToForum={onReportToForum ? () => onReportToForum(opinion) : undefined}
            canModerateForumContent={canModerateForumContent}
          />
        </li>
      ))}
    </ul>
  );
}
