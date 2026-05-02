import { formatNumber } from "../../utils/numbers";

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

export const getPollTotalVotes = (pollOptions = [], voteState = {}) =>
  pollOptions.reduce((total, option) => {
    const optionId = option?.id ?? option?.label;
    if (!optionId) {
      return total;
    }
    const votes = Number.isFinite(voteState[optionId]) ? voteState[optionId] : 0;
    return total + votes;
  }, 0);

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
    return { isClosed: true, label: t("feed.pollStatusClosed", {}, "Encuesta finalizada") };
  }

  return {
    isClosed: false,
    label: t(
      "feed.pollStatusRemaining",
      { time: formatRemainingTime(endsAtTime - now) },
      "{{time}} restantes"
    ),
  };
};

export const buildPollInfoLabel = ({
  totalVotes = 0,
  timeLabel = "",
  allowMultiple,
  t = (_key, _params, fallback = "") => fallback,
} = {}) => {
  const votesLabel = t("feed.pollVotes", { count: formatNumber(totalVotes) }, "{{count}} votos");
  const responseLabel =
    allowMultiple === undefined
      ? ""
      : allowMultiple
        ? t("feed.multipleAnswer", {}, "Respuesta multiple")
        : t("feed.singleAnswer", {}, "Respuesta unica");
  const parts = [votesLabel];
  if (responseLabel) {
    parts.push(responseLabel);
  }
  if (timeLabel) {
    parts.push(timeLabel);
  }
  return parts.join(" · ");
};

const pollStateStore = new Map();
const pollListeners = new Map();

const buildPollState = (pollOptions = []) => ({
  voteState: buildPollVoteState(pollOptions),
  selectedOptions: [],
});

export const getPollState = (opinionId, pollOptions = []) => {
  if (!opinionId) {
    return buildPollState(pollOptions);
  }

  if (!pollStateStore.has(opinionId)) {
    pollStateStore.set(opinionId, buildPollState(pollOptions));
  }

  return pollStateStore.get(opinionId);
};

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
