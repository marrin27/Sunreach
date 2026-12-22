# Architecture

This document explains the current frontend architecture of Sunreach and the intended direction for future development.

---

## Overview

Sunreach reads all of its data from the backend API. The local mock layer
(mock mode, `*.mock.js` files, `src/dataSource/`) was removed; screens show
explicit loading, empty and error states while real data is requested.

Flows whose backend endpoint does not exist yet (forum writes, follow/unfollow,
preference persistence, comment/reply creation, polls) are never simulated on
the client. Depending on the flow they are reported as unavailable, or they stay
visible with a `PendingFeatureNotice` that says the endpoint is still under
development (see **Pending backend work**).

---

## Main Principle

The main architectural principle is separation of concerns.

The application should avoid mixing:

- UI rendering
- Data loading
- Business rules
- Future API integration logic

A component should not need to know which endpoint, cache or adapter provides
its data.

The directory structure must also reveal ownership. A developer should be able
to locate where a responsibility is added, changed or removed from directory
names, file names and file contents without relying on project history.

---

## Suggested Layers

The frontend can be organized into these layers:

```txt
UI Layer
Application Logic Layer
Data Access Layer
```

---

## 📂 Project Structure

The directory layout below reflects ownership so a developer can locate a
responsibility from path names without relying on project history.

