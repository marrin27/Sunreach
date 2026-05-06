const HOME_ORIGIN_VIEW = "home";
const HOME_ORIGIN_SECTION = "Inicio";

/**
 * Navigates away from Home while attaching a Home state snapshot.
 *
 * @param {object} [params]
 * @param {Function} params.rememberState Home snapshot callback.
 * @param {Function} params.onNavigate Destination navigation callback.
 * @param {string} params.destinationId Destination id.
 * @param {string} [params.originSection=HOME_ORIGIN_SECTION] Origin section
 * label.
 * @param {object} params.destinationPolicies Optional destination policies.
 * @param {object} params.basePayload Additional navigation payload.
 * @returns {object|undefined} State snapshot when navigation runs.
 */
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

/**
 * Opens a profile from Home while attaching a Home state snapshot.
 *
 * @param {object} [params]
 * @param {Function} params.rememberState Home snapshot callback.
 * @param {Function} params.onOpenProfile Profile navigation callback.
 * @param {object} params.profile Profile to open.
 * @param {string} [params.originSection=HOME_ORIGIN_SECTION] Origin section
 * label.
 * @param {object} [params.navigationState={}] Additional navigation state.
 * @returns {object|undefined} State snapshot when navigation runs.
 */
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
