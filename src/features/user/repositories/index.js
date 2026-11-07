/**
 * Public barrel for the `user` repository.
 *
 * Purpose:
 * - Provide the access boundary for user data used throughout the
 *   application (handle resolution, visual hydration, normalization).
 * - This module centralizes canonical user utilities.
 *
 * Public exports (examples):
 * - `CURRENT_USER_HANDLE`, `CURRENT_USER`
 * - `getAllUsers()`, `resolveUserByHandle(handle)`, `findUserById(id)`
 * - `hydrateUserEntry(entry)`, normalizers and limits (`userLimits`)
 *
 * Import rule:
 * - Import from `@/repositories/user` (public barrel). Do not import
 *   from `@/repositories/user/selectors` or other sub-modules.
 */

export { MOCK_CURRENT_USER_HANDLE, getCurrentUser } from "./currentUser";
export {
  getAllUsers,
  hydrateUserEntry,
  findUserById,
  hasUserHandle,
  resolveUserByHandle,
} from "./selectors";
export * from "./hydration";
export * from "./normalizers";
export * from "../model/userLimits";
export { getFeaturedSources, listFeaturedSources } from "./featuredSources.repository";
