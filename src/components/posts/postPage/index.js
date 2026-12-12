/**
 * Public entry for the PostPage component.
 *
 * Other post components import `PostPage` and its helpers from here instead of
 * reaching into `postPage/` internals.
 */

export { default, default as PostPage } from "./PostPage";
export * from "./pageMeta";
export { default as usePostPageModel } from "./hooks/usePostPageModel";
