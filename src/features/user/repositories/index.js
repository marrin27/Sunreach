/**
 * Public barrel for the `user` repository.
 *
 * Purpose:
 * - Proveer la frontera de acceso a los datos de usuarios usados en toda la
 *   aplicación (resolución por handle, hidración visual, normalización).
 * - Este módulo centraliza las utilidades canónicas de usuario.
 *
 * Public exports (examples):
 * - `CURRENT_USER_HANDLE`, `CURRENT_USER`
 * - `getAllUsers()`, `getUserByHandle(handle)`, `findUserById(id)`
 * - `hydrateUserEntry(entry)`, normalizers y límites (`userLimits`)
 *
 * Import rule:
 * - Importar desde `@/repositories/user` (barrel público). No importar
 *   desde `@/repositories/user/selectors` ni otros sub-módulos.
 */

export { MOCK_CURRENT_USER_HANDLE, getCurrentUser } from "./currentUser";
export {
  getAllUsers,
  getUserByHandle,
  hydrateUserEntry,
  findUserByHandle,
  findUserById,
  hasUserHandle,
} from "./selectors";
export * from "./hydration";
export * from "./normalizers";
export * from "../model/userLimits";
