import { buildNavigationIntent } from "../../app/navigation/config/intents";

const HOME_ORIGIN_VIEW = "home";
const HOME_ORIGIN_SECTION = "Inicio";

export function navigateWithHomeSnapshot({
  rememberState,
  onNavigate,
  destinationId,
  originSection = HOME_ORIGIN_SECTION,
  destinationPolicies,
  basePayload,
} = {}) {
  if (typeof onNavigate !== "function" || !destinationId) {
    return undefined;
  }

  const stateSnapshot =
    typeof rememberState === "function" ? rememberState() : undefined;

  const intent = buildNavigationIntent({
    destinationId,
    originView: HOME_ORIGIN_VIEW,
    originSection,
    stateSnapshot,
    destinationPolicies,
    basePayload,
  });

  if (!intent) {
    return stateSnapshot;
  }

  onNavigate(intent.destinationId, intent.payload);

  return stateSnapshot;
}

export function openProfileFromHome({
  rememberState,
  onOpenProfile,
  profile,
  originSection = HOME_ORIGIN_SECTION,
  navigationState = {},
} = {}) {
  if (typeof onOpenProfile !== "function" || !profile) {
    return undefined;
  }

  const stateSnapshot =
    typeof rememberState === "function" ? rememberState() : undefined;

  onOpenProfile(profile, {
    originView: HOME_ORIGIN_VIEW,
    originSection,
    stateSnapshot,
    ...navigationState,
  });

  return stateSnapshot;
}
