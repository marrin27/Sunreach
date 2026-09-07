import ConfirmationDialog from "@/components/uiUtils/ConfirmationDialog";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Detail dialog for a news item's reputation score.
 *
 * Mirrors the user-reputation `ConfirmationDialog` used in `Profile.page.jsx`
 * (same component, same open/close pattern). Shows the current status label as
 * the title, the raw 0-120 score, the status description already maintained in
 * `reputationState.js`'s `STATUS_CONFIG` (not duplicated here), and a generic
 * note about practical effects. It deliberately shows NO sub-metric breakdown
 * ("nº aportaciones", "like/dislike ratio", etc.) — those are undecided by the
 * product team.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen Whether the dialog is open.
 * @param {string} [props.label] Current reputation status label (dialog title).
 * @param {number} [props.score] Reputation score (0-120).
 * @param {string} [props.description] Status description from `STATUS_CONFIG`.
 * @param {string} [props.updatedLabel] Relative time label for the last
 * verification update (empty for statuses that never complete, e.g. pending).
 * @param {Function} props.onClose Close callback..
 * @param {Function|null} [props.t=null] Optional i18n translator.
 * @returns {JSX.Element|null}
 */
export default function NewsReputationDialog({
  isOpen,
  label,
  score,
  description,
  updatedLabel,
  onClose,
  t = null,
}) {
  const { t: i18nT } = useI18n();
  const tx = typeof t === "function" ? t : i18nT;
  const closeLabel = tx("buttons.close", {}, "Close");

  const scoreLine =
    typeof score === "number" && Number.isFinite(score)
      ? tx("reputation.dialog.score", { score }, `Reputation score: ${score} / 120`)
      : null;

  const updatedLine = updatedLabel
    ? tx("reputation.dialog.updatedAt", { updatedLabel }, `Last verified ${updatedLabel}`)
    : null;

  // Generic effects note. The concrete ranking/visibility impact of a low or
  // high score is NOT finalized by the product team yet — keep this wording
  // neutral and do not invent specific percentages or penalties.
  const consequences = tx(
    "reputation.dialog.consequences",
    {},
    "A higher score means the algorithm currently treats this story as more reliable. The exact practical effects of a low or high score — for example, on how prominently this story is shown to other users — are not yet finalized by the product team."
  );

  const parts = [scoreLine, updatedLine, description, consequences].filter(Boolean);
  const dialogDescription = parts.join("\n\n");

  return (
    <ConfirmationDialog
      isOpen={isOpen}
      title={label ?? tx("reputation.dialog.title", {}, "News reputation")}
      description={dialogDescription}
      closeLabel={closeLabel}
      onClose={onClose}
    />
  );
}
