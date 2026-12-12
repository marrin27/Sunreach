/**
 * Public barrel for Posts feature domain.
 *
 * Posts handles rendering, pagination, reactions, and routing of post entities.
 * External consumers import from this barrel.
 */

export * from "./repositories/index.js";
export * from "./pagination/index.js";
export * from "./model/index.js";
export { hydrateNews } from "./entities/news/hydration";
export * from "./model/postVisibility";
