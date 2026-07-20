# Mock Data

This document defines the authoritative rules for mock data in this project.
Read it before adding, modifying, or referencing any mock data file.

---

## Two-level architecture

Mock data is split into two layers with a strict priority rule:

```
docs/mongodb-model/collections/   ← canonical source of truth
src/mockData/                     ← UI-only supplementary data
```

**`docs/mongodb-model/collections/` always wins.**
When a collection exists in `docs/`, `src/mockData/` must not duplicate it.
Instead, `src/mockData/` files that need entity identity data must import
and derive from the corresponding `docs/` JSON.

---

## When to use each layer

### `docs/mongodb-model/collections/`

Use this as the source for any entity that has a real MongoDB collection and
a backend endpoint (current or planned):

- `users.json` — registered user identities
- `forums.json` — forum definitions
- `lists.json` — list metadata
- `feeds.json` — feed documents
- `notifications.json` — notification records
- `follows.json`, `reactions.json`, `comments.json`, etc.

These files reflect the actual database schema. They are the contract between
frontend and backend. **Do not add fields here that do not exist in the backend
model.**

### `src/mockData/`

Use this only for UI-layer data that has no direct backend collection, or for
supplementary data that enriches a collection entry for frontend simulation
purposes (e.g. timeline entries, recommendation lists, following state).

Examples of legitimate `src/mockData/` content:

- `users/timeline.js` — per-user feed entries for profile timeline simulation
- `users/recommendations.js` — suggested users for the aside panel
- `following.js` — following state and suggestions for the Following interface
- `explore/tabs.js`, `explore/timelines.js` — explore UI fixtures
- `lists/overview.js` — list content items (until `listItems` endpoint exists)

---

## Conflict resolution rule

If a field or entity exists in both layers, **`docs/` wins unconditionally.**

`src/mockData/` files that represent the same entity must derive from `docs/`:

```js
// Correct: derive from docs/
import rawUsers from "@docs/mongodb-model/collections/users.json";

export const USER_CORE_DATASET = Object.fromEntries(
  rawUsers.map((user) => {
    const { passwordHash, emailNormalized, handleNormalized, isActive, ...rest } = user;
    const key = `@${(user.handle.startsWith("@") ? user.handle.slice(1) : user.handle).toLowerCase()}`;
    return [key, rest];
  })
);
```

```js
// Wrong: parallel hardcoded copy
export const USER_CORE_DATASET = {
  "@tu_redaccion": { displayName: "Redacción 24/7", ... },
  ...
};
```

---

## Backend-only fields

The following fields exist in `docs/` collections but must be stripped before
reaching the UI layer. Never expose them in components, hooks, or repositories:

- `passwordHash`
- `emailNormalized`
- `handleNormalized`
- `isActive`

Strip them at the derivation point (the `src/mockData/` adapter file), not
inside repositories or components.

---

## Removed fields

Fields that have been removed from the backend model must not be re-introduced
in `src/mockData/` files, even as fallbacks or derived values.

Currently removed:
- `avatarColor` — removed from the user model. Do not derive or default it.
  The only acceptable fallback color is the corporate blue `#2563eb`, applied
  exclusively inside `buildFallbackUser` for unregistered handles.

---

## Adding new mock data

1. Check `docs/mongodb-model/collections/` first. If a collection exists,
   import from there — do not create a parallel copy.
2. If no collection exists yet, add the data to `src/mockData/` and document
   that it is temporary pending the backend endpoint.
3. Strip all backend-only fields at the `src/mockData/` adapter layer.
4. Never hardcode `avatarUrl` values from external CDNs (Unsplash, etc.) in
   entity identity files. Use the URLs from `docs/` or `null`.

---

## Migration path

When a backend endpoint goes live for a flow currently using `src/mockData/`:

1. Remove the mock data from `src/mockData/` for that flow.
2. Update the repository adapter in `src/repositories/` or `src/features/` to
   call the real endpoint via `src/repositories/shared/apiRepository.js`.
3. The `docs/` collection file remains as the schema reference — do not delete it.
