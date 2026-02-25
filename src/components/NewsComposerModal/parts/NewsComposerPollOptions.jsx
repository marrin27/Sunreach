import styles from "../NewsComposerModal.module.css";

export default function NewsComposerPollOptions({
  isPollMode,
  pollAllowsMultiple,
  pollOptions,
  pollError,
  pollDurationDays,
  isPollOptionLimitReached,
  onToggleAllowsMultiple,
  onPollOptionChange,
  onRemovePollOption,
  onPollDurationChange,
  onAddPollOption,
}) {
  if (!isPollMode) {
    return null;
  }

  return (
    <div className={styles.composerPollContainer}>
      <div className={styles.composerPollList}>
        <label className={styles.composerPollToggle}>
          <input
            type="checkbox"
            checked={pollAllowsMultiple}
            onChange={(event) => onToggleAllowsMultiple(event.target.checked)}
          />
          <span>{"Respuesta múltiple"}</span>
        </label>
        {pollOptions.map((option, index) => (
          <div key={`poll-option-${index}`} className={styles.composerPollRow}>
            <input
              type="text"
              className={styles.composerPollInput}
              placeholder={`Opción ${index + 1}`}
              value={option}
              onChange={(event) => onPollOptionChange(index, event.target.value)}
            />
            {pollOptions.length > 2 ? (
              <button
                type="button"
                className={styles.composerPollRemove}
                onClick={() => onRemovePollOption(index)}
                aria-label="Eliminar opción"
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
          <span>Duración (días)</span>
          <input
            type="number"
            min={1}
            max={7}
            value={pollDurationDays}
            onChange={(event) => onPollDurationChange(event.target.value)}
          />
        </label>
        <button
          type="button"
          className={styles.composerPollAdd}
          onClick={onAddPollOption}
          aria-disabled={isPollOptionLimitReached}
          disabled={isPollOptionLimitReached}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i>
          <span>Añadir opción</span>
        </button>
      </div>
    </div>
  );
}
