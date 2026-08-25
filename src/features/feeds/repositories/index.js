/**
 * Public barrel for Feeds repositories.
 *
 * Exports core data access and route resolution helpers used across the app.
 * Keep consumers importing from `@/features/feeds/repositories`.
 */

export * from "./feedDocument.repository.mock";
export * from "./feedEntity.repository";
export * from "./feedEnvelopeAdapter";
export * from "./feedPaginationApi";
export * from "./feedReactionsApi";
export * from "./feedDetailApi";
