import { formatNumber } from "./date";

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

  return pollOptions.reduce((acc, option) => {
    const optionId = option?.id ?? option?.label;
    if (!optionId) {
      return acc;
    }
    const votes = Number.isFinite(voteState[optionId]) ? voteState[optionId] : 0;
    const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
    acc[optionId] = percentage;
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

export const getPollTimeStatus = (endsAt, { now = Date.now() } = {}) => {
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
    return { isClosed: true, label: "Encuesta finalizada" };
  }

  return { isClosed: false, label: `${formatRemainingTime(endsAtTime - now)} restantes` };
};

export const buildPollInfoLabel = ({
  totalVotes = 0,
  timeLabel = "",
} = {}) => {
  const votesLabel = `${formatNumber(totalVotes)} votos`;
  if (!timeLabel) {
    return votesLabel;
  }

  return `${votesLabel} · ${timeLabel}`;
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
