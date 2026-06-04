/**
 * Public barrel for canonical global repositories.
 *
 * This folder defines the data access boundary for canonical entities from the
 * simulated backend: profiles, news, and opinions. All UI, hooks, contexts, and
 * cross-cutting logic consume from here.
 *
 * RULE: Import from barrels (@/repositories/profile), not from sub-modules
 * (@/repositories/profile/selectors).
 */

export * from "./profile/index.js";
export * from "./news/index.js";
export * from "./opinion/index.js";
export * from "./shared/index.js";
