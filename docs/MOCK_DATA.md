# Mock Data

This document defines the authoritative rules for mock data in this project.

For collection schemas, relationships, import instructions, and collection editing rules, see [Collections Data Guide](../collections/DATA_GUIDE.md).

Read it before adding, modifying, or referencing any mock data file.

The mock/real split described here is **provisional**. It exists to let the frontend run standalone while backend endpoints come online domain by domain, and it is designed to be deleted in full — env vars, `isMockApiMode()`, every `.mock.js` file — once the backend covers 100% of the app.

Every rule below exists to make that eventual purge mechanical instead of an archaeology dig.

---

## Layers

```text
collections/                      ← canonical seed data (JSON), shared with the backend
src/dataSource/                   ← bridge from collections/ JSON into JS entities the frontend can use
src/features/<domain>/repositories/ ← domain access layer (the only place *.mock.js may be imported)
```

`src/dataSource/` (`canonicalUsers.js`, `canonicalPosts.js`, `canonicalFollows.js`, `canonicalLists.js`, `canonicalNotifications.js`, `canonicalTrends.js`, plus `collectionUtils.js` / `postStatsFields.js`) derives JS entities from `collections/*.json`.

The canonical `posts` collection stores individual post entities. In frontend
domain language, each `news` or `opinion` document is a **post**; `feed` remains
the compatibility and timeline vocabulary for ordered collections.

It is entirely mock/dev infrastructure from the frontend's perspective — nothing here should ever be read from the browser once the backend serves this same data over HTTP.

The whole directory is designed to be deleted as one unit; that is why it lives in its own top-level folder instead of being scattered per domain.

### Backend-only fields

Fields such as `passwordHash`, `emailNormalized`, `handleNormalized`, and `isActive` exist in `docs/` collections but must never reach the UI layer.

Strip them at the `dataSource/` derivation point.

## The `.mock.js` convention

Any file whose sole purpose is mock data or mock-only resolution logic ends in `.mock.js`.

Examples:

```text
forums.mock.js
user.mock.js
postDocument.repository.mock.js
```

This makes the eventual purge a single command:

```bash
find src -name "*.mock.js" -delete
```

Whatever breaks after that command is exactly the remaining reconnection work — no manual audit needed.

Domain access files themselves follow:

```text
<domain>.repository.js
```

Examples:

```text
forums.repository.js
lists.repository.js
```

Never use:

```text
<domain>Repository.js
```

This keeps the two roles visually distinct at a glance:

* `.repository.js` is the gated boundary.
* `.mock.js` is what it is allowed to hide behind that gate.

---

## The repository/API boundary

Every domain exposes its mock-or-real behavior through exactly one boundary:

* a `*.repository.js` file; or
* a `*.api.js` file.

The boundary must use `resolveApiOrMock` / `mutateApiOrMock` from:

```text
src/api/apiRepository.js
```

or a direct `isMockApiMode()` check from:

```text
src/api/httpClient.js
```

### Featured sources

The Lists and Settings featured-source rails load through the Lists repository.
In mock mode it uses a temporary local mock that selects three random users
from the registered `collections/users.json` data.

The frontend repository calls `GET /api/v1/featured-sources` in real API mode
(using `/featured-sources` relative to the configured API base URL). Return a
JSON array of up to three registered-user objects with these UI fields:

```json
[
  {
    "id": "canonical-user-id",
    "handle": "@registered_handle",
    "displayName": "Registered user",
    "initials": "RU",
    "avatarUrl": null,
    "bio": ""
  }
]
```

`id` and `handle` must identify a real, profile-navigable user. `avatarUrl` may
be `null` and `bio` may be empty; the frontend does not generate identity
fallbacks. Keep the response as an array, which is the shape currently
validated by `listFeaturedSources()`.

### Mock import restriction

**Rule, enforced by `no-restricted-imports` in `eslint.config.js`:**

Files under:

```text
src/interfaces/
src/components/
src/application/
src/features/*/hooks/
```

may not import a `*.mock.js` file, directly or transitively through a sync mock-only function.

UI code must only ever call the gated async functions exported by the repository, such as:

```text
listX()
getX()
```

Never call the underlying mock resolver directly.

The rule is scoped to these UI folders rather than to every file outside `*.repository.js` by naming convention, because domain access files do not share one consistent suffix.

For example:

```text
postDetailApi.js
forums.content.js
selectors.js
```

are all legitimate repository-layer files.

The folder boundary is therefore the reliable signal, not the filename pattern.

This is the rule that was violated — and subsequently fixed — for:

* `forums`
* `following`
* `history`
* `notifications`
* `search`
* `explore`

earlier in this project's history.

Those bugs are the reason this rule exists.

---

## Adapters for real payloads are not mock code

A function that adapts a **backend payload** to a UI entity is production code, even if it was first written for a mock. Code reachable from a real-mode branch must not import a `*.mock.js` file; otherwise `find src -name "*.mock.js" -delete` breaks real mode instead of only exposing unfinished migration work.

Put shared adapters in a module without the `.mock` suffix (for example `postDocument.adapter.js`) and let the mock resolver call it, not the other way around.

Known exception to remove: `lists.repository.js` imports `adaptPostDocumentToUiEntity` from `postDocument.repository.mock.js` in its real-mode branch (list posts and list preview). Move that adapter before the final purge.

---

## Forcing a domain to mock independently of the global mode

