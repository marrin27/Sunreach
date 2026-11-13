# Architecture

This document explains the current frontend architecture of Sunreach and the intended direction for future development.

---

## Overview

Sunreach is transitioning from local mock repositories to real backend
endpoints. Some flows already call the backend and other flows still use local
data while their endpoints do not exist.

The architecture must make each transition explicit: a real endpoint replaces
the equivalent frontend simulation at its data boundary, while temporary mock
responsibilities stay documented in `docs/MOCK_DATA.md`.

---

## Main Principle

The main architectural principle is separation of concerns.

The application should avoid mixing:

- UI rendering
- Data loading
- Business rules
- Mock data structure
- Future API integration logic

A component should not need to know whether the data comes from mock data, an
API endpoint or another data source.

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
Mock Data Layer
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
|-- auth/
|   |-- authSession.js       In-memory AUTH_STATE (access token + user, subscribers).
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
|   |-- MockDataIndicator.jsx Temporary migration badge while any domain is mocked.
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
src/components/              Reusable components and complex modal systems.
src/contracts/               Unified entity contracts, timestamp resolution, and normalizers.
src/dataSource/              Canonical adapters deriving JS entities from collections/*.json; strips backend-only fields.
src/features/*/              Domain-driven workflows: repositories, hooks, contexts.
src/hooks/                   Cross-cutting structural custom React hooks.
src/i18n/                    Translation engines, schemas, context, interpolation helpers, locales.
src/interfaces/              Core application layout views (pages).
src/layout/                  Shared global viewport wrappers.
src/styles/                  Shared tokens, variable tables, base CSS variables.
src/test-utils/              Shared test mocks, providers, assertion helpers.
src/utils/                   Pure helper utility matrices.
src/api/
|-- httpClient.js            Shared HTTP client: getApiMode, isMockApiMode, getApiBaseUrl, 401 refresh interceptor.
`-- apiRepository.js         resolveApiOrMock / mutateApiOrMock repository boundary.
src/config/env.js            getEnv helper for VITE_* variables.
vite.config.mjs              Vite config: /api proxy, CSP headers, path aliases, manualChunks.
collections/                 JSON seed fixtures. See collections/DATA_GUIDE.md.
docs/                        Architecture blueprints, accessibility matrix, mock contracts.
public/                      Static asset binaries directly served by Vite.
scripts/                     Data generators, collection migrations, contract tooling, validation utilities.
```

**Cross-references:**
- README.md **📂 Repository Structure** (high-level directory table + key files).
- `collections/DATA_GUIDE.md` (collection schemas, relationships, import instructions).
- `docs/MOCK_DATA.md` (mock/real rules, repository boundary, migration order).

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

- Render interface elements
- Receive data through props or hooks
- Trigger user actions
- Show loading, empty and error states
- Stay as reusable as possible

The UI layer should not directly depend on the exact mock JSON structure when avoidable.

### Styling architecture

The project uses a hybrid CSS architecture:

- **Global CSS** in `src/styles/` — shared tokens, variable tables, base CSS variables.
- **CSS Modules** — component-scoped styles (`*.module.css`).
- **Isolated interface stylesheets** — per-view styles under `src/interfaces/`.

`scripts/check_profile_css_boundaries.mjs` (`npm run check:profile-css-boundaries`)
verifies that profile layout styles do not couple across modules.

3-column views must use `AppThreeColumnScreen` as the single source of truth for
`layoutStyles.page`, `layoutStyles.layout`, `layoutStyles.contentRegion`, and
`AppThreeColumnScreen.module.css` classes (`threeColumnLayout`,
`threeColumnMain`, `threeColumnAside`, `threeColumnAsideInner`). Documented
exceptions: Explore, Profile, and `PostDetailPanel` with `withThreeColumnLayout`.

**Cross-references:**
- README.md `🛠️ Tech Stack` (hybrid CSS summary).
- `docs/ThreeColumnScreenPolicy.md` (scaffold policy and exceptions).
- `scripts/check_profile_css_boundaries.mjs` (boundary validation script).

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

- Load mock JSON data
- Prepare data for the UI
- Simulate future API functions
- Centralize data access
- Make future backend integration easier

Example:

```js
// interfaces/Home/feature-data/home.api.js
export async function listNews() {
  // Mock mode may read local data.
  // Real mode calls the post endpoint.
}
```