```txt
src/application/             Routing shell, view states, boundary providers, core app shell.
|-- AppRouter.jsx            Route registry, lazy routes, Suspense, AppRouteErrorBoundary.
|-- AppProviders.jsx         Provider shell.
|-- AppBootSplash.jsx        Suspense fallback while routes lazy-load.
|-- AppConnectionError.jsx   Full-screen error (with retry) when the backend is unreachable at startup.
|-- auth/
|   |-- authSession.js       In-memory AUTH_STATE (access token + user, subscribers).
|   |-- sessionScope.js      Registry of per-user resets (logout / account change).
|   |-- authApi.js           fetchAuthenticatedUser (/auth/me), logoutAuthenticatedSession (/auth/logout).
|   |-- AuthSessionRouter.jsx Session bootstrap guard (refresh before shell renders).
|   |-- useBootstrapSession.js
|   |-- useAuthenticatedUser.js
|-- routing/
|   |-- paths.js             ROUTE_PATHS constants.
|   |-- viewPaths.js         Path builders (home, search, post detail, etc.).
|   |-- query.js             buildPathWithQuery, resolveSafeReturnPath.
|   |-- clientNavigation.js  useClientLocation, useClientNavigate, useClientParams, useClientSearchParams.
|   |-- routeContracts.js    Route contract definitions.
|   `-- tabs/                Tab route definitions (homePostTabs, forumsTabs).
|-- navigation/
|   |-- sections.js          Navigation section definitions.
|   |-- scopes.js            View scope definitions.
|   |-- originViewPaths.js   Origin view path helpers.
|   `-- bridges/
|       |-- scope/           scopedRouteUtils
|       |-- profile/         profileNavigation
|       `-- post/            usePostRouteBridge, postRouteService, postSelection, postScrollMemory, postRouteScrollPolicy, postNavigationPaths, postNavigationContract, postMediaRouteUtils, openPostDetailIfAvailable, nonMediaReturnPath, entityNormalizers, media/mediaNormalizers
|-- appShell/
|   |-- AppShellLayout.jsx   3-column scaffold host (BrowserRouteHost + layout shell).
|   |-- BrowserRouteHost.jsx Route host wrapper.
|   |-- AppComposerProvider.jsx
|   |-- context/AppShellContext.jsx
|   `-- resolveActiveSection.js
|-- state/
|   |-- uiStore.jsx          Shared application state.
|   |-- pageMemoryStore.jsx  View/scroll memory scoped by page key.
|   |-- ScopedViewRoute.jsx  Page-keyed scoped view route.
|   |-- PageViewStateScope.jsx
|   |-- DynamicScopedViewRoute.jsx
|   `-- context/ViewStateScopeContext.jsx
src/components/              Reusable components grouped by purpose (see Component layout).
src/contexts/                Domain-agnostic context factories (see Contexts).
src/contracts/               Unified entity contracts, timestamp resolution, and normalizers.
src/features/*/              Domain-driven workflows: repositories, hooks, contexts.
src/hooks/                   Cross-cutting structural custom React hooks.
src/i18n/                    Translation engines, schemas, context, interpolation helpers, locales.
src/interfaces/              Core application layout views (pages).
src/layout/                  Shared global viewport wrappers.
src/styles/                  Shared tokens, variable tables, base CSS variables.
src/test-utils/              Shared test mocks, providers, assertion helpers.
src/utils/                   Pure helper utility matrices.
src/api/
|-- httpClient.js            Shared HTTP client: getApiBaseUrl, 401 refresh interceptor.
`-- apiRepository.js         Payload shape guards (isArrayPayload, isObjectPayload).
src/config/                  Tunable constants (pagination, rendering, timing) and env.js (getEnv for VITE_* variables). See docs/TUNING.md.
vite.config.mjs              Vite config: /api proxy, CSP headers, path aliases, manualChunks.
collections/                 Example JSON datasets, identical to the backend's; optional, any backend data works. See collections/DATA_GUIDE.md.
docs/                        Architecture blueprints and accessibility matrix.
public/                      Static asset binaries directly served by Vite.
scripts/                     Data generators, database seeding, test video generation, collection migrations, contract tooling, validation utilities.
```

**Cross-references:**

- README.md **📂 Repository Structure** (high-level directory table + key files).
- `collections/DATA_GUIDE.md` (example collection schemas and relationships; the same directory exists in the backend repository).

---

## UI Layer

The UI layer contains visual components and pages.

Examples:

```txt
src/components/
src/interfaces/
src/layout/
```

Responsibilities:

- Render interface elements (avatars always go through `components/users/Avatar`)
- Receive data through props or hooks
- Trigger user actions
- Show loading, empty and error states
- Stay as reusable as possible

The UI layer should not depend on raw backend payloads: repositories adapt them first.

### Styling architecture

The project uses a hybrid CSS architecture:

- **Global CSS** in `src/styles/` — shared tokens, variable tables, base CSS variables.
- **CSS Modules** — component-scoped styles (`*.module.css`).
- **Isolated interface stylesheets** — per-view styles under `src/interfaces/`.

### Responsive size levels

Layout adapts at three size levels, owned by `AppThreeColumnScreen`:

| Level | Viewport | Behavior |
| --- | --- | --- |
| Main | above 1280px | Sidebar, main column and aside are all visible. |
| Intermediate | up to 1280px | The aside is hidden and the main column takes the full width. |
| Smallest | up to 600px | The sidebar rail stops being sticky and the page scrolls as a whole. |

Every interface must behave the same at each level. An interface passes its own
`asideClassName`, but that class must not redeclare `display` (Forums did, which
kept its aside visible at the intermediate level); only add spacing there.
Component-level responsive tweaks (for example the post action bar) use container
queries so they follow the width of the surrounding column, not the viewport, and
leave the main-level layout untouched.

3-column views must use `AppThreeColumnScreen` as the single source of truth for
`layoutStyles.page`, `layoutStyles.layout`, `layoutStyles.contentRegion`, and
`AppThreeColumnScreen.module.css` classes (`threeColumnLayout`,
`threeColumnMain`, `threeColumnAside`, `threeColumnAsideInner`). Documented
exceptions: Explore, Profile, and `PostDetailPanel` with `withThreeColumnLayout`.

**Cross-references:**

- README.md `🛠️ Tech Stack` (hybrid CSS summary).
- `docs/ThreeColumnScreenPolicy.md` (scaffold policy and exceptions).

---

## Application Logic Layer

This layer contains hooks, state management and view logic.

Examples:

```txt
src/hooks/
src/application/        (view state, providers)
src/features/*/contexts/
```

Responsibilities:

- Manage component state
- Connect UI with services
- Handle view-specific behavior
- Encapsulate reusable frontend logic

---

## Data Access Layer

This layer is responsible for retrieving and preparing data.

Examples:

```txt
interfaces/{View}/feature-data/{view}.api.js
features/{domain}/repositories/
api/httpClient.js
api/apiRepository.js
```

Responsibilities:

- Request data from the backend
- Adapt payloads (post envelopes, forums, trends) to UI entities
- Keep small in-memory caches filled only from API responses (for example forums)
- Centralize data access

Example:

```js
// interfaces/Home/feature-data/home.api.js
export async function listNews() {
  // Calls the post endpoint and adapts the envelopes.
}
```

The UI should call the data boundary instead of importing transport clients
directly.

### Repository/API boundary

Every domain exposes its data through exactly one boundary:

- a `*.repository.js` file; or
- a `*.api.js` file.

The boundary calls `http` from `src/api/httpClient.js` and validates the payload
shape (`isArrayPayload` / `isObjectPayload` from `src/api/apiRepository.js`)
before adapting it. UI code only calls the async functions the boundary
exports, such as `listX()` / `getX()`.

Backend payloads are adapted in the data layer, not in components. Post
envelopes (`PostItem`) become UI posts through
`features/posts/repositories/postEnvelopeAdapter.js`.

Backend writes that do not exist yet are exposed as functions that fail with a
dedicated error (for example `ForumWritesUnavailableError`) and are hidden or
disabled in the UI through capability flags (`canWriteForums()`,
`canManageFollow`). Composer-style features (comments, replies, polls) are not
hidden: they stay usable and render a `PendingFeatureNotice` instead, so the
limitation is visible rather than silent.

### Loading, empty and error states

Lists never render their empty state while the first request is pending. The
shared `PostItemList` takes `isLoading`, and the other lists show a
`role="status"` loading message. Loading is derived (the requested key differs
from the last settled key) so the first render after a navigation already
reports loading instead of flashing "nothing here". The forum detail waits for
the forum and its first posts together, so it appears once, complete.

**Cross-references:**

- README.md `📂 Repository Structure` key-files table
  (`src/api/httpClient.js`, `src/api/apiRepository.js`).

### Cursor-based pagination

The backend uses cursor-based pagination for posts, comments, and lists.
Responses include `items`, `nextCursor` (or `null`), `hasMore`, `limit`, and
the echoed `source`/`types`. Hooks and repositories pass the returned
`nextCursor` as the `cursor` query parameter on subsequent requests. The UI
renders pages in the returned order without re-sorting.

Every paginated list also offers an explicit control: `LoadMoreButton`
(`components/buttons/LoadMoreButton`) renders "Show more" while the backend
reports another page, switches to a retry state after an error and is disabled
while a page loads. `PostItemList` accepts it through its `loadMore` prop
(`{ hasMore, isLoading, error, onLoadMore }`). Automatic loading (scroll
sentinels) can run alongside it.

Pagination status by surface:

| Surface | Load more |
| --- | --- |
| Post comments and replies | Button plus scroll sentinels |
| Home feed (Following and Forums tabs) | Button (`useHomePostState`, `listNewsPage`) |
| History, Profile timeline, Notifications | Button (own "Show more") |
| Forum home and forum detail posts | Not wired yet: the data layer returns `nextCursor`, the hooks discard it |
| Search results (news, people) | Not wired yet: one page, and a result cap in the controller |
| Trend detail | Not applicable: the backend returns one selection |
| Lists, followed users, forum discovery and search | Not paginated by the backend |

Home's Following tab fetches posts from every author and keeps the followed
ones, so a loaded page can add no visible post.

Comment deep links (notifications) do not depend on pagination: the detail
requests `GET .../comments/{commentId}?replyId=` once and merges the thread into
the loaded comments, then scrolls to the reply. Only a reply beyond the 50-reply
window of that response falls back to paging the replies.

For lists, `newsLoaded` indicates whether the list's posts are in memory; it
does not indicate whether `preview` or `newsCount` exist. Those are
denormalized on the list overview from `GET /lists`.

**Cross-references:**

- Backend README **📰 Posts Feed** and **Lists** (cursor semantics, sort
  values, `preview`, `newsCount`).
- README.md `🔌 Backend API Consumed` (cursor pagination in the posts row).

### Media architecture

The frontend consumes media as the `url` field returned by the backend; it
never builds local file paths from storage configuration. `VITE_MEDIA_ORIGIN`
must match the backend's `PUBLIC_BASE_URL` exactly (cross-repo coupling), and
it is reflected in the Vite CSP `img-src`, `media-src`, and `connect-src`
directives.

Allowed MIME
types and `MAX_MEDIA_SIZE_BYTES` are backend concerns documented in the

backend README **🖼️ Media Storage** section.

**Cross-references:**

- README.md `🌐 Environment Variables` (`VITE_MEDIA_ORIGIN`) and
  `🔌 Backend API Consumed` (media rows).
- Backend README **🖼️ Media Storage**.

---

## 🔐 Authentication Architecture

All authenticated requests go through the shared HTTP client at
`src/api/httpClient.js`.

### Session state

`src/application/auth/authSession.js` holds an in-memory `AUTH_STATE` with
`accessToken` and `user`. It exposes `persistClientAuthSession`,
`clearClientAuthSession`, `readClientAccessToken`, `readClientAuthUser`,
`hasClientAuthSession`, and subscriber notification via
`subscribeClientAuthSession`. Tokens live in client session state only — never
in `localStorage`.

The refresh token lives **only** in the backend's HttpOnly cookie (`refreshToken`).
It never touches JavaScript. The browser rounds it back to the backend on
login, refresh, and logout requests because the HTTP client sends
`credentials: "include"`.

### API calls

`src/application/auth/authApi.js` provides:

- `fetchAuthenticatedUser()` — `GET /auth/me`, returns a normalized public
  profile via `normalizeUserShape` from `src/contracts/normalizers`.
- `logoutAuthenticatedSession()` — `POST /auth/logout` (`auth: false`,
  `retryOnAuth: false`), then `clearClientAuthSession()` in a `finally`.

`src/application/auth/AuthSessionRouter.jsx` bootstraps the session (calls
`POST /auth/refresh` once) before the app shell renders, so protected routes
start with a valid access token when a refresh cookie is present.

### HTTP client behavior

`src/api/httpClient.js`:

- Attaches `Authorization: Bearer <accessToken>` to requests marked
  `auth: true` (default).
- Sends `credentials: "include"` on every request so the HttpOnly refresh
  cookie round-trips.
- On a `401` response (when `auth` is true and not already retrying), calls
  `POST /auth/refresh` once (deduplicated via `refreshPromise`), persists the
  new access token, and retries the original request. If refresh fails, the
  client session is cleared and the original error is thrown.
- `parseJson` throws `HttpRequestError` (with `status`, `payload`, `response`)
  on non-JSON or empty bodies.

### Login flow

The `/login` route is public. `resolveAuthFromPath` and `buildLoginPath` in
`authSession.js` resolve a safe post-auth return path from the `?from=` query
parameter, router state, or a fallback (home). Every candidate passes through
`resolveSafeReturnPath` to prevent open redirects.

Protected routes (feed, posts, lists, forums, followed users, media) require a

valid access token. Public routes (login, public post detail, health/readiness)
do not.

**Cross-references:**

- README.md `🔐 Authentication` (frontend summary).
- Backend README **🔐 Authentication Endpoints**, **Login**, **Refresh**,
  **Logout**, **Current User** (payloads and cookie behavior).

---

## 🧭 Routing Architecture

The app uses React Router with lazy-loaded routes and a `Suspense` boundary
whose fallback is `AppBootSplash`. `AppRouter.jsx` registers the route tree:

- `/` redirects to `/home`.
- `/login` and `/signup` are public, outside the shell.
- All other routes live inside `AppShellLayout`, which provides the shared
  viewport wrapper and 3-column scaffold.
- An `AppRouteErrorBoundary` wraps routes so a render failure in one page does
  not blank the whole shell; it resets when the pathname changes.

### Route hosts and connectors

`BrowserRouteHost` wraps routed content in the shell host. Route connectors
adapt specific pages:

- `PostEntityRouteHost` — hosts post detail/media for scope `u` (user) or `f`
  (forum), with optional media mode.
- `ScopedProfileRouteConnector` — hosts profile views (`/u/{handle}`, tabbed
  variants).
- `ForumsRouteConnector` — hosts forums hub, overview tabs, forum detail, and
  forum detail tabs.

### Deep links

Scoped deep dynamic routing supports:

- `/u/{handle}` — profile detail.
- `/f/{forumId}` — forum detail.
- `/u/{ownerSlug}/{postType}/{publicId}` — user-owned post detail.
- `/f/{ownerSlug}/{postType}/{publicId}` — forum-owned post detail.
- Media variants of the above post-detail paths.
- Profile routes may carry a `returnTo` path. Changing profile tabs preserves
  that path and other query parameters, including a search `q`, so returning
  from a profile restores the originating search results.
- `/lists/{listId}` is a shared list-detail route. Profile Lists rows navigate
  to it; it is not owned exclusively by the Lists overview interface.

### View/scroll memory

View and scroll memory is scoped by page key. Routed list and forum
overview/detail views use distinct page keys (for example `lists` vs
`lists:{id}`) so each view restores its own scroll and remembered state instead
of sharing one snapshot. This is implemented in `pageMemoryStore.jsx`,
`ScopedViewRoute.jsx`, `PageViewStateScope.jsx`, and `DynamicScopedViewRoute.jsx`.

### Navigation bridges

Cross-view navigation is handled by bridges under
`src/application/navigation/bridges/`:

- `post/` — `usePostRouteBridge`, `postRouteService`, `postSelection`,
  `postScrollMemory`, `postRouteScrollPolicy`, `postNavigationPaths`,
  `postNavigationContract`, `postMediaRouteUtils`, `openPostDetailIfAvailable`,
  `nonMediaReturnPath`, `entityNormalizers`, `media/mediaNormalizers`.
- `profile/` — `profileNavigation`.
- `scope/` — `scopedRouteUtils`.

Navigation sections, scopes, and origin view paths live in
`src/application/navigation/sections.js`, `scopes.js`, and `originViewPaths.js`.

**Cross-references:**

- README.md `🚦 Application Routes` (route table).
- `docs/ThreeColumnScreenPolicy.md` (scaffold policy and exceptions).

---

## 🏗️ Build & CSP Architecture

`vite.config.mjs` configures the build and development server.

### Proxy

During `npm run dev`, Vite proxies `/api` requests to `VITE_API_PROXY_TARGET`
(`http://127.0.0.1:8000` by default), so the frontend can call the backend
using relative paths without CORS issues in local development.