`VITE_API_MODE` in `.env` is the global switch.

For domains that do not have a live backend endpoint yet, even while the rest of the app runs in real mode, add the domain key to `VITE_MOCK_DOMAINS` and pass it to:

```text
isMockApiMode(domain)
```

or:

```text
resolveApiOrMock({ ..., domain })
```

at each call site.

**`VITE_MOCK_DOMAINS` in `.env` is the single source of truth for which domains are forced to mock.**

Do not copy that list into this document — it will go stale.

Read `.env` directly.

### A card and its detail must resolve from the same source

Interfaces can be mocked per domain while the global mode is real. `fetchPostRouteDetail` currently chooses between mock and API using only the global mode. A post card rendered by a mocked domain (for example Search or History) therefore opens a detail that asks the backend for a fixture id, and fails with a 404 when the backend does not have that user or post.

Until detail resolution takes the origin domain into account, fixtures shown by a mocked domain must also exist in the backend database and follow the backend visibility rules (for example, posts of inactive users are not served).

---

## Adding new mock data

### 1. Check canonical collections first

Check:

```text
collections/
```

first.

If a collection exists, derive the data from it via:

```text
src/dataSource/
```

Do not create a parallel hand-authored copy.

### 2. Add domain-local mock data when no collection exists

If no collection exists yet, add the data under:

```text
src/features/<domain>/repositories/
```

and name the file:

```text
*.mock.js
```

### 3. Expose mock data only through the repository/API boundary

Expose it to the rest of the application only through the domain's:

```text
<domain>.repository.js
```

or:

```text
*.api.js
```

Gate the mock branch with:

```text
isMockApiMode()
```

or:

```text
isMockApiMode(domain)
```

### 4. Do not hardcode external avatar URLs

Never hardcode `avatarUrl` values from external CDNs in entity identity files.

Use URLs from:

```text
docs/
```

or:

```text
null
```

### 5. Ephemeral UI state is not mock data

Some interface state is intentionally local to a screen and has no repository
counterpart. The clearest example is the **follow / notification preferences**
in `src/interfaces/Following/`:

* `useFollowingPreferences` owns them in memory.
* They are seeded from the followed-profiles repository payload.
* They are never written back to any endpoint, so unmounting the Following
  screen discards the changes.

This is a deliberate gap, not an oversight. When a real follow endpoint lands,
the write path belongs in `src/features/following/repositories/following.repository.js`
(behind `isMockApiMode("following")`), and `useFollowingPreferences` becomes
the caller of that repository instead of the owner of the state.

Do not work around the missing endpoint by persisting preferences to
`localStorage` or by importing a `*.mock.js` file from the interface layer.
Both violate the repository boundary above.

---

## Migration path — when a backend endpoint goes live for a domain

### Mock-data indicator removal

`src/application/appShell/MockDataIndicator.jsx` is temporary migration UI. Keep
the badge while any route still reads mock data, including domain overrides in
`VITE_MOCK_DOMAINS` and local-only interfaces such as Settings.

Remove the indicator only after **every user-facing interface** is verified to
use live backend data (including reads and mutations), and `VITE_MOCK_DOMAINS`
is empty. Then remove:

* `MockDataIndicator` import and render from `src/application/AppRouter.jsx`;
* `src/application/appShell/MockDataIndicator.jsx`;
* `src/application/appShell/MockDataIndicator.module.css`;
* `src/application/appShell/__tests__/MockDataIndicator.test.jsx`.

Continue with the final mock-infrastructure purge below; removing the badge by
itself does not mean mock infrastructure has been fully migrated.

`resolveMockDomainForPath` is exported from `MockDataIndicator.jsx`. If production code needs it, move it to a routing utility first: the component is deleted in the final purge.

### 1. Remove the domain from `VITE_MOCK_DOMAINS`

Remove the domain from:

```text
.env
```

specifically from:

```text
VITE_MOCK_DOMAINS
```

### 2. Enable the real API branch

Update the domain's:

```text
*.repository.js
```

or:

```text
*.api.js
```

real-mode branch to call the live endpoint via:

```text
src/api/httpClient.js
```

if it does not already do so.

Several domains already have this branch written and simply remain unreachable while forced to mock.

### 3. Delete migrated mock files

Once every domain that used a given `*.mock.js` file has a live real branch, delete that `*.mock.js` file.

The ESLint rule above guarantees that no file outside the repository boundary ever depended on it directly, so this is a safe, isolated deletion.

Once every domain has been migrated, run:

```bash
find src -name "*.mock.js" -delete
```

and let the build identify anything that was missed.

### 4. Delete canonical mock infrastructure last

Delete:

```text
collections/
```

and:

```text
src/dataSource/
```

as one unit.

These directories are deleted only after no `*.mock.js` file references them anymore.

---

## Final purge order

The intended complete migration therefore follows this order:

```text
1. Backend endpoint becomes available
2. Remove domain from VITE_MOCK_DOMAINS
3. Enable/verify the real repository/API branch
4. Delete the corresponding *.mock.js files
5. Repeat until every domain is backed by the API
6. Run find src -name "*.mock.js" -delete
7. Remove mock-related environment configuration
8. Delete collections/
9. Delete src/dataSource/
10. Remove isMockApiMode() and remaining mock infrastructure
```

The mock layer is therefore intentionally temporary infrastructure. Its structure must remain sufficiently isolated that removing it is a mechanical migration rather than a manual dependency audit.