The UI should call the data boundary instead of importing mock datasets or
transport clients directly.

### Repository/API boundary

Every domain exposes its mock-or-real behavior through exactly one boundary:

- a `*.repository.js` file; or
- a `*.api.js` file.

The boundary uses `resolveApiOrMock` / `mutateApiOrMock` from
`src/api/apiRepository.js`, or a direct `isMockApiMode()` check from
`src/api/httpClient.js`.

`resolveApiOrMock` and `mutateApiOrMock` take `{ path, mockResolver, validate, domain }`.
When `isMockApiMode(domain)` is true, the mock resolver runs. Otherwise the
real API path is fetched via `http.get` / `http.post`, optionally validated.

An eslint `no-restricted-imports` rule forbids files under
`src/interfaces/`, `src/components/`, `src/application/`, and
`src/features/*/hooks/` from importing a `*.mock.js` file, directly or
transitively through a sync mock-only function. UI code must only call the
gated async functions exported by the repository, such as `listX()` /
`getX()`.

Adapters for real payloads are production code, even if first written for a
mock. Code reachable from a real-mode branch must not import a `*.mock.js`
file; otherwise the eventual `find src -name "*.mock.js" -delete` purge breaks
real mode. Put shared adapters in a module without the `.mock` suffix and let
the mock resolver call it, not the other way around.

Known exception to remove: `lists.repository.js` imports
`adaptPostDocumentToUiEntity` from `postDocument.repository.mock.js` in its
real-mode branch (list posts and list preview). Move that adapter before the
final purge.

**Cross-references:**
- `docs/MOCK_DATA.md` "The repository/API boundary" and "Mock import
  restriction" (authoritative mock rules).
- README.md `📂 Repository Structure` key-files table
  (`src/api/httpClient.js`, `src/api/apiRepository.js`).

### Cursor-based pagination

The backend uses cursor-based pagination for posts, comments, and lists.
Responses include `items`, `nextCursor` (or `null`), `hasMore`, `limit`, and
the echoed `source`/`types`. Hooks and repositories pass the returned
`nextCursor` as the `cursor` query parameter on subsequent requests. The UI
renders pages in the returned order without re-sorting.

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

Mock media uses local `simulated-media/images`, `simulated-media/videos`, and
`simulated-media/audios` URLs (see `collections/DATA_GUIDE.md`). Allowed MIME
types and `MAX_MEDIA_SIZE_BYTES` are backend concerns documented in the
backend README **🖼️ Media Storage** section.

**Cross-references:**
- README.md `🌐 Environment Variables` (`VITE_MEDIA_ORIGIN`) and
  `🔌 Backend API Consumed` (media rows).
- `collections/DATA_GUIDE.md` "Media".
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
- `docs/MOCK_DATA.md` (auth is a real domain, not mocked).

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
- `MockDataIndicator` renders below the shell while any domain is mocked.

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
- `docs/MOCK_DATA.md` "Mock-data indicator removal" (MockDataIndicator).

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
- `@collections` → `collections`

`__VITE_ENV__` exposes only the whitelisted client env vars
(`VITE_API_MODE`, `VITE_API_URL`, `VITE_DEFAULT_LANGUAGE`, `VITE_MOCK_DOMAINS`)
to the browser. `VITE_MEDIA_ORIGIN` and `VITE_API_PROXY_TARGET` are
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

## Mock Data Layer

This layer contains local JSON files that simulate backend responses.

Examples:

```txt
collections/
src/dataSource/
*.mock.js
```

Responsibilities:

- Simulate users
- Simulate posts
- Simulate comments
- Simulate post lists
- Simulate settings
- Simulate notifications

Mock data should be realistic enough to test UI behavior, but it must not
include real personal data.

The mock/real split is provisional and designed to be deleted in full — env
vars, `isMockApiMode()`, every `.mock.js` file — once the backend covers 100%
of the app. The forced-override list lives in `VITE_MOCK_DOMAINS` and is the
single source of truth; do not duplicate it here. Read `.env` directly.

**Cross-references:**
- `docs/MOCK_DATA.md` (authoritative mock rules, `.mock.js` convention,
  repository boundary, migration/purge order, featured-sources contract).
- `collections/DATA_GUIDE.md` (collection schemas, relationships, import).
- README.md `📊 Mock Data & Future REST Migration` (domain status table).