### Content Security Policy

Three CSP variants are applied based on mode:

- **Dev** (`DEV_CSP`) — permissive `script-src` (`'unsafe-inline'`,
  `'unsafe-eval'`), `img-src`/`media-src`/`connect-src` allow `http://localhost:*`
  and `http://127.0.0.1:*` for local media and API.
- **Strict** (`STRICT_CSP(mediaOrigin)`) — production build; `script-src 'self'`,
  `connect-src` limited to `'self'`, `https:`, `wss:`, plus the configured
  `mediaOrigin`; `img-src`/`media-src` include `'self'`, `data:`, `https:`,
  and `mediaOrigin`.
- **Preview** (`PREVIEW_CSP(mediaOrigin)`) — preview build; similar to strict
  but without `wss:` in `connect-src`.

`mediaOrigin` comes from `VITE_MEDIA_ORIGIN` and must match the backend's
`PUBLIC_BASE_URL`.

### Path aliases and environment

- `@` → `src`

`__VITE_ENV__` exposes only the whitelisted client env vars
(`VITE_API_URL`, `VITE_DEFAULT_LANGUAGE`) to the browser. `VITE_MEDIA_ORIGIN` and `VITE_API_PROXY_TARGET` are
server-only (used by Vite config, not exposed to client code).

### Bundle splitting

