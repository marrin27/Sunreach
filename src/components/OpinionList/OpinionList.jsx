import { useMemo, useState } from "react";
import { OpinionCard } from "../OpinionCard";
import { OpinionDetailPanel } from "../OpinionDetailPanel";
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
  const [localSelectedOpinionId, setLocalSelectedOpinionId] = useState(null);
  const handleSelectOpinion = typeof onSelect === "function" ? onSelect : null;
  const localSelectedOpinion = useMemo(
    () => normalizedOpinions.find((entry) => entry.id === localSelectedOpinionId) ?? null,
    [localSelectedOpinionId, normalizedOpinions]
  );

  if (localSelectedOpinion) {
    return (
      <OpinionDetailPanel
        opinion={localSelectedOpinion}
        onBack={() => setLocalSelectedOpinionId(null)}
        onOpenProfile={onOpenProfile}
      />
    );
  }

  if (!normalizedOpinions.length) {
    return null;
  }

  return (
    <ul className={`${styles.opinionsList} ${className}`.trim()}>
      {normalizedOpinions.map((opinion) => (
        <li key={opinion.id} className={styles.opinionsListItem}>
          <OpinionCard
            opinion={opinion}
            onSelect={() => {
              if (handleSelectOpinion) {
                handleSelectOpinion(opinion);
                return;
              }

              setLocalSelectedOpinionId(opinion.id);
            }}
            onOpenProfile={onOpenProfile}
            onReportToForum={onReportToForum ? () => onReportToForum(opinion) : undefined}
            canModerateForumContent={canModerateForumContent}
          />
        </li>
      ))}
    </ul>
  );
}
