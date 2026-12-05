# Collections Data Guide

The `collections/` directory contains the canonical Mongo-style JSON datasets used by the backend seed workflow (`scripts/seed_database.py` in the backend repository).

The frontend no longer reads these files: there is no mock mode and `src/dataSource/` was removed. The directory stays here only until it is moved to the backend repository (see the backend README, "Seed Migration Plan").

This directory is data, not application documentation. General project documentation remains under `docs/`.

## How It Works

```text
collections/*.json
        |
        v
backend scripts/seed_database.py  ->  MongoDB  ->  backend API  ->  frontend
```

- `collections/` stores canonical documents and relationships.
- The backend seed script imports them into MongoDB in dependency order.
- The frontend only sees them through the API; UI code must not import collection JSON.

## Files

| File | Collection/domain | Documents | Notes |
| --- | --- | ---: | --- |
| `users.json` | `users` | 60 | User profiles/identity; frontend must not expose backend-only fields if present. |
| `credentials.json` | `credentials` | 60 | Auth credentials (backend-only). |
| `user_settings.json` | `userSettings` | 60 | Per-user settings (`userId`). |
| `forums.json` | `forums` | 18 | Forum entities. |
| `forum_memberships.json` | `forumMemberships` | 128 | Memberships (`forumId`, `userId`, role/status). |
| `posts.json` | `posts` | 49 | 35 news + 14 opinion posts, all produced by `generate-posts.js`. Forum posts are authored by active members. |
| `post_comments.json` | `comments` | 70 | Post comments/replies. |
| `post_interactions.json` | `reactions` | 80 | Votes/reposts per post/user. |
| `user_lists.json` | `userLists` | 12 | User-created lists (`createdByUserId`, `name`, `visibility`, `defaultSort`). |
| `list_posts.json` | `listPosts` | 36 | Items in lists (`listId`, `postId`, `addedByUserId`, `position`, `addedAt`). |
| `saved_lists.json` | `savedLists` | 171 | Lists saved by users (`userId`, `listId`, `savedAt`). |
| `follows.json` | `follows` | 162 | Follow relationships (`followerId`, `followedId`, `createdAt`). |
| `notifications.json` | `notifications` | 30 | User notifications. |
| `trends.json` | `trends` | 35 | Explore/trending topics. |
| `reports.json` | `reports` | 15 | User/content reports. |

Document counts reflect the current checked-in fixtures; keep this guide aligned when collections are regenerated.

## Generation Order

Generators are the only way these files are produced; there is no post-processing step. Every generator reads the collections it depends on through `json-io.js`, which accepts BOM/CRLF/UTF-16 files and **fails loudly** (no silent fallbacks, no invented ids). Run them in this order, from the collections directory:

```text
generate-users            -> users.json (+ media.json, the fixed media pool)
generate-forums           -> forums.json
generate-forum-memberships-> forum_memberships.json
generate-posts            -> posts.json            (needs users, forums, memberships)
generate-comments         -> post_comments.json    (needs posts, users)
generate-post-interactions-> post_interactions.json
generate-user-lists / generate-list-posts / generate-saved-lists
generate-follows, generate-user-settings, generate-reports
generate-trends           -> trends.json           (needs users)
generate-notifications    -> notifications.json    (needs posts, users, post_comments, forum_memberships)
validate-collections      -> checks references between every collection (read-only)
```

Run `node validate-collections.js <collections-dir>` after regenerating and fix every reported problem before importing: it verifies that post authors, user containers, forum containers, comments, follows and memberships reference existing documents, and that handles and public post routes are unique. Exit code `1` means problems were found.

Rules the generators guarantee:

- A post whose `container.type` is `forum` belongs to that forum only: it is never listed on the author's public profile, the global feed or news search.
- Posts inside a forum are authored by an active member of that forum; about 30% of posts are `opinion` posts (followers scope on a user timeline, forum scope inside a forum).
- Trend `voices` are real user handles (the most-followed active users), never invented names.
- All images/videos (users, forums, posts, trends) are assets of the fixed media pool and use backend media URLs (`{PUBLIC_BASE_URL}/simulated-media/...`). Only link-preview targets are external `.example` URLs.

## Media

`media.json` is the `media` collection (`id`, `object_key`, `content_type`, `size_bytes`, `sha256`, `status`, `created_at`; no `_id`, no `url`). `media-registry.js` writes it on every run. Posts, users, forums and trends reference its 10 fixed assets (7 images, 3 videos). The files must also exist in the backend media directory (`MEDIA_FILES_DIR`, default `../../backend/.dev-media`): the registry writes the placeholder PNGs, the 3 videos must be dropped manually.

## Known Limitations

- `users.stats` is a synthetic figure, not derived from follows/memberships; likewise `posts.stats`.
- Regenerating any collection gives new random `_id`s: regenerate and re-import the dependent collections together.
