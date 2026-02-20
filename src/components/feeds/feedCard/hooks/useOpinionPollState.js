import { useMemo, useSyncExternalStore } from "react";

import {
  getPollState,
  getPollTimeStatus,
  subscribeToPollState,
  updatePollState,
} from "../../../../shared/utils/polls";

export function useOpinionPollState(opinionId, poll) {
  const pollOptions = useMemo(
    () => (Array.isArray(poll?.options) ? poll.options.filter(Boolean) : []),
    [poll?.options]
  );

  const state = useSyncExternalStore(
    (callback) => subscribeToPollState(opinionId, callback),
    () => getPollState(opinionId, pollOptions),
    () => getPollState(opinionId, pollOptions)
  );

  const onToggleOption = (optionId) => {
    if (!optionId) return;
    const { isClosed } = getPollTimeStatus(poll?.endsAt);
    if (isClosed) return;

    updatePollState(
      opinionId,
      (currentState) => {
        const currentSelected = currentState.selectedOptions ?? [];
        const currentVotesState = currentState.voteState ?? {};
        const nextVotesState = { ...currentVotesState };

        if (poll?.allowMultiple) {
          const isCurrentlySelected = currentSelected.includes(optionId);
          const currentVotes = Number.isFinite(nextVotesState[optionId]) ? nextVotesState[optionId] : 0;
          nextVotesState[optionId] = isCurrentlySelected ? Math.max(0, currentVotes - 1) : currentVotes + 1;
          return {
            ...currentState,
            selectedOptions: isCurrentlySelected
              ? currentSelected.filter((id) => id !== optionId)
              : [...currentSelected, optionId],
            voteState: nextVotesState,
          };
        }

        const previousSelection = currentSelected[0];
        if (previousSelection && previousSelection !== optionId) {
          const previousVotes = Number.isFinite(nextVotesState[previousSelection]) ? nextVotesState[previousSelection] : 0;
          nextVotesState[previousSelection] = Math.max(0, previousVotes - 1);
        }
        if (previousSelection !== optionId) {
          const currentVotes = Number.isFinite(nextVotesState[optionId]) ? nextVotesState[optionId] : 0;
          nextVotesState[optionId] = currentVotes + 1;
        }

        return { ...currentState, selectedOptions: [optionId], voteState: nextVotesState };
      },
      pollOptions
    );
  };

  return { pollOptions, state, onToggleOption };
}