`manualChunks` splits `vendor` (node_modules), `i18n` (`src/i18n/`), and
`app-state` (`src/application/state/`, `src/application/auth/`,
`src/application/routeShell/`) into separate chunks.

**Cross-references:**

- README.md `⚙️ Development Setup` (Vite proxy note) and
  `🌐 Environment Variables` (`VITE_MEDIA_ORIGIN`, `VITE_API_PROXY_TARGET`).
- `vite.config.mjs`.

---

## Data ownership

The frontend owns no application data. Users, posts, forums, lists, trends,
notifications and history live in the backend database; the example
collections (`collections/`, identical in both repositories) feed the backend
seed workflow and are not read at runtime (`scripts/seed_database.mjs` can also
load them into a local database). They are a seed snapshot, not a live database mirror; compare
authenticated API results when investigating data mismatches. See
`collections/DATA_GUIDE.md` for the observed following-count discrepancy.

## Domain contract notes

### Lists

- The backend owns the ordering of a list's posts. The frontend sends the
  selected sort criteria (`manual`, `recent`, `oldest`, `addedRecent`,
  `addedFirst`, `popular`) and renders the returned order without re-sorting.
- `GET /lists` returns each list with a denormalized `preview` (the same shape
  as a list post) and `newsCount`, so the overview does not load every list's
  posts.
