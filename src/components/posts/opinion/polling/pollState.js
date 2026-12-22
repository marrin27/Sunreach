import { registerSessionReset } from "@/application/auth/sessionScope";
import { formatNumber } from "@/utils/numbers";

/**
 * Builds the initial vote count map for poll options.
 *
 * @param {Array<Object>} [pollOptions=[]] - Poll option descriptors.
 * @returns {Object<string, number>} Vote count by option id.
 */
export const buildPollVoteState = (pollOptions = []) =>
  pollOptions.reduce((acc, option) => {
    const optionId = option?.id ?? option?.label;
    if (!optionId) {
      return acc;
    }
    const votes = Number.isFinite(option?.votes) ? option.votes : 0;
    acc[optionId] = votes;
    return acc;
  }, {});

/**
 * Resolves the visible label for a poll option.
 *
 * @param {Object} [option={}] - Poll option descriptor.
 * @param {Function} [t] - Translation function.
 * @returns {string} Poll option label.
 */
export const resolvePollOptionLabel = (
  option = {},
  t = (_key, _params, fallback = "") => fallback
) => {
  if (!option) return "";
  if (typeof option.label === "string" && option.label.trim()) {
    return option.label;
  }
  if (typeof option.labelKey === "string" && option.labelKey.trim()) {
    return t(option.labelKey, {}, option.labelKey);
  }
  return "";
};

/**
 * Localizes and filters poll options.
 *
 * @param {Array<Object>} [pollOptions=[]] - Raw poll options.
 * @param {Function} [t] - Translation function.
 * @returns {Array<Object>} Poll options with resolved labels.
 */
export const localizePollOptions = (
  pollOptions = [],
  t = (_key, _params, fallback = "") => fallback
) =>
  pollOptions
    .filter(Boolean)
    .map((option) => ({
      ...option,
      label: resolvePollOptionLabel(option, t),
    }))
    .filter((option) => Boolean(option.label));

/**
 * Sums poll votes from current vote state.
 *
 * @param {Array<Object>} [pollOptions=[]] - Poll option descriptors.
 * @param {Object<string, number>} [voteState={}] - Vote count by option id.
 * @returns {number} Total votes.
 */
export const getPollTotalVotes = (pollOptions = [], voteState = {}) =>
  pollOptions.reduce((total, option) => {
    const optionId = option?.id ?? option?.label;
    if (!optionId) {
      return total;
    }
    const votes = Number.isFinite(voteState[optionId]) ? voteState[optionId] : 0;
    return total + votes;
  }, 0);

/**
 * Calculates integer poll percentages that sum to 100 when votes exist.
 *
 * Remainder distribution is deterministic: larger fractional remainders and
 * option order receive the remaining percentage points, avoiding visual totals
 * such as 99% or 101%.
 *
 * @param {Array<Object>} [pollOptions=[]] - Poll option descriptors.
 * @param {Object<string, number>} [voteState={}] - Vote count by option id.
 * @returns {Object<string, number>} Percentage by option id.
 */
export const getPollPercentages = (pollOptions = [], voteState = {}) => {
  const totalVotes = Math.max(0, getPollTotalVotes(pollOptions, voteState));

  if (!totalVotes) {
    return pollOptions.reduce((acc, option) => {
      const optionId = option?.id ?? option?.label;
      if (!optionId) {
        return acc;
      }
      acc[optionId] = 0;
      return acc;
    }, {});
  }

  const percentages = pollOptions.map((option, index) => {
    const optionId = option?.id ?? option?.label;
    const votes = Number.isFinite(voteState[optionId]) ? voteState[optionId] : 0;
    const raw = (votes / totalVotes) * 100;
    const roundedDown = Math.floor(raw);
    return {
      optionId,
      index,
      roundedDown,
      remainder: raw - roundedDown,
    };
  });

  const totalRounded = percentages.reduce((sum, item) => sum + item.roundedDown, 0);
  let remaining = Math.max(0, 100 - totalRounded);
  const sortedByRemainder = [...percentages]
    .filter((item) => item.optionId)
    .sort((a, b) => {
      if (b.remainder !== a.remainder) {
        return b.remainder - a.remainder;
      }
      return a.index - b.index;
    });

  const bonusMap = new Map();
  for (let i = 0; i < sortedByRemainder.length && remaining > 0; i += 1) {
    bonusMap.set(sortedByRemainder[i].optionId, 1);
    remaining -= 1;
  }

  return percentages.reduce((acc, item) => {
    if (!item.optionId) {
      return acc;
    }
    acc[item.optionId] = item.roundedDown + (bonusMap.get(item.optionId) ?? 0);
    return acc;
  }, {});
};

/**
 * Formats remaining poll time as a compact label.
 *
 * @param {number} diffMs - Remaining time in milliseconds.
 * @returns {string} Compact remaining-time label.
 */
const formatRemainingTime = (diffMs) => {
  const totalSeconds = Math.max(0, Math.ceil(diffMs / 1000));
  const totalMinutes = Math.ceil(totalSeconds / 60);

  if (totalMinutes < 60) {
    return `${Math.max(totalMinutes, 1)} min`;
  }

  const totalHours = Math.ceil(totalMinutes / 60);
  if (totalHours < 24) {
    return `${totalHours} h`;
  }

  const totalDays = Math.ceil(totalHours / 24);
  return `${totalDays} d`;
};

