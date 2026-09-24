# Post rename plan

## Objective

This document defines the remaining rename work for the singular content entity that is represented by the app's two supported item types: `news` and `opinion`.

The project uses the word `feed` in two distinct senses:

1. `feed` as a collection/timeline/domain concept
2. `post` as a singular content entity with type-specific rendering and behavior

This plan keeps the collection/feed naming where it represents the broader timeline, feed stream, route bridge, or repository domain. It only renames the singular entity layer to `post`.

---

## Naming rule

### Rename all frontend `feed` names to `post`

The project must not preserve any frontend names that still use `feed` for the singular content layer. This includes the following cases, which must be renamed in-place:

- `feed` routes and route utilities
- `feedType`
- `FeedItemList`
- `FeedMediaViewer`
- `FeedComposerModal`
- `features/feeds/*`
- `components/feeds/*`
- bridge modules under `src/application/navigation/bridges/feed/*`

The only exception is a truly external backend or persisted data contract that is fixed by another system and cannot be changed in this repo. No local frontend domain should be treated as a permanent `feed` name.

### Rename to `post` when it means singular content entity

These names should be renamed to `post` when they refer to the individual content item rendered as a `news` or `opinion` post:

- singular card implementations and their child components
- singular detail panel implementations
- post-only route components and host connectors
- adapters and helpers that model a single item rather than a feed collection
- any file or symbol name that is not part of the collection/feed domain contract

---

## Mandatory post rename candidates

The following categories should be included in the post rename pass.

### A. Route and browser components

These route files represent a single entity view, not a feed collection:

- `src/application/routes/PostEntityBrowserPage.jsx`  
- `src/application/routes/PostEntityRoute.jsx`  
- `src/application/routes/connectors/PostEntityRouteHostConnector.jsx`  
- any remaining legacy file names that still use `FeedEntity*` or `FeedDetail*` in the singular route layer

### B. Card layer

These are singular content-item renderers for the two supported post types:

- `src/components/feeds/feedCard/PostCard.jsx`  
- `src/components/feeds/feedCard/postStyleContract.js`  
- `src/components/feeds/feedCard/PostCard.module.css`  
- `src/components/feeds/feedCard/parts/FeedItemHeader/*`  
- `src/components/feeds/feedCard/parts/FeedItemBody/*`  
- `src/components/feeds/feedCard/parts/FeedItemSecondaryMenu/*`  
- `src/components/feeds/feedCard/parts/FeedItemMediaGrid/*`  
- `src/components/feeds/feedCard/parts/FeedItemLinkPreviews/*`  
- `src/components/feeds/feedCard/hooks/useFeedItemMediaViewer.js`

The `feed` prefix in `FeedItem*` names is only acceptable if the component is still considered part of the feed collection rendering layer. If the component is specifically attached to the singular card model, rename it to `Post*` for consistency.

### C. Detail panel layer

These are single-item view panels for `news` and `opinion`:

- `src/components/feeds/detailPanel/PostDetailPanel.jsx`  
- `src/components/feeds/detailPanel/PostDetailPanel.module.css`  
- `src/components/feeds/detailPanel/parts/FeedDetail*` (only if the part belongs to the post entity shell)
- `src/components/feeds/detailPanel/utils/feedDetailConstants.js`

### D. Shared item contracts and context

These are shared helpers for a single post entity instead of a collection:

- `src/components/feeds/shared/context/FeedProfileContext.jsx`  
- `src/components/feeds/shared/avatar/renderFeedAvatar.jsx`  
- `src/components/feeds/shared/media/normalizeMediaItem.js`  
- any helper whose purpose is to model one item's rendering contract or profile attachment rather than a stream or list

### E. Behavior layer for a single post item

These should be renamed to `post` only when the API is scoped to a single content item rather than a feed collection:

- `src/components/feeds/behavior/FeedInteractionRouter.js`  
- `src/components/feeds/behavior/FeedBehaviorContract.js`  
- `src/components/feeds/behavior/context/FeedInteractionContext.jsx`  

### F. Tests tied to the singular entity layer

Rename test descriptions and import names when the test targets the post entity, not the collection feed:

- `src/application/routes/__tests__/PostEntityBrowserPage.test.jsx`  
- `src/application/routes/__tests__/PostEntityRoute.test.jsx`  
- `src/application/routes/connectors/__tests__/PostEntityRouteHostConnector.test.jsx`  
- `src/components/feeds/feedCard/__tests__/*` where the test is about a single card contract
- `src/components/feeds/detailPanel/__tests__/*` for single-item behavior

---

## Explicit non-target list

These names are not a final exemption; they are the exact areas that still need the rename pass in this repo:

- `src/components/feeds/`
- `src/features/feeds/`
- `src/application/navigation/bridges/feed/`
- `src/application/routing/viewPaths.js`
- `src/application/routing/paths.js`
- `src/application/routing/tabs/homeFeedTabs.js`
- `src/application/routes/FeedMediaRoute.jsx`
- `src/application/routes/FeedMediaBrowserPage.jsx`
- `src/components/modals/FeedComposerModal/`
- any folder that models the overall feed stream or message composer for a collection UI

This is the core boundary:

- `feed` = legacy naming that must be migrated away in the frontend codebase
- `post` = the canonical name for the singular item / entity / detail panel / card / item route

Any remaining local `feed` name is a rename candidate until it is verified to be an external, non-local contract outside this repository.

---

## Execution rules

1. Only rename symbols and files when their responsibility is singular content rendering.
2. Do not rename collection-level domains or stream APIs unless a separate backend contract change is approved.
3. Prefer direct overwrite/rename in place over creating wrappers or duplicate compatibility layers.
4. Preserve runtime behavior and route compatibility while renaming.
5. Do not rename data contracts or external API fields like `feedType` unless the product decision explicitly changes the backend contract.

---

## Recommended next work order

1. Finish post-only route naming cleanup.
2. Audit remaining singular card/detail-layer names in `src/components/feeds/feedCard` and `src/components/feeds/detailPanel`.
3. Reconcile the shared behavior context names (`FeedInteraction*`, `FeedProfile*`) with the post-only semantics.
4. Leave collection and feed-stream domains untouched.
5. Re-run focused route and card tests after each rename batch.

---

## Completion condition

The rename task is complete only when:

- every singular content entity uses `post` naming
- all remaining `feed` names are confirmed to represent collection/domain semantics
- no orphaned `FeedEntity*` or `FeedDetail*` files remain in the singular entity layer
- focused test coverage for the renamed post route/card flow passes