- Another user's public lists come from `GET /users/{userId}/lists` (profile Lists
  tab). A list that is neither the user's own nor saved is loaded with
  `GET /lists/{listId}` into the list context flagged `isExternal`, so its detail
  view works like any other list while the overview never shows it. Saving it
  clears the flag; unsaving sets it again.
- Another user's public list shows a bookmark (save / unsave) instead of the
  actions menu, in list rows and in the list detail; the user's own lists keep the
  menu (edit, add posts, delete) and show `Yours` instead of their handle.
- Ordering: only private lists the user owns support manual order, by drag and
  drop (`movePostToIndex` sends only the moved post's new `position`). Sorting a
  public list is view-only, and leaving a list detail drops its loaded posts
  (`clearListPosts`), so the next visit starts from the list's own order.
- A list's posts load on demand from `GET /lists/{listId}/posts`. `newsLoaded`
  says whether those posts are in memory; it does not say whether counts or
  previews exist.
- Profile Lists displays the authenticated user's saved lists on their own
  profile and public lists on another user's profile. The public-list lookup
  accepts either the profile's user id or handle. Opening a public list uses
  the shared `GET /lists/{listId}` detail route.

### Posts

- Feed: `GET /posts` accepts `source` (`global` | `users` | `forums`,
  default `global`), repeatable `types` (`news` and/or `opinion`), `limit`
  (1–50, default 20), and `cursor`. Response uses cursor-based pagination
  (`items`, `nextCursor`, `hasMore`, `limit`, `source`, `types`).
- Public post detail: `GET /posts/{scope}/{ownerSlug}/{postType}/{publicId}`
  requires no authentication. `scope` is `u` (user-owned) or `f` (forum-owned).
  `ownerSlug` is the owner's handle without `@` (case-insensitive) for `u`, or
  the forum route slug **or its `_id`** for `f` (the API emits the `_id` as the
  route segment when a forum has no slug). A missing/inactive owner answers 404
  (`User not found.`); a missing or non-public post answers 404
  (`Post not found.`).
- Interactions: `POST`/`DELETE /posts/{...}/vote` (`value: 1` like, `-1`
  dislike) and `POST /posts/{...}/repost` (idempotent per user/post).
- Comments: `GET /posts/{...}/comments` and
  `GET /posts/{...}/comments/{commentId}/replies`, cursor-paginated
  (limit 1–50, default 10), plus `GET /posts/{...}/comments/{commentId}?replyId=`
  to open one thread outside the loaded pages (used by notification links). Each parent comment embeds a preview of its replies
  (`replies`, `repliesLimit`, `repliesNextCursor`, `hasMoreReplies`). Threads
  have two levels only: a reply to a reply is stored as another direct reply of
  the root comment and starts with an `@handle` mention. Notifications point to
  the thread root (`source.commentId`) and the reply (`replyId`). There is
  no endpoint to create comments or replies yet.
- Creation: `POST /posts` with `{ type, text, container, visibility,
  attachments, status }`.
- Opinion text is normalized consistently for list/envelope and detail
  responses: use the first non-empty value from `opinionData.context`,
  `context`, and the entity's top-level `text`. The API body remains top-level
  `text`; opinion metadata may be nested under `opinionData`.
- The frontend renders the returned order without re-sorting; backend owns
  ordering and visibility filtering.

### Users

- `GET /users` returns the public profiles followed by the authenticated user
  (`items`, `count`).
- `GET /users/following` is expected to return the same followed users in
  compact form (`id`, `handle`, `displayName`, `avatarUrl`). Home renders the
  returned items independently of loaded posts; completeness depends on the
  live API data. See `collections/DATA_GUIDE.md` for the observed discrepancy.
- People search results pass their `avatarUrl` to the shared `Avatar`
  component; initials are the fallback when the URL is absent or the image
  cannot load.
- `GET /users/{user_id}` returns the public profile plus a preview of up to 10 recent public news
  documents published in the user's own container (`recentNews`,
  `hasMoreNews`, `recentNewsLimit`). News written inside a forum belongs to that
  forum and never appears on the public profile.
  Whenever a card is shown in one view, its other views (detail, media) must
  stay reachable.