/**
 * Resolves poll open/closed status and visible time label.
 *
 * @param {string|Date} endsAt - Poll end date.
 * @param {Object} [options={}] - Status options.
 * @param {number} [options.now=Date.now()] - Reference time.
 * @param {Function} [options.t] - Translation function.
 * @returns {Object} Poll closed flag and label.
 */
export const getPollTimeStatus = (
  endsAt,
  {
    now = Date.now(),
    t = (_key, _params, fallback = "") => fallback,
  } = {}
) => {
  if (!endsAt) {
    return { isClosed: false, label: "" };
  }

  const endsAtDate = new Date(endsAt);
  const endsAtTime = Number.isNaN(endsAtDate.getTime())
    ? null
    : endsAtDate.getTime();

  if (!endsAtTime) {
    return { isClosed: false, label: "" };
  }

  if (now >= endsAtTime) {
    return { isClosed: true, label: t("post.pollStatusClosed", {}, "Poll closed") };
  }

  return {
    isClosed: false,
    label: t(
      "post.pollStatusRemaining",
      { time: formatRemainingTime(endsAtTime - now) },
      "{{time}} remaining"
    ),
  };
};

/**
 * Builds the compact poll info label.
 *
 * @param {Object} [config={}] - Poll info config.
 * @param {number} [config.totalVotes=0] - Total vote count.
 * @param {string} [config.timeLabel=""] - Time status label.
 * @param {boolean} config.allowMultiple - Whether multiple answers are allowed.
 * @param {Function} [config.t] - Translation function.
 * @returns {string} Poll info label.
 */
export const buildPollInfoLabel = ({
  totalVotes = 0,
  timeLabel = "",
  allowMultiple,
  t = (_key, _params, fallback = "") => fallback,
} = {}) => {
  const votesLabel = t("post.pollVotes", { count: formatNumber(totalVotes), pluralCount: Number(totalVotes) }, "{{count}} votes");
  const responseLabel =
    allowMultiple === undefined
      ? ""
      : allowMultiple
        ? t("post.multipleAnswer", {}, "Multiple choice")
        : t("post.singleAnswer", {}, "Single choice");
  const parts = [votesLabel];
  if (responseLabel) {
    parts.push(responseLabel);
  }
  if (timeLabel) {
    parts.push(timeLabel);
  }
  return parts.join(" · ");
};

/**
 * Session-local poll state by opinion id.
 * @type {Map<string, Object>}
 */
const pollStateStore = new Map();

/**
 * Poll state listeners by opinion id.
 * @type {Map<string, Set<Function>>}
 */
const pollListeners = new Map();

// Selected options belong to the signed-in user and must not leak to the next one.
registerSessionReset(() => {
  pollStateStore.clear();
  pollListeners.forEach((listeners) => listeners.forEach((listener) => listener()));
});

/**
 * Builds default poll state from options.
 *
 * @param {Array<Object>} [pollOptions=[]] - Poll option descriptors.
 * @returns {Object} Vote state and selected options.
 */
const buildPollState = (pollOptions = []) => ({
  voteState: buildPollVoteState(pollOptions),
  selectedOptions: [],
});

/**
 * Retrieves session-local poll state for an opinion.
 *
 * @param {string} opinionId - Opinion id.
 * @param {Array<Object>} [pollOptions=[]] - Poll option descriptors.
 * @returns {Object} Poll state.
 */
export const getPollState = (opinionId, pollOptions = []) => {
  if (!opinionId) {
    return buildPollState(pollOptions);
  }

  if (!pollStateStore.has(opinionId)) {
    pollStateStore.set(opinionId, buildPollState(pollOptions));
  }

  return pollStateStore.get(opinionId);
};

/**
 * Updates session-local poll state and notifies subscribers.
 *
 * @param {string} opinionId - Opinion id.
 * @param {Function} updater - State updater.
 * @param {Array<Object>} [pollOptions=[]] - Poll option descriptors.
 * @returns {Object} Updated poll state.
 */
export const updatePollState = (opinionId, updater, pollOptions = []) => {
  if (!opinionId) {
    return buildPollState(pollOptions);
  }
  const currentState = getPollState(opinionId, pollOptions);
  const nextState = typeof updater === "function" ? updater(currentState) : currentState;

  pollStateStore.set(opinionId, nextState);
  const listeners = pollListeners.get(opinionId);
  if (listeners) {
    listeners.forEach((listener) => listener());
  }
  return nextState;
};

/**
 * Subscribes to session-local poll state changes.
 *
 * @param {string} opinionId - Opinion id.
 * @param {Function} callback - Listener callback.
 * @returns {Function} Unsubscribe callback.
 */
export const subscribeToPollState = (opinionId, callback) => {
  if (!opinionId) {
    return () => {};
  }
  const listeners = pollListeners.get(opinionId) ?? new Set();
  listeners.add(callback);
  pollListeners.set(opinionId, listeners);
  return () => {
    const currentListeners = pollListeners.get(opinionId);
    if (currentListeners) {
      currentListeners.delete(callback);
    }
  };
};
