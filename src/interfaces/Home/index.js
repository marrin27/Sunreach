/**
 * Home module boundary:
 * - `Home.page.jsx`: render/UI composition and providers only.
 * - `hooks/`: domain state, side effects, and handlers.
 * - `adapters/`: post behavior contracts.
 * - `routing/`: local navigation with Home snapshots.
 * - `feature-data/`: data sources, API, selectors, and publishing.
 *
 * Maintenance rule: do not move business logic back into `Home.page.jsx`.
 */
export { default } from "./Home.page";
