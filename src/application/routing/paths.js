/**
 * Central contract for navigable application paths.
 *
 * Re-exports the canonical route path builders and constants from
 * @/application/routing/contracts. Route builders should compose these path
 * factories instead of duplicating string templates.
 */

export {
  ROUTE_PATHS,
  LOGIN_PATH,
  SIGNUP_PATH,
  HOME_PATH,
  EXPLORE_PATH,
  FORUMS_PATH,
  FOLLOWING_PATH,
  HISTORY_PATH,
  NOTIFICATIONS_PATH,
  LISTS_PATH,
  SETTINGS_PATH,
  PROFILE_SELF_HANDLE,
  isMediaPath,
  isLegacyMediaQuery,
} from "@/application/routing/contracts/routeContracts";
