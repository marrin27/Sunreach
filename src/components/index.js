/**
 * Public barrel for UI components.
 *
 * Purpose:
 * - Groups reusable application components: aside, bars, feeds,
 *   menus, modals and UI utilities.
 * - Facilitates canonical imports: `@/components/{sub}` or from this
 *   main barrel when appropriate.
 *
 * Import rules:
 * - Prefer importing from sub-barrels (e.g. `@/components/feeds`).
 * - Avoid deep routes to specific files within component folders.
 */

export * from "./aside/index.js";
export * from "./bars/index.js";
export * from "./feeds/index.js";
export * from "./menus/index.js";
export * from "./modals/index.js";
export * from "./uiUtils/index.js";
