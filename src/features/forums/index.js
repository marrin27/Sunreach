/**
 * Public barrel for the `forums` feature domain.
 *
 * Purpose:
 * - Encapsula la lógica de dominio de Forums: resolución de forums, reglas,
 *   membresías y contenido específico del dominio.
 * - Es la fachada pública que consumen: Home, el enrutador y adaptadores de
 *   rutas cuando se resuelven entidades relacionadas con forums.
 *
 * Public exports (via `repositories/index.js`):
 * - getAllForums()
 * - getForumById(id)
 * - getForumByRouteOrId(routeId)
 * - getForumRules(forumId)
 * - createForum(), toggleForumMembership(), etc.
 *
 * Import rule:
 * - Importar siempre desde `@/features/forums` (este barrel).
 * - No importar desde sub-módulos internos como
 *   `@/features/forums/repositories/selectors`.
 */

export * from "./repositories/index.js";
export * from "./model/index.js";
