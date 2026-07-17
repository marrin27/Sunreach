/**
 * Public barrel for canonical global repositories.
 *
 * This folder defines the data access boundary for canonical entities from the
 * simulated backend: users, news, and opinions. All UI, hooks, contexts, and
 * cross-cutting logic consume from here.
 *
 * RULE: Import from barrels (@/repositories/user), not from sub-modules
 * (@/repositories/user/selectors).
 */

export * from "./user/index.js";
export * from "./news/index.js";
export * from "./opinion/index.js";
export * from "./shared/index.js";
