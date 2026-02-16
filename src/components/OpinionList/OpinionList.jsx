import { OpinionCard } from "../OpinionCard";
import { OpinionProfileProvider } from "../../shared/contexts/OpinionProfileContext";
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
  if (!normalizedOpinions.length) {
    return null;
  }

  return (
    <OpinionProfileProvider onOpenProfile={onOpenProfile}>
      <ul className={`${styles.opinionsList} ${className}`.trim()}>
        {normalizedOpinions.map((opinion) => (
          <li key={opinion.id} className={styles.opinionsListItem}>
            <OpinionCard
              opinion={opinion}
              onSelect={onSelect}
              onReportToForum={onReportToForum}
              canModerateForumContent={canModerateForumContent}
            />
          </li>
        ))}
      </ul>
    </OpinionProfileProvider>
  );
}