- `GET /users/{userId}/posts` lists visible posts in a user's profile
  container, cursor-paginated.

### Auth

- `POST /auth/login` (identifier + password + optional `remember`), `POST
  /auth/refresh` (HttpOnly cookie rotation), `POST /auth/logout` (HttpOnly
  cookie revocation), `GET /auth/me` (Bearer). Full payloads are in the
  backend README **🔐 Authentication Endpoints** section.

### Forums

- All forums are public to authenticated users: they can be found by search
  (`GET /search/forums`, the Forums search box, which covers every forum) or in
  discovery (`GET /forums/discover`).
- `GET /forums` lists forums joined by the authenticated user.
- `GET /forums/{idOrSlug}` returns one forum (used by direct links).
- `GET /forums/{forumId}/posts` lists visible posts published in a forum,
  cursor-paginated. News are visible to everyone entering the forum detail;
  forum-only opinions are included only if the authenticated user belongs to
  the forum.
- Forum lists in search, My Forums, and Suggested display the current user's
  role chip when `myRole` is present. The Forums Home tab is a post feed with
  a joined-forum banner filter, not a forum-list surface.
- Forum posts never appear in the global feed or in news search. They appear in
  the forum detail and, for forums the user belongs to, in Home › Forums and
  Forums › Home.

### Explore and trends

- `GET /explore/timelines` and `GET /explore/top-trends` return trends.
- `GET /explore/trends/{trendId}/posts` returns the news of a trend. Trends do
  not store their posts yet (they will be AI-generated), so the backend picks
  them: posts listed in the trend's optional `postIds`, then posts mentioning
  words of its topic, then recent public news. The detail is never empty while
  public news exist.

### Featured Sources

- `GET /featured-sources` returns up to three active registered users with
  public profiles. UI shape:
  `{ id, handle, displayName, initials, avatarUrl, bio }`. `avatarUrl` may be
  `null` and `bio` may be empty; the frontend does not generate identity
  fallbacks.

### Media

- `POST /media` (multipart, field `file`), `GET /media/{media_id}`,
  `DELETE /media/{media_id}`. All require Bearer authentication. The frontend
  consumes the `url` field from responses; never builds local file paths.
  Allowed MIME types and size limits are backend concerns.

**Cross-references:**

- Backend README endpoint sections (**📰 Posts Feed**, **✍️ Post Creation**,
  **💬 Post Comments**, **🏛️ Forums**, **⭐ Featured Sources**, **👤 User
  Posts**, **🖼️ Media Storage**, **🔐 Authentication Endpoints**).
- README.md `🔌 Backend API Consumed` (endpoint table).

---

## Component Guidelines

Components should be:

- Small
- Reusable
- Easy to test
- Accessible
- Not tightly coupled to raw backend payloads
- Not responsible for API details

### Component layout

`src/components/` is grouped by purpose, never by "utility". A new component goes
into the group that describes what it is; a new group is created only when no
existing one fits.

