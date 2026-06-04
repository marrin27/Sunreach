/**
 * Public barrel for the `profile` repository.
 *
 * Purpose:
 * - Proveer la frontera de acceso a los datos de perfiles usados en toda la
 *   aplicación (resolución por handle, hidración visual, normalización).
 * - Este módulo centraliza las utilidades canónicas de perfil.
 *
 * Public exports (examples):
 * - `CURRENT_PROFILE_HANDLE`, `CURRENT_USER`
 * - `getAllProfiles()`, `getProfileByHandle(handle)`, `findProfileById(id)`
 * - `hydrateProfileEntry(entry)`, normalizers y límites (`profileLimits`)
 *
 * Import rule:
 * - Importar desde `@/repositories/profile` (barrel público). No importar
 *   desde `@/repositories/profile/selectors` ni otros sub-módulos.
 */

export { CURRENT_PROFILE_HANDLE, CURRENT_USER } from "./currentUser";
export {
  getAllProfiles,
  getProfileByHandle,
  hydrateProfileEntry,
  findProfileByHandle,
  findProfileById,
  hasProfileHandle,
} from "./selectors";
export * from "./hydration";
export * from "./normalizers";
export * from "./profileLimits";
