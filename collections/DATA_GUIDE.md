# Collections Data Guide

The `collections/` directory contains the canonical Mongo-style JSON datasets used by the frontend mock layer and by backend seed or import workflows.

For the application-wide mock architecture, repository boundaries, and mock-to-API migration process, see [Mock Data](../docs/MOCK_DATA.md).

This directory is data, not application documentation. General project documentation remains under `docs/`.

## How It Works

```text
collections/*.json
        |
        v
src/dataSource/
        |
        v
src/features/*/repositories/*.mock.js
        |
        v
UI components and interfaces
```

- `collections/` stores canonical documents and relationships.
- `src/dataSource/` imports the JSON, builds indexes, strips backend-only fields where needed, and adapts documents to frontend entities.
- Domain repositories expose mock data through the repository/API boundary.
- UI code must not import collection JSON directly.

## Files

| File | Collection/domain | Documents | Notes |
| --- | --- | ---: | --- |
| `users.json` | `users` | 60 | User profiles/identity; frontend must not expose backend-only fields if present. |
| `credentials.json` | `credentials` | 60 | Auth credentials (backend-only). |
| `user_settings.json` | `userSettings` | 60 | Per-user settings (`userId`). |
| `forums.json` | `forums` | 18 | Forum entities. |
| `forum_memberships.json` | `forumMemberships` | 128 | Memberships (`forumId`, `userId`, role/status). |
| `posts.json` | `posts` | 35 | News/opinion post documents. |
| `post_comments.json` | `comments` | 70 | Post comments/replies. |
| `post_interactions.json` | `reactions` | 80 | Votes/reposts per post/user. |
| `user_lists.json` | `userLists` | 12 | User-created lists (`createdByUserId`, `name`, `visibility`, `defaultSort`). |
| `list_posts.json` | `listPosts` | 41 | Items in lists (`listId`, `postId`, `addedByUserId`, `position`, `addedAt`). |
| `saved_lists.json` | `savedLists` | 130 | Lists saved by users (`userId`, `listId`, `savedAt`). |
| `follows.json` | `follows` | 18 | Follow relationships (`followerId`, `followedId`, `createdAt`). |
| `notifications.json` | `notifications` | 30 | User notifications. |
| `trends.json` | `trends` | 35 | Explore/trending topics. |
| `reports.json` | `reports` | 15 | User/content reports. |

Document counts reflect the current checked-in fixtures; keep this guide aligned when collections are regenerated.

## Identity And Relationships

Top-level documents use MongoDB-compatible 24-character hexadecimal `_id` values. Relationships use those IDs instead of legacy keys.

Hand-maintained collections keep their IDs stable. Collections produced by the data generators (for example `user_lists`, `list_posts` and `saved_lists`) receive new random IDs on every run, so regenerate and re-import them together; otherwise their relationships become orphaned.

Important relationships include:

- `posts.authorId` references `users._id`.
- `posts.container.id` references `users._id` or `forums._id`, based on `container.type`.
- `post_comments.postId` references `posts._id`; `post_comments.authorId` references `users._id`; `post_comments.parentComment` references `post_comments._id` for replies.
- `forum_memberships.userId` and `forum_memberships.forumId` reference users and forums.
- `user_lists.createdByUserId` references `users._id`.
- `list_posts.listId` references `user_lists._id`; `list_posts.postId` references `posts._id`; `list_posts.addedByUserId` references `users._id`.
- `saved_lists.userId` references `users._id`; `saved_lists.listId` references `user_lists._id`.
- `follows.followerId` and `follows.followedId` reference users. `follows.createdAt` is a fixed ISO timestamp (contract-aligned; coordinate with B2).
- `notifications` and `reports` reference related users/posts/comments as applicable.

Do not introduce a second identity scheme in a collection. Update the canonical document and its references together.

## Post Rules

`posts.json` combines news and opinion documents (`type`: `news` or `opinion`).

