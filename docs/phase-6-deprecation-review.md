# Phase 6 deprecation review

This phase confirms that the compatibility-first feed/post migration stays within the intended frontend boundary.

## Final classification rules

Every remaining `Feed`/`feed` reference must be classified as one of the following:

1. `post-entity`
   - The reference describes one single content item (news or opinion) in the UI.
   - Preferred naming: `Post`.
   - Examples: post-card, post detail, post interaction, post route alias, post compatibility exports.

2. `timeline-feed`
   - The reference describes an ordered stream or collection of posts.
   - Preferred naming: `Feed`.
   - Examples: Home feed, Following feed, forum feed, history feed, list feed, stream pagination.

3. `transport-compatibility`
   - The reference reflects a backend or mock transport contract that is intentionally unchanged.
   - Preferred naming: keep `/feeds` and related route-resolver names.
   - Examples: `/feeds/u/:owner/:type/:publicId`, feed route param objects, backend list/detail paths.

4. `persistence-compatibility`
   - The reference maps to stored data or fixture names that must remain stable.
   - Preferred naming: do not rename in this frontend migration.
   - Examples: `feedId`, persisted mock collection file names, cached route metadata.

5. `general-english`
   - Ordinary language usage where `feed` is not a technical concept.
   - Leave unchanged unless product copy intentionally uses `timeline` or `post`.

## Current status

The migration is intentionally not a full backend rename. The current repo still contains valid `Feed` references in the timeline and transport layers, and those remain authorized under the compatibility contract.

Examples of intentionally retained feed semantics:

- `src/application/navigation/bridges/feed/*`
- `src/features/feeds/repositories/feedDetailApi.js`
- `src/features/feeds/repositories/feedPaginationApi.js`
- `src/features/feeds/repositories/feedReactionsApi.js`
- `src/features/feeds/model/feedRouteParams.js`
- `src/dataSource/canonicalFeeds.js`
- route paths like `/feeds/...`
- persisted fields such as `feedId` and `feedRouteParams`

Examples of approved post-oriented aliasing:

- `PostCard`, `PostDetailPanel`, `PostMediaViewer`, `PostVideoPlayer`
- `createPostBehaviorContract`, `resolvePostInteraction`
- `getPostOwnerSlug`, `getPostRouteParts`, `normalizePostType`
- locale aliases that map `post` to the same feed-backed namespace

## Closure rule

Do not remove compatibility aliases or rename transport fields unless a separate backend migration is approved. This phase ends with the repo classified and documented, not with a broad persistence rewrite.