| Group | Contents |
| --- | --- |
| `users/` | `Avatar`, `AvatarPresenceIndicator`, `ProfileActionGroup`, `UserHandle`, `YouBadge` |
| `buttons/` | `IconButton`, `LoadMoreButton` |
| `feedback/` | `ConfirmationToast`, `PendingFeatureNotice`, `FeedbackToastRenderer`, `EmptyState`, feedback contexts |
| `modals/` | Modal dialogs (`ConfirmationDialog`, `ListEditorModal`, `PostComposerModal`...) |
| `lists/` | `ListItem`, `ListContextMenu` and `ListDetail`: used by the Lists interface and by any surface that lists or opens lists (profile Lists tab) |
| `tags/` | `TagChip` |
| `texts/` | Text rendering helpers: `HighlightedText`, `MentionText` |
| `a11y/` | `VisuallyHidden` |
| `aside/`, `bars/`, `menus/`, `posts/` | Feature-level component families |

Every component lives in its own folder with an `index.js`; group barrels
(`users/index.js`, `modals/index.js`...) re-export the components that are
shared across the app.

### Contexts

Contexts live next to the domain that owns them, in a `contexts/` folder
(`components/posts/contexts/`, `components/feedback/contexts/`...). Each of
those folders has an `index.js` that is its public entry: other scopes import
`@/components/posts/contexts`, never `.../contexts/PostProfileContext`.
Only domain-agnostic infrastructure lives in `src/contexts/`:
`createCascadingActionContext` (an action that child components can override
and fall back to the parent's), `createProfileOpenContext` (named wrapper
used by the post and forum profile contexts) and `SidebarActionsContext`
(sidebar action overrides consumed by `layout/`, `NavigationSidebar` and the
page shells, so it is owned by none of them). A component must not import a
context of another domain; shared behavior is passed as props instead (for
example `MentionText` receives `onOpenProfile`).

### Shared kernels and public entries

A folder named `shared/` (for example `components/posts/shared/`) holds code that
several sibling components use. It is shared infrastructure, like `src/styles/`
and `src/utils/`: importing from it is legitimate reuse, and nothing inside it
may import from a sibling component. `components/posts/shared/` contains the
post style contract (`styles/`), avatar rendering (`avatar/`), media
normalization (`media/`), link previews (`links/`), `ReputationBadge`,
`PostCommentActionButton` and `PostItemSecondaryMenu`.

A component outside a folder imports that folder through its `index.js`
(`@/components/posts/postPage`, `@/components/bars/EntityFilterBar`,
`@/interfaces/Explore/providers`, `@/features/posts`), never through an internal
file, a `parts/` folder, a `styles/` folder or a `*.module.css` of another
component. Add the export to the owner's `index.js` instead of deep-importing.

### Features without a backend endpoint

A feature whose endpoint does not exist yet is never simulated. It stays visible
and says so:

- Composers and editors (comments, replies, polls, create forum, edit profile)
  render a `PendingFeatureNotice` and nothing typed is persisted.
- Entries of `SecondaryOptionsMenu` (the context menu of posts, profiles and
  forums) carry `pending: true`. Choosing one keeps the menu open and shows the
  notice instead of running an action. `buildSecondaryMenuItems` flags all of its
  entries; remove the flag from an item when its endpoint ships.

### Search filters and commands

Search boxes accept two kinds of filters, both still to be defined:

- **Commands:** tokens that start with a backslash (`\token`). While typing,
  `ExploreSearchBar` splits the input with `buildSearchSegments` and paints each
  command in the unified blue (`searchCommandToken`). This is presentation only:
  no command is parsed or executed yet and the full text, commands included, is
  what gets submitted. The set of commands and their meaning (type, author,
  forum, date...) is undefined; when it is defined, a command registry should
  live in `features/search/` and the tokenizer will validate against it.
- **Filter buttons:** the filter button next to the search boxes (Explore search,
  Forums, Lists) has no behavior yet. Filters chosen there and commands should
  produce the same filter model so they stay interchangeable.

### Shared UI helpers

- `PendingFeatureNotice` (`components/feedback/PendingFeatureNotice`): inline
  `role="note"` message for features whose backend endpoint does not exist yet.
  Used by the comment composer, the reply composer and poll options. Remove it
  when the endpoint ships.
- `YouBadge` (`components/users/YouBadge`) + `isCurrentUserHandle`
  (`features/user/repositories/currentUser`): content that belongs to the logged-in user shows a "You" badge instead of its
  handle (post header, comments, profile header).
- `HighlightedText` + `SearchHighlightProvider`
  (`components/texts/HighlightedText`): `SearchResults.page` provides the
  submitted query; post bodies and people rows render matches in bold. Outside
  a provider the text renders unchanged.
- `MentionText` (`components/texts/MentionText`): renders `@handle` mentions in
  blue and, when the caller passes `onOpenProfile`, makes them buttons that open
  that user's profile. It takes the callback as a prop and imports no domain
  context, so any surface (comments, posts, opinions, reply modal) can use it.
- `LoadMoreButton` (`components/buttons/LoadMoreButton`): explicit "Show more"
  control for cursor-paginated lists (see **Cursor-based pagination**).
