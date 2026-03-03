import { NAVIGATION_DESTINATIONS } from "./destinationAdapter";

export const HOME_DESTINATION_POLICIES = {
  [NAVIGATION_DESTINATIONS.FOROS]: {
    initialActiveTab: "mis-foros",
  },
};

export function buildNavigationIntent({
  destinationId,
  originView,
  originSection,
  stateSnapshot,
  destinationPolicies,
  basePayload,
} = {}) {
  if (!destinationId) {
    return null;
  }

  const resolvedBasePayload =
    typeof basePayload === "function" ? basePayload({ destinationId, stateSnapshot }) : basePayload;

  const policyEntry = destinationPolicies?.[destinationId];
  const policyPayload =
    typeof policyEntry === "function"
      ? policyEntry({ destinationId, stateSnapshot, originView, originSection })
      : policyEntry;

  return {
    destinationId,
    payload: {
      originView,
      originSection,
      stateSnapshot,
      ...(resolvedBasePayload ?? {}),
      ...(policyPayload ?? {}),
    },
  };
}
