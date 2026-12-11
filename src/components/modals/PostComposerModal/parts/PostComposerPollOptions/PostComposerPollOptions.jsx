import { usePostComposerActions, usePostComposerState } from "../../context/PostComposerContext";
import styles from "./PostComposerPollOptions.module.css";
import PendingFeatureNotice from "@/components/feedback/PendingFeatureNotice";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders poll option controls when the composer is in poll mode.
 *
 * Like the footer, this component supports prop overrides for tests and falls
 * back to composer context for normal modal usage. Existing poll presets are
 * locked so editing cannot silently change the original poll structure.
 *
 * @param {object} props Optional state/action overrides.
 * @returns {import("react").ReactElement|null} Poll controls, or null outside
 * poll mode.
 */
export default function PostComposerPollOptions(props) {
  const { t } = useI18n();
  const contextState = usePostComposerState();
  const contextActions = usePostComposerActions();

  const resolvedState = props.state ?? contextState?.state;
  const resolvedDerived = props.derived ?? contextState?.derived;
  const resolvedActions = props.actions ?? contextActions;

  const isPollMode = props.isPollMode ?? resolvedDerived?.isPollMode;
  const pollAllowsMultiple = props.pollAllowsMultiple ?? resolvedState?.pollAllowsMultiple;
  const pollOptions = props.pollOptions ?? resolvedState?.pollOptions ?? [];
  const pollError = props.pollError ?? resolvedState?.pollError;
  const pollDurationDays = props.pollDurationDays ?? resolvedState?.pollDurationDays;
  const isPollOptionLimitReached =
    props.isPollOptionLimitReached ?? resolvedDerived?.isPollOptionLimitReached;
  const isEditingPollPreset = props.isEditingPollPreset ?? resolvedDerived?.isEditingPollPreset;

  const onToggleAllowsMultiple =
    props.onToggleAllowsMultiple ?? resolvedActions?.setPollAllowsMultiple;
  const onPollOptionChange = props.onPollOptionChange ?? resolvedActions?.handlePollOptionChange;
  const onRemovePollOption = props.onRemovePollOption ?? resolvedActions?.handleRemovePollOption;
  const onPollDurationChange =
    props.onPollDurationChange ?? resolvedActions?.handlePollDurationChange;
  const onAddPollOption = props.onAddPollOption ?? resolvedActions?.handleAddPollOption;

  if (!isPollMode) {
    return null;
  }

  return (
    <div className={styles.composerPollContainer}>
      <PendingFeatureNotice
        message={t(
          "composer.pollPendingEndpoint",
          {},
          "Polls are still under development: the backend endpoint is not available yet."
        )}
      />
      <div className={styles.composerPollList}>
        <label className={styles.composerPollToggle}>
          <input
            type="checkbox"
            checked={pollAllowsMultiple}
            onChange={(event) => onToggleAllowsMultiple?.(event.target.checked)}
            disabled={isEditingPollPreset}
          />
          <span>{t("composer.multipleAnswer", {}, "Multiple choice")}</span>
        </label>
        {pollOptions.map((option, index) => (
          <div key={`poll-option-${index}`} className={styles.composerPollRow}>
            <input
              type="text"
              className={styles.composerPollInput}
              placeholder={t("composer.optionNumber", { number: index + 1 }, `Option ${index + 1}`)}
              value={option}
              onChange={(event) => onPollOptionChange?.(index, event.target.value)}
              disabled={isEditingPollPreset}
            />
            {pollOptions.length > 2 && !isEditingPollPreset ? (
              <button
                type="button"
                className={styles.composerPollRemove}
                onClick={() => onRemovePollOption?.(index)}
                aria-label={t("aria.deleteOption", {}, "Remove option")}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            ) : (
              <span className={styles.composerPollRemoveSpacer} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      {pollError ? (
        <span className={styles.composerError} role="alert">
          {pollError}
        </span>
      ) : null}
      <div className={styles.composerPollFooterRow}>
        <label className={styles.composerPollDuration}>
          <span>{t("composer.durationDays", {}, "Duration (days)")}</span>
          <input
            type="number"
            min={1}
            max={7}
            value={pollDurationDays}
            onChange={(event) => onPollDurationChange?.(event.target.value)}
            disabled={isEditingPollPreset}
          />
        </label>
        <button
          type="button"
          className={styles.composerPollAdd}
          onClick={onAddPollOption}
          aria-disabled={isPollOptionLimitReached}
          disabled={isPollOptionLimitReached || isEditingPollPreset}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i>
          <span>{t("composer.addOptionLabel", {}, "Add option")}</span>
        </button>
      </div>
    </div>
  );
}