---

## Domain contract notes

### Lists

- The backend owns the ordering of a list's posts. The frontend sends the
  selected sort criteria (`manual`, `recent`, `oldest`, `addedRecent`,
  `addedFirst`, `popular`) and renders the returned order without re-sorting.
- `GET /lists` returns each list with a denormalized `preview` (the same shape
  as a list post) and `newsCount`, so the overview does not load every list's
  posts.
- A list's posts load on demand from `GET /lists/{listId}/posts`. `newsLoaded`
  says whether those posts are in memory; it does not say whether counts or
  previews exist.
- Mock mode must follow the same contract, so switching a domain to real mode
  does not change the UI.

### Posts

- Feed: `GET /posts` accepts `source` (`global` | `users` | `forums`,
  default `global`), repeatable `types` (`news` and/or `opinion`), `limit`
  (1–50, default 20), and `cursor`. Response uses cursor-based pagination
  (`items`, `nextCursor`, `hasMore`, `limit`, `source`, `types`).
- Public post detail: `GET /posts/{scope}/{ownerSlug}/{postType}/{publicId}`
  requires no authentication. `scope` is `u` (user-owned) or `f` (forum-owned).
  `ownerSlug` is the owner's handle without `@` (case-insensitive) for `u`, or
  the forum route slug for `f`. A missing/inactive owner answers 404
  (`User not found.`); a missing or non-public post answers 404
  (`Post not found.`).
- Interactions: `POST`/`DELETE /posts/{...}/vote` (`value: 1` like, `-1`
  dislike) and `POST /posts/{...}/repost` (idempotent per user/post).
- Comments: `GET /posts/{...}/comments` and
  `GET /posts/{...}/comments/{commentId}/replies`, cursor-paginated
  (limit 1–50, default 10).
- Creation: `POST /posts` with `{ type, text, container, visibility,
  attachments, status }`.
- The frontend renders the returned order without re-sorting; backend owns
  ordering and visibility filtering.

### Users

- `GET /users` returns the public profiles followed by the authenticated user
  (`items`, `count`).
- `GET /users/{user_id}` returns the public profile plus a preview of up to 10
  recent public news documents (`recentNews`, `hasMoreNews`,
  `recentNewsLimit`).
- `GET /users/{userId}/posts` lists visible posts in a user's profile
  container, cursor-paginated.

### Auth

- `POST /auth/login` (identifier + password + optional `remember`), `POST
  /auth/refresh` (HttpOnly cookie rotation), `POST /auth/logout` (HttpOnly
  cookie revocation), `GET /auth/me` (Bearer). Full payloads are in the
  backend README **🔐 Authentication Endpoints** section.

### Forums

- `GET /forums` lists forums joined by the authenticated user.
- `GET /forums/{forumId}/posts` lists visible posts published in a forum,
  cursor-paginated. Forum-only posts are included only if the authenticated
  user belongs to the post's forum.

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

Mock mode must follow the same contract as real mode for every domain above,
so switching a domain to real mode does not change the UI.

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
- Not tightly coupled to mock data
- Not responsible for API details

Example:

```txt
PostCard
PostList
UserAvatar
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

Even while using mock data, the UI should be designed to support:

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
- Avoid importing large mock datasets in unrelated components.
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
and mock data that represents backend data should not be translated by the
frontend i18n system.

Translation keys and locale resources live under `src/i18n/locales/`.

**Cross-reference:** README.md `🌐 Internationalization (i18n)`.

---

## Future Backend Integration

When the backend is implemented, the ideal migration path should be:

1. Keep most UI components unchanged.
2. Replace mock data services with API calls.
3. Add authentication and authorization logic.
4. Add real error handling.
5. Add loading states where necessary.
6. Add integration tests.

The frontend should be prepared for backend responses such as:

```txt
GET /posts
GET /posts/:id
GET /users/:id
GET /comments?postId=:id
GET /posts?source=home
GET /settings
```

This is only an example. Final API routes may be different.

---

## Recommended Data Flow

Example data flow:

```txt
Page
  -> Hook
    -> Service
      -> Mock JSON file
```

Future data flow:

```txt
Page
  -> Hook
    -> Service
      -> Backend API
```

This makes the migration from mock data to real backend easier.
