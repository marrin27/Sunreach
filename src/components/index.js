/**
 * Public barrel for UI components.
 *
 * Purpose:
 * - Agrupa componentes reutilizables de la aplicación: aside, bars, feeds,
 *   menus, modals y utilidades UI.
 * - Facilita importaciones canónicas: `@/components/{sub}` o desde este
 *   barrel principal cuando convenga.
 *
 * Import rules:
 * - Preferir importar desde sub-barrels (ej. `@/components/feeds`).
 * - Evitar rutas profundas a archivos concretos dentro de carpetas de
 *   componentes.
 */

export * from "./aside/index.js";
export * from "./bars/index.js";
export * from "./feeds/index.js";
export * from "./menus/index.js";
export * from "./modals/index.js";
export * from "./uiUtils/index.js";
