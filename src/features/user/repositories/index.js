/**
 * Public barrel for the `user` repository.
 *
 * Purpose:
 * - Provide the access boundary for user data used throughout the
 *   application (handle resolution, visual hydration, normalization).
 * - This module centralizes canonical user utilities.
 *
 * Public exports (examples):
 * - `getCurrentUser()`
 * - `resolveUserByHandle(handle, { allowFallback, fallbackUser })`
 * - `hydrateUserEntry(entry)`, normalizers and limits (`userLimits`)
 *
 * Import rule:
 * - Import from `@/repositories/user` (public barrel). Do not import
 *   from `@/repositories/user/selectors` or other sub-modules.
 */

export { getCurrentUser } from "./currentUser";
export {
  hydrateUserEntry,
  resolveUserByHandle,
} from "./selectors";
export * from "./hydration";
export * from "./normalizers";
export * from "../model/userLimits";
export { listFeaturedSources } from "./featuredSources.repository";
