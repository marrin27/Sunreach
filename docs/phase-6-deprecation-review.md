# Phase 6 deprecation review (COMPLETED)

This phase confirms that the post migration stays within the intended frontend boundary.

## Final classification rules

Every `Post`/`post` reference is classified as one of the following:

1. `post-entity`
   - The reference describes one single content item (news or opinion) in the UI.
   - Preferred naming: `Post`.
   - Examples: post-card, post detail, post interaction, post route alias.

2. `post-timeline`
   - The reference describes an ordered stream or collection of posts.
   - Preferred naming: `Post timeline`.
   - Examples: Home timeline, Following timeline, forum timeline, history timeline, list timeline, stream pagination.

3. `transport-compatibility`
   - The reference reflects a backend or mock transport contract.
   - Preferred naming: `/posts` and related route-resolver names.
   - Examples: `/posts/u/:owner/:type/:publicId`, post route param objects, backend list/detail paths.

4. `persistence-compatibility`
   - The reference maps to stored data or fixture names that remain stable.
   - Preferred naming: do not rename in this frontend migration.
   - Examples: `postId`, persisted mock collection file names, cached route metadata.

5. `general-english`
   - Ordinary language usage where `post` is not a technical concept.
   - Leave unchanged unless product copy intentionally uses `timeline` or `post`.

## Current status

The migration is complete. The internal codebase now uses `Post` for content entities and `Post timeline` for collections.

Examples of post semantics:
- `src/application/navigation/bridges/post/*` (route service for post routes)
- `src/features/posts/repositories/postDetailApi.js`
- `src/features/posts/repositories/postPaginationApi.js`
- `src/features/posts/repositories/postReactionsApi.js`
- `src/features/posts/model/postRouteParams.js`
- `src/dataSource/canonicalPosts.js`
- route paths like `/posts/...` and `/posts/u/:owner/:type/:publicId`
- persisted fields such as `postId` and `postRouteParams`

Examples of post-oriented naming:
- `PostCard`, `PostDetailPanel`, `PostMediaViewer`, `PostVideoPlayer`
- `createPostBehaviorContract`, `resolvePostInteraction`
- `getPostOwnerSlug`, `getPostRouteParts`, `normalizePostType`

## Closure rule

All frontend code and documentation uses `post` terminology. No backward-compatibility aliases remain.

---

**Status**: Migration complete. File/directory rename from `feeds` to `posts` done. Internal identifiers updated. No backward-compatibility aliases preserved.
