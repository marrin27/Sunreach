/**
 * Public barrel for UI components.
 *
 * Purpose:
 * - Groups reusable application components: aside, bars, posts,
 *   menus, modals and UI utilities.
 * - Facilitates canonical imports: `@/components/{sub}` or from this
 *   main barrel when appropriate.
 *
 * Import rules:
 * - Prefer importing from sub-barrels (e.g. `@/components/posts`).
 * - Avoid deep routes to specific files within component folders.
 */

export * from "./aside/index.js";
export * from "./bars/index.js";
export * from "./posts/index.js";
export * from "./menus/index.js";
export * from "./modals/index.js";
export * from "./users/index.js";
export * from "./buttons/index.js";
export * from "./tags/index.js";
export * from "./feedback/index.js";
