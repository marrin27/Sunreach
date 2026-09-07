import { useState } from "react";
import ReputationBadge from "../shared/ReputationBadge/ReputationBadge";
import NewsReputationDialog from "./NewsReputationDialog";
import { getReputationState } from "./reputationState";
import { getNewsReputationSeverity } from "@/features/feeds/entities/news/reputationStatus";

/**
 * News reputation badge that opens a detail dialog when a score is available.
 *
 * Thin news-specific wrapper around the shared `ReputationBadge`. It resolves
 * reputation state from the news entity and, only when a finite `score` exists,
 * renders the badge as a `<button>` (via `ReputationBadge`'s interactive mode)
 * and manages the `NewsReputationDialog` open state. When there is no score the
 * badge stays a static, non-interactive `<span>` — identical to the previous
 * behavior, since no scoring algorithm is live yet.
 *
 * @param {Object} props
 * @param {Object} props.news News entity.
 * @param {Function|null} [props.t=null] Optional i18n translator.
 * @returns {JSX.Element|null}
 */
export default function NewsReputationBadge({ news, t = null, state: precomputedState = null }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const state = precomputedState ?? getReputationState(news, { t });
  if (!state.label) return null;

  const hasScore = typeof state.score === "number" && Number.isFinite(state.score);

  return (
    <>
      <ReputationBadge
        severity={getNewsReputationSeverity(state.status)}
        status={state.status}
        label={state.label}
        icon={state.icon}
        score={hasScore ? state.score : undefined}
        onScoreClick={
          hasScore
            ? (event) => {
                event.stopPropagation();
                setIsDialogOpen(true);
              }
            : undefined
        }
      />
      {hasScore ? (
        <NewsReputationDialog
          isOpen={isDialogOpen}
          label={state.label}
          score={state.score}
          description={state.description}
          updatedlabel={state.updatedLabel}
          onClose={() => setIsDialogOpen(false)}
          t={t}
        />
      ) : null}
    </>
  );
}
