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

  onNavigate(destinationId, {
    originView: HOME_ORIGIN_VIEW,
    originSection,
    stateSnapshot,
    destinationPolicies,
    ...(basePayload ?? {}),
  });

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
