# Collections Data Guide

The `collections/` directory contains the canonical Mongo-style JSON datasets used by the frontend mock layer and by backend seed or import workflows.

For the application-wide mock architecture, repository boundaries, and mock-to-API migration process, see [Mock Data](../docs/MOCK_DATA.md).

This directory is data, not application documentation. The JSON files are intentionally kept at the repository root so their ownership and runtime role are visible. General project documentation remains under `docs/`.

## How It Works

The data flow is:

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
- `src/dataSource/` imports the JSON, builds indexes, strips backend-only fields, and adapts documents to frontend entities.
- Domain repositories expose mock data through the repository/API boundary.
- UI code must not import collection JSON directly.
- The `@collections` alias is shared by Vite and Jest.

The mock layer is temporary infrastructure. When a domain receives a live backend endpoint, its repository should switch to the real API, its mock data should be removed when no longer needed, and the corresponding collection can eventually be deleted.

## Files

| File | Collection | Documents |
| --- | --- | ---: |
| `users.json` | `users` | 85 |
| `forums.json` | `forums` | 13 |
| `forumMemberships.json` | `forumMemberships` | 47 |
| `posts.json` | `posts` | 134 |
| `post_comments.json` | `comments` | 116 |
| `post_interactions.json` | `reactions` | 25 |
| `lists.json` | `lists` | 10 |
| `listItems.json` | `listItems` | 38 |
| `follows.json` | `follows` | 18 |
| `notifications.json` | `notifications` | 20 |
| `reports.json` | `reports` | 3 |
| `userSettings.json` | `userSettings` | 1 |
| `trends.json` | `trends` | Not recorded in metadata |

`metadata.json` records generation details, generated users, and the collection inventory. Keep it synchronized whenever collection files are added, removed, or regenerated.

## Identity And Relationships

Top-level documents use deterministic MongoDB-compatible 24-character hexadecimal `_id` values. Relationships use those IDs instead of temporary or legacy keys.

Important relationships include:

- `posts.authorId` references `users._id`.
- `posts.container.id` references either `users._id` or `forums._id`, based on `container.type`.
- `comments.postId` references `posts._id`.
- `comments.authorId` references `users._id`.
- `comments.parentComment` references `comments._id` for replies.
- `forumMemberships.userId` and `forumMemberships.forumId` reference users and forums.
- `listItems.listId` references lists. `listItems.postId` references posts;
  existing fixtures may use the legacy `feedId` field for that same post
  relationship, which the data-source adapter accepts.
- `follows.followerId` and `follows.followingId` reference users.
- `notifications` and `reports` reference their related users, posts, and comments.

Do not introduce a second identity scheme in a collection. Update the canonical document and its references together.

## Post Rules

`posts.json` combines news and opinion documents. The `type` field is either `news` or `opinion`.

In frontend terminology, each document in this collection is an individual
post. The collection and relationship names remain `posts` and `postId` for
backend seed/import compatibility; they must not be bulk-renamed as part of the
frontend vocabulary migration.

- News posts use global visibility and contain `newsData`.
- Opinion posts use `followers` or `forum` visibility and contain `opinionData`.
- A user-owned opinion uses `container.type: "user"`.
- A forum-owned opinion uses `container.type: "forum"`.
- Nested pages inherit the parent post identity and engagement; they are not independent posts.
- Public URLs are built from the container, post type, and `publicId`.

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
http://localhost:8000/simulated-media/images/2026/05/<id>.jpg
http://localhost:8000/simulated-media/videos/2026/05/<id>.mp4
http://localhost:8000/simulated-media/audios/2026/05/<id>.mp3
```

External URLs may remain in link attachments because they represent source links rather than hosted mock media. Keep media validation tests passing when adding or changing media records.

## Backend-Only Fields

Some user fields exist for backend or seed workflows but must not reach the UI, including:

- `passwordHash`
- `emailNormalized`
- `handleNormalized`
- `isActive`

The sanitization boundary is `src/dataSource/canonicalUsers.js`. Do not bypass it by importing raw user documents into UI code.

## Adding Or Updating Data

1. Check this guide and `metadata.json` before editing a collection.
2. Preserve `_id` values when changing an existing document.
3. Update every related document when changing an ID or relationship.
4. Keep collection filenames and metadata entries synchronized.
5. Run the schema-governance and data-source tests.
6. Run lint and the production build before sharing the change.
7. Update the relevant repository adapter rather than adding data transformation in a component.

Do not create a parallel hand-authored dataset when the required collection already exists. If a domain has no suitable collection, use a domain-local `*.mock.js` file behind its repository boundary.

## MongoDB Import

Each collection file is a JSON array and can be imported with `mongoimport`:

```bash
mongoimport --uri "mongodb://localhost:27017/sunreach" --collection users --file collections/users.json --jsonArray
```

Import related collections in an order that satisfies the target database's validation and indexing rules. This repository does not treat the JSON files as production backups.

## Planned Removal

The collections are mock and seed infrastructure. For each domain:

1. Enable and verify the live repository/API branch.
2. Remove the domain from mock configuration.
3. Delete the domain-specific mock adapter when unused.
4. Remove its collection only after no runtime or test code depends on it.
5. Delete `src/dataSource/` and the remaining collection infrastructure once all domains use the backend.