- Each document is an individual post. Collection/field names such as `posts` and `postId` are compatibility contracts.
- News posts use global visibility and contain `newsData`.
- Opinion posts use `followers` or `forum` visibility and contain `opinionData`.
- A user-owned opinion uses `container.type: "user"`; a forum-owned opinion uses `container.type: "forum"`.
- Nested pages inherit parent post identity/engagement; they are not independent posts.
- Public URLs are built from container, post type, and `publicId`.

## Lists

- `user_lists.json` defines list metadata (`name`, `description`, `visibility`, `defaultSort`, timestamps, owner).
- `list_posts.json` defines ordered membership of posts in a list (`position`, `addedAt`, `postId`, `listId`).
- `saved_lists.json` records a user saving another list (`userId`, `listId`, `savedAt`); saving does not duplicate `user_lists` ownership.
- `defaultSort` must be one of `manual`, `recent`, `oldest`, `addedRecent`, `addedFirst` or `popular` (the backend `ListSortCriteria`). Any other value fails the API's list model validation.
- `list_posts.position` is numeric. Generated data uses `0` for the most recently added item; the API may write fractional positions when a post is reordered.
- `preview` and `newsCount` are not stored in these collections. The backend derives them from `list_posts`, with the same logic it runs when a post is added, removed or reordered.

## Reactions

`post_interactions.json` stores likes, dislikes, and reposts:

- `kind: "vote", value: 1` is a like.
- `kind: "vote", value: -1` is a dislike.
- `kind: "repost", value: 1` is a repost.
- A user has at most one vote per post and one repost per post.
- Changing a like to a dislike updates the vote value instead of creating another vote document.

## Media

Mock media uses local simulated-media URLs such as:

```text
http://localhost:8000/simulated-media/images/<...>
http://localhost:8000/simulated-media/videos/<...>
http://localhost:8000/simulated-media/audios/<...>
```

External URLs may remain in link attachments because they represent source links rather than hosted mock media.

## Backend-Only / Sensitive Fields

`credentials.json` is backend-only. If profile/user collections contain backend-only fields (e.g. `passwordHash`, normalized email/handle, `isActive`), the sanitization boundary is in `src/dataSource/` (e.g. `canonicalUsers.js`). Do not bypass it by importing raw documents into UI code.

Backend visibility rules must be mirrored in `src/dataSource/` **before** backend-only fields are stripped. For example, the backend resolves user-owned posts only for active owners (`isActive`). Posts whose owner is inactive must not appear in canonical lists such as `listCanonicalNews()`, or the UI would show cards that open a 404.

## Adding Or Updating Data

1. Preserve `_id` values when changing an existing document.
2. Update every related document when changing an ID or relationship.
3. Keep collection filenames and this guide synchronized (including counts/relationships).
4. Run schema-governance and data-source tests, lint, and the production build before sharing the change.
5. Update the relevant repository/data-source adapter rather than adding data transformation in a component.

Do not create a parallel hand-authored dataset when the required collection already exists. If a domain has no suitable collection, use a domain-local `*.mock.js` file behind its repository boundary.

## MongoDB Import

Each collection file is a JSON array and can be imported with `mongoimport`:

```bash
mongoimport --uri "mongodb://localhost:27017/sunreach" --collection users --file collections/users.json --jsonArray
```

Import related collections in an order that satisfies the target database's validation and indexing rules. These JSON files are not production backups.

### Lists seeding order

1. Replace `user_lists`, `list_posts` and `saved_lists` together (delete the existing documents, then import all three).
2. Run the backend backfill that computes each list's `preview` and `newsCount` (`scripts/backfill_list_previews.py` in the backend repository; see the script for its options). Until it runs, the Lists overview shows lists without a preview or post count.

## Planned Removal

The collections are mock and seed infrastructure. For each domain:

1. Enable and verify the live repository/API branch.
2. Remove the domain from mock configuration.
3. Delete the domain-specific mock adapter when unused.
4. Remove its collection only after no runtime or test code depends on it.
5. Delete `src/dataSource/` and remaining collection infrastructure once all domains use the backend.

