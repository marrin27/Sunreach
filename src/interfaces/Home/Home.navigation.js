const HOME_ORIGIN_VIEW = "home";
const HOME_ORIGIN_SECTION = "Inicio";

export function navigateWithHomeSnapshot({
  rememberState,
  onNavigate,
  target,
  originSection = HOME_ORIGIN_SECTION,
  navigationState = {},
} = {}) {
  if (typeof onNavigate !== "function" || target == null) {
    return undefined;
  }

  const stateSnapshot =
    typeof rememberState === "function" ? rememberState() : undefined;

  onNavigate(target, {
    originView: HOME_ORIGIN_VIEW,
    originSection,
    stateSnapshot,
    ...navigationState,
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