- `VisuallyHidden` (`components/a11y/VisuallyHidden`): text for assistive
  technology only; its hiding rules live in its own CSS module because no global
  `.sr-only` utility exists.
- `useOptionalI18n` (`i18n/I18nContext`): like `useI18n` but returns an inert
  translator outside an `I18nProvider`; used by small leaves that can render in
  isolation.

Profile stat labels that use plural i18n keys (for example
`profile.stats.forumsMembership`) must receive a **number** as `count`; a
pre-formatted string skips the `_one`/`_other` variants.

Example:

```txt
PostCard
PostList
Avatar (components/users/Avatar)
CommentItem
FeedTabs
SettingsPanel
LanguageSelector
AccessibilityControls
```

---

## State Management

Use local state when the state only affects one component.

Use shared state only when several unrelated components need the same data.

Avoid global state for everything.

Possible state categories:

```txt
Local UI state
Shared application state
Server/cache state
Settings state
Authentication state
```

### Concrete stores

- `src/application/state/uiStore.jsx` — shared application state.
- `src/application/state/pageMemoryStore.jsx` — view/scroll memory scoped by
  page key (used by `ScopedViewRoute` and `DynamicScopedViewRoute`).
- `src/application/state/PageViewStateScope.jsx` and
  `src/application/state/context/ViewStateScopeContext.jsx` — page-view state
  scope context.

- `src/application/auth/authSession.js` — authentication state
  (`AUTH_STATE`: in-memory access token + user, subscribers); never
  `localStorage`.

Authentication state lives in the application auth layer and real protected
requests go through the shared HTTP client.

**Cross-references:**

- `🧭 Routing Architecture` (page-keyed view/scroll memory, `lists` vs
  `lists:{id}`).
- `🔐 Authentication Architecture` (AUTH_STATE, HttpOnly cookie).

---

## Error Handling

The UI supports:

- Loading states
- Empty states
- Error states
- Not found states
- Permission-related states in the future

Examples:

```txt
No posts available.
Unable to load comments.
User not found.
This content is no longer available.
```

### Error machinery

- `src/api/httpClient.js` defines `HttpRequestError` (with `status`,
  `payload`, `response`) and `resolveErrorMessage`, which extracts a
  human-readable message from backend payloads (`detail` string, `detail[].msg`,

  or `message`).
- `src/application/AppRouter.jsx` wraps routes in `AppRouteErrorBoundary`, so a
  render failure in one page does not blank the shell; the boundary resets when
  the pathname changes.
- On `401`, the HTTP client auto-refreshes via `POST /auth/refresh` once and
  retries; on refresh failure it clears the client session and surfaces the
  original error.

**Cross-references:**

- `src/api/httpClient.js` (`HttpRequestError`, `resolveErrorMessage`, 401
  refresh interceptor).
- `src/application/AppRouter.jsx` (`AppRouteErrorBoundary`).
- README.md `🔐 Authentication` (401 refresh summary).

---

## Performance Considerations

The project should avoid unnecessary rendering and large component trees.

Recommended practices:

- Split large components.
- Avoid unnecessary global state.
- Lazy-load heavy routes when useful (React Router `lazy` + `Suspense` with
  `AppBootSplash` fallback).
- Optimize images and media.
- Keep bundle size under control (`manualChunks` for vendor/i18n/app-state).

---

## Accessibility Considerations

Accessibility is part of the architecture, not an extra layer.

Components should be designed with:

- Semantic HTML
- Keyboard navigation
- Focus management
- Clear labels
- Reduced motion support
- Proper contrast
- Screen reader compatibility

**Cross-reference:** `docs/ACCESSIBILITY.md` (WCAG 2.2 AA principles, features,
patterns, and testing).

---

## Internationalization Considerations

Internationalization should be centralized.

The application should not hardcode interface text across components. All
client-facing copy must use the `t(...)` hook engine provided in
`src/i18n/`. Only static UI text should be translated. User-generated content
and backend-provided data should not be translated by the frontend i18n system.

Translation keys and locale resources live under `src/i18n/locales/`.

**Cross-reference:** README.md `🌐 Internationalization (i18n)`.

---

## Pending backend work

Frontend screens already exist for the following, but the backend has no
endpoint yet, so the UI keeps them unavailable:

1. Forum writes: create, edit, join, leave, roles, moderation, reports, rules and
   member lists.
2. Follow / unfollow and notification preferences.
3. AI-generated trends and their post association.
4. Comment and reply creation (`POST .../comments`) and poll publishing. These
   composers stay visible with a `PendingFeatureNotice`; nothing typed is saved.
5. Profile editing, and the actions of the secondary menus (mute, hide,
   subscribe, report, translate, share or mute a forum). They show a pending
   notice instead of acting.
6. Search filters and commands (see **Search filters and commands**).

## Recommended Data Flow

```txt
Page
  -> Hook
    -> Repository / *.api.js
      -> http client
        -> Backend API
```
