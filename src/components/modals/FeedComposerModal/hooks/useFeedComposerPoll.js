import { useCallback, useMemo, useState } from "react";

const POLL_OPTION_LIMIT = 5;
const DEFAULT_POLL_OPTIONS = ["", ""];
const DEFAULT_POLL_DURATION_DAYS = 3;
const POLL_MIN_FILLED_OPTIONS = 2;
const POLL_ERROR_MESSAGE = "Rellena al menos 2 opciones para poder publicar la encuesta.";

/**
 * Clamps poll duration to the composer-supported range.
 *
 * @param {unknown} value Raw input value from the duration control.
 * @returns {number} Duration in days, between 1 and 7.
 */
function normalizePollDurationDays(value) {
  const nextValue = Number.parseInt(value, 10);
  if (Number.isNaN(nextValue)) {
    return 1;
  }
  return Math.min(7, Math.max(1, nextValue));
}

/**
 * Manages poll-specific state for the feed composer.
 *
 * Poll state is kept outside the generic draft because it only applies when the
 * opinion subtype is `poll` and has different validation rules from normal news
 * entries.
 *
 * @returns {object} Poll state, derived counts, validation, and payload helpers.
 */
export default function useFeedComposerPoll() {
  const [pollOptions, setPollOptions] = useState(() => DEFAULT_POLL_OPTIONS);
  const [pollDurationDays, setPollDurationDays] = useState(DEFAULT_POLL_DURATION_DAYS);
  const [pollAllowsMultiple, setPollAllowsMultiple] = useState(false);
  const [pollError, setPollError] = useState("");

  const filledPollOptions = useMemo(
    () => pollOptions.map((option) => option.trim()).filter(Boolean),
    [pollOptions]
  );
  const filledPollOptionsCount = filledPollOptions.length;
  const isPollOptionLimitReached = pollOptions.length >= POLL_OPTION_LIMIT;

  const clearPollError = useCallback(() => {
    setPollError("");
  }, []);

  const resetPollState = useCallback((options = {}) => {
    setPollOptions(options.pollOptions ?? DEFAULT_POLL_OPTIONS);
    setPollDurationDays(options.pollDurationDays ?? DEFAULT_POLL_DURATION_DAYS);
    setPollAllowsMultiple(options.pollAllowsMultiple ?? false);
    setPollError("");
  }, []);

  const handlePollOptionChange = useCallback((index, value) => {
    setPollOptions((current) => {
      const nextOptions = [...current];
      nextOptions[index] = value;
      return nextOptions;
    });
    setPollError("");
  }, []);

  const handleAddPollOption = useCallback(() => {
    setPollOptions((current) => {
      if (current.length >= POLL_OPTION_LIMIT) {
        return current;
      }
      return [...current, ""];
    });
  }, []);

  const handleRemovePollOption = useCallback((index) => {
    setPollOptions((current) => current.filter((_, idx) => idx !== index));
    setPollError("");
  }, []);

  const handlePollDurationChange = useCallback((nextValueRaw) => {
    setPollDurationDays(normalizePollDurationDays(nextValueRaw));
  }, []);

  const validatePollForPublish = useCallback(
    ({ isPollMode, showFeedback } = {}) => {
      if (!isPollMode) {
        return true;
      }

      if (filledPollOptionsCount >= POLL_MIN_FILLED_OPTIONS) {
        return true;
      }

      setPollError(POLL_ERROR_MESSAGE);
      showFeedback?.(POLL_ERROR_MESSAGE, { type: "error" });
      return false;
    },
    [filledPollOptionsCount]
  );

  const buildPollPayload = useCallback(
    ({ isPollMode } = {}) => {
      if (!isPollMode) {
        return null;
      }

      const pollEndsAt = new Date(
        Date.now() + normalizePollDurationDays(pollDurationDays) * 24 * 60 * 60 * 1000
      ).toISOString();

      return {
        options: filledPollOptions,
        allowsMultiple: pollAllowsMultiple,
        endsAt: pollEndsAt,
      };
    },
    [filledPollOptions, pollAllowsMultiple, pollDurationDays]
  );

  return {
    pollOptions,
    pollDurationDays,
    pollAllowsMultiple,
    pollError,
    filledPollOptions,
    filledPollOptionsCount,
    isPollOptionLimitReached,
    clearPollError,
    resetPollState,
    setPollAllowsMultiple,
    handleAddPollOption,
    handlePollDurationChange,
    handlePollOptionChange,
    handleRemovePollOption,
    validatePollForPublish,
    buildPollPayload,
  };
}

