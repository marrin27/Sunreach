# 📰 Sunreach (Frontend)

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/status-early%20alpha-orange)](https://github.com/marrin27/SunreachFrontend)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Backend](https://img.shields.io/badge/backend-SunreachBackend-009688)](https://github.com/marrin27/SunreachBackend)

**Sunreach** is a modern social news web application built with **Vite, React 19, and React Router**. The project curates an interactive community experience, organizing modules for user posts, profiles, forums, customized lists, real-time notifications, activity history, and deep search/exploration.

> ⚠️ **Important Notice for Contributors**
> This project is in an **early, incomplete, and highly active development phase (Early Alpha)**. Every read now goes through the real backend API. Some write flows have no backend endpoint yet (forum create/edit/join/leave, follow/unfollow, notification and preference persistence, comment/reply creation, polls). They are never simulated: forum, follow and preference actions are reported as unavailable, while the comment, reply and poll composers stay visible and show a "pending endpoint" notice.

## ✨ Features

- Vite + React 19 + React Router SPA
- Hybrid CSS architecture (Global CSS, CSS Modules, and isolated interface stylesheets)
- Backend-driven data: every read goes through one shared HTTP client, with explicit loading, empty and error states
- One shared `Avatar` component (photo, or blue initials when there is no photo or it fails to load)
- Reusable components grouped by purpose under `components/` (`users/`, `buttons/`, `feedback/`, `texts/`, `tags/`, `a11y/`...): `VisuallyHidden`, `PendingFeatureNotice`, `YouBadge` (marks the logged-in user's own content), `HighlightedText` (bold search matches) and `MentionText` (blue `@handle` mentions that open the user's profile)
- Cursor-based pagination UI support, with a shared `LoadMoreButton` ("Show more") on comments, replies and the Home feed
- Tunable constants (page sizes, render limits, timings) in one place: `src/config/` (see `docs/TUNING.md`)
- Internationalization via custom localized context provider (`src/i18n/`)
- WCAG 2.2 Level AA accessibility targets (`docs/ACCESSIBILITY.md`)
- Jest + React Testing Library test suite
- ESLint validation

See the backend README **✨ Features** section for the sibling backend feature list.

---

## 🔗 Ecosystem

Sunreach is split in two repositories that are developed together:

| Repository | Role | Stack |
| :--- | :--- | :--- |
| [SunreachFrontend](https://github.com/marrin27/SunreachFrontend) (this repository) | User interface: routing, views and client-side state. | React 19, Vite |
| [SunreachBackend](https://github.com/marrin27/SunreachBackend) | REST API: authentication, business logic, persistence and media. | FastAPI, MongoDB |

To run the full application, start the backend first (see its Quick Start) and then the frontend. Both repositories are in early alpha: use the `main` branch of each one, and matching release tags once they are published.

Two settings must match across them: the backend's `PUBLIC_BASE_URL` and the frontend's `VITE_MEDIA_ORIGIN`. The `collections/` directory is identical in both (see `collections/DATA_GUIDE.md`).

---

## 🗺️ System Architecture

To separate concerns cleanly, the frontend only presents data and the sibling backend owns the data and the business logic (see [Ecosystem](#-ecosystem)).

```mermaid
flowchart TD
  Browser["Browser / Client"]
  Vite["Vite dev server / production build"]
  Router["React Router<br/>(src/application)"]
  UI["src/interfaces/<br/>(Pages & views)"]
  Hooks["src/hooks/ +<br/>src/features/*/repositories/"]
  Boundary["src/api/httpClient.js<br/>(Shared HTTP client)"]
  Backend["Backend API<br/>http://127.0.0.1:8000/api/v1"]
  Mongo[("MongoDB")]:::external

  Browser --> Vite
  Vite --> Router
  Router --> UI
  UI --> Hooks
  Hooks --> Boundary

  Boundary --> Backend

  Backend --> Mongo

  classDef external fill:#f9f,stroke:#333,stroke-width:2px;
```

Flow summary: the browser loads the Vite-served SPA. React Router renders pages from `src/interfaces/`, which read data through hooks and domain repositories in `src/features/*/repositories/`. All data traffic passes through `src/api/httpClient.js`, which calls the backend API, attaches the access token and refreshes it on `401`.

See the backend README **🗺️ System Architecture** section for the sibling backend diagram, and `docs/ARCHITECTURE.md` for layer descriptions and data-flow guidelines.

---

## 🛠️ Tech Stack

- **Core UI:** React 19 + JavaScript (JSX).
- **Build Engine:** Vite.
- **Routing:** React Router (`src/application`).
- **Styling:** Hybrid CSS architecture (Global CSS, CSS Modules, and isolated interface stylesheets).
- **Data access:** Domain repositories in `src/features/*/repositories/` over the shared HTTP client.
- **Internationalization:** Custom localized context provider (`src/i18n/`).
- **Testing Suite:** Jest + `jest-environment-jsdom` + React Testing Library.
- **Package Manager:** npm.

---

## 🚧 Project Status

Sunreach is currently under active development.

Features, APIs, folder structures and documentation may change until the first stable release.

Community contributions are welcome, although some discussions may take place before large architectural changes are accepted.

---

## 🌐 Environment Variables

Create a `.env` file in the frontend root by copying `.env.example` and adjusting the values to match your local setup. Only non-sensitive, public-safe values belong here — `VITE_*` variables are exposed to the browser, so never put secrets or tokens in them.

```env
# ==============================================================================
# Sunreach - FRONTEND ENVIRONMENT VARIABLES (VITE)
# ==============================================================================
# Instructions: Copy this file to '.env' or '.env.local' in the same directory
# and adjust the values to match your local setup. Only place non-sensitive,
# public-safe values here. Never commit secrets, tokens, or private URLs.

# 🌐 API Orchestration
# Relative path used by the frontend; proxied to the backend below during
# local dev (see vite.config.mjs). Keep this relative so it also works as-is
# behind any reverse proxy in non-local environments.
VITE_API_URL=/api/v1

# Target the local dev proxy forwards VITE_API_URL requests to.
VITE_API_PROXY_TARGET=http://127.0.0.1:8000

# ⚠️ Must match the backend's PUBLIC_BASE_URL (backend/.env or equivalent)
# exactly. Kept as two separate values for now (no shared config layer) -
# revisit when Docker Compose is introduced, e.g. a shared root .env or the
# backend exposing its public_base_url via a small public config endpoint
VITE_MEDIA_ORIGIN=http://localhost:8000

# 🌍 Localization Default
VITE_DEFAULT_LANGUAGE=en
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `/api/v1` | Relative API path, proxied to the backend during dev via Vite. |
| `VITE_API_PROXY_TARGET` | `http://127.0.0.1:8000` | Dev proxy target for backend requests. Requires a running backend for real mode. |
| `VITE_MEDIA_ORIGIN` | `http://localhost:8000` | Media URL origin. ⚠️ Must match the backend's `PUBLIC_BASE_URL` exactly (cross-repo coupling). |
| `VITE_DEFAULT_LANGUAGE` | `en` | Default i18n language. |

The full set of variables with defaults is also available in `.env.example`. Copy it to `.env` and adjust the values to match your local setup. Never commit `.env` with real credentials.

**Cross-references:**

- Backend README **🌱 Environment Variables** for the matching `PUBLIC_BASE_URL`, `CORS_ALLOWED_ORIGINS`, and `STORAGE_DRIVER` variables.
- `vite.config.mjs` — `/api` is proxied to `VITE_API_PROXY_TARGET` during `npm run dev`.

---

## 🚦 Application Routes

| Route | Scope & Description |
| :--- | :--- |
| `/` | Application root. Automatically redirects to Home. |
| `/home` | Primary customized news feed. |
| `/explore` | Discovery, query search, and trending topics. |
| `/following` | Activity feeds from followed profiles. |
| `/forums` | Forums hub, queries, and specific forum viewboards. |
| `/lists` | User-curated bookmarks and list management. The shared per-list detail route can also be opened from a profile's public Lists tab. |
| `/notifications` | Chronological interactive user notifications. |
| `/history` | Local user activity and read log history. |
| `/settings` | User configurations, UI parameters, and accessibility switches. |
| `/login` | Isolated authentication sandbox interface. |
| `/u/...`, `/f/...` | Scoped deep routes for profile detail/tabs and context navigation. Profile tab changes preserve the return path, including a search query, so Back returns to the originating results. |

---

## 🔐 Authentication

All authenticated requests go through the shared HTTP client at `src/api/httpClient.js`. The client:

- Attaches `Authorization: Bearer <accessToken>` to every request marked as authenticated.
- Sends `credentials: "include"` so the backend's HttpOnly refresh-token cookie round-trips on login, refresh, and logout.
- Automatically retries a `401` once by calling `POST /api/v1/auth/refresh` (cookie-based rotation). If refresh fails (or times out after 5 s), or the retried request is rejected again, the client session is cleared and the user is sent to login. When the backend cannot be reached at startup, `AppConnectionError` shows a message with a retry button instead of a blank page or the login screen.
- Per-user state that lives outside React or above the router (list context, page memory, forum/poll/notification caches, composer) registers a reset in `src/application/auth/sessionScope.js`; it runs on logout and when another account takes over, so nothing of the previous user survives.
- Never stores tokens in `localStorage`; tokens live in client session state via `src/application/auth/authSession`.

Protected routes (feed, posts, lists, forums, followed users, media) require a valid access token. Public routes (login, public post detail, health/readiness) do not.

**Cross-reference:** The full backend login / refresh / logout / current-user request and response payloads are documented in the backend README **🔐 Authentication Endpoints** section. This frontend document intentionally does not repeat those payloads.

---

## 🔌 Backend API Consumed

The following backend endpoints are consumed by the frontend. Full request/response contracts, query-parameter semantics, and error codes live in the backend README; this table maps each endpoint to its frontend use.

| Endpoint | Method | Auth | Frontend use |
| --- | --- | --- | --- |
| `/api/v1/auth/login` | POST | No | Login |
| `/api/v1/auth/refresh` | POST | Cookie (HttpOnly) | Access-token refresh |
| `/api/v1/auth/logout` | POST | Cookie (HttpOnly) | Logout / refresh-token revocation |
| `/api/v1/auth/me` | GET | Bearer | Current user |
| `/api/v1/posts` | GET | Bearer | Personalized feed (cursor pagination: `source`, `types`, `limit`, `cursor`) |
| `/api/v1/posts/{scope}/{ownerSlug}/{postType}/{postId}` | GET | No | Public post detail |
| `/api/v1/posts/{...}/vote` | POST / DELETE | Bearer | Like / dislike |
| `/api/v1/posts/{...}/repost` | POST | Bearer | Repost |
| `/api/v1/posts/{...}/comments` | GET | Bearer | Parent comments for a post (each embeds a preview of its replies) |
| `/api/v1/posts/{...}/comments/{commentId}/replies` | GET | Bearer | Replies to a comment |
| `/api/v1/posts/{...}/comments/{commentId}` | GET | Bearer | One comment thread (notification deep links) |
| `/api/v1/posts` | POST | Bearer | Post creation |
| `/api/v1/users` | GET | Bearer | Followed users (full profiles, Following page) |
| `/api/v1/users/following` | GET | Bearer | Followed users, compact (`id`, `handle`, `displayName`, `avatarUrl`) for the Home filter bar |
| `/api/v1/users/{user_id}` | GET | Bearer | User detail (profile, own-container `recentNews`, `stats.forumMemberships`) |
| `/api/v1/users/{userId}/posts` | GET | Bearer | User posts |
| `/api/v1/users/{userId}/lists` | GET | Bearer | Public lists created by a user (Lists tab of a profile) |
| `/api/v1/users/{userIdOrHandle}/lists` | GET | Bearer | Public lists for a profile's Lists tab (lookup by id or handle) |
| `/api/v1/users/discover` | GET | Bearer | People discovery |
| `/api/v1/lists` | GET | Bearer | Lists overview (with `preview` and `newsCount`) |
| `/api/v1/lists` | POST | Bearer | Create list |
| `/api/v1/lists/{listId}` | GET | Bearer | One readable list (opening a public list that is not the user's own or saved) |
| `/api/v1/lists/{listId}` | GET | Bearer | List detail, including public lists opened from a profile |
| `/api/v1/lists/{listId}/posts` | GET | Bearer | List posts (cursor-paginated) |
| `/api/v1/forums` | GET | Bearer | Forums joined by the user |
| `/api/v1/forums/discover` | GET | Bearer | Forums the user can discover |
| `/api/v1/forums/{idOrSlug}` | GET | Bearer | One forum (direct links) |
| `/api/v1/forums/{forumId}/posts` | GET | Bearer | Forum posts |
| `/api/v1/search/news` | GET | Bearer | News search |
| `/api/v1/search/people` | GET | Bearer | People search (profile photos use the returned `avatarUrl`) |
| `/api/v1/search/forums` | GET | Bearer | Forum search (all forums, used by the Forums search box) |
| `/api/v1/explore/timelines` | GET | Bearer | Trends per tab |
| `/api/v1/explore/top-trends` | GET | Bearer | Top trends |
| `/api/v1/explore/trends/{trendId}/posts` | GET | Bearer | News shown in a trend detail |
| `/api/v1/notifications` | GET | Bearer | Notifications |
| `/api/v1/history` | GET / POST / DELETE | Bearer | Viewing history |
| `/api/v1/featured-sources` | GET | Bearer | Featured sources rail |
| `/api/v1/media` | POST | Bearer | Media upload |
| `/api/v1/media/{media_id}` | GET | Bearer | Media metadata |
| `/api/v1/media/{media_id}` | DELETE | Bearer | Media deletion |
| `/api/v1/healthz` | GET | No | Backend process alive |
| `/api/v1/readyz` | GET | No | Backend can reach MongoDB |

List ordering is owned by the backend (`sort` values `manual`, `recent`, `oldest`, `addedRecent`, `addedFirst`, `popular`); the frontend renders the returned order without re-sorting. Only private lists the user owns can be reordered (drag and drop with a handle next to each post's menu, sending the moved post's new `position`); public lists, the user's own included, only offer view-only sorting that is never saved, so each visit starts from the list's own order. List responses include `preview` and `newsCount`. See the backend README **Lists** section and `docs/ARCHITECTURE.md` "Domain contract notes → Lists".

Media URLs are consumed as the `url` field returned by the backend; the frontend never builds local file paths. `VITE_MEDIA_ORIGIN` must match the backend's `PUBLIC_BASE_URL`. See the backend README **🖼️ Media Storage** section.

---

## ⚙️ Development Setup

### System Prerequisites

- Node.js `>=20.9.0`
- npm `>=10.0.0`
*(Engine limits are declared natively inside `package.json`).*

### Backend Dependency

The app requires a running backend at `VITE_API_PROXY_TARGET` (`http://127.0.0.1:8000` by default). Start the backend first — see the backend README **🚀 Run the API** section. During `npm run dev`, Vite proxies `/api` requests to `VITE_API_PROXY_TARGET` (see `vite.config.mjs`).

### Example data (optional)

With a local MongoDB running, you can load `collections/` from this repository:

```bash
node scripts/seed_database.mjs --db news_social_app --dry-run   # preview
node scripts/seed_database.mjs --db news_social_app
```

It **clears and reloads** every collection that has a JSON file. Use the same database name as the backend's `MONGO_DB_NAME`; `MONGO_URI` defaults to `mongodb://localhost:27017`, and non-local hosts are refused unless you pass `--force`. It does not create indexes or backfill list previews: for a complete seed, use the backend's `scripts/seed_database.py`.

The seed videos are not included. To generate synthetic ones with audio (requires [ffmpeg](https://ffmpeg.org/) in your `PATH`), pass the backend media directory:

```bash
node scripts/generate_test_videos.mjs ../SunreachBackend/.dev-media
```

### Installation

```bash
npm install
```

### Local Server Launch

```bash
npm run dev
```

Vite will serve the local instance, usually pointing to: `http://localhost:5173`

### Operational Scripts

- `npm run build`: Compiles production-optimized bundles into `dist/`.
- `npm run preview`: Locally serves the production build.
- `npm run lint`: Runs ESLint and project-specific validation scripts.
- `npm run test`: Fires the Jest suite sequentially.
- `npm run test:watch`: Runs Jest in active listener/watch mode.
- `npm run test:ci`: Executes testing pipelines optimized for CI/CD runners.

---

## 📂 Repository Structure

```txt
docs/                        Architecture blueprints and accessibility matrix.
public/                      Static asset binaries directly served by Vite.
scripts/                     Data generators, collection migrations, contract tooling, and validation utilities.
src/application/             Global routers, view states, boundary providers, and core application shell.
src/contracts/               Unified entity contracts, timestamp resolution, and normalizers.
src/components/              Reusable components grouped by purpose (users, buttons, feedback, texts, tags, a11y, modals, posts...).
src/config/                  Tunable constants (pagination, rendering, timing) and public env access.
src/contexts/                Domain-agnostic context factories; domain contexts live next to their domain.
src/features/                 Domain-driven workflows and isolated feature repositories.
src/hooks/                    Cross-cutting structural custom React hooks.
src/i18n/                     Translation engines, schemas, context, and interpolation helpers.
src/interfaces/               Core application layout views.
src/layout/                   Shared global viewport wrappers.
src/styles/                   Shared tokens, variable tables, and base CSS variables.
src/test-utils/               Shared test mocks, providers, and assertion helpers.
src/utils/                    Pure helper utility matrices.
```

Key files:

| File | Role |
| --- | --- |
| `src/api/httpClient.js` | Shared HTTP client; `getApiBaseUrl()` and the 401 refresh interceptor. |
| `src/api/apiRepository.js` | Payload shape guards (`isArrayPayload`, `isObjectPayload`). |
| `src/application/AppRouter.jsx` | Routing shell and route error boundary. |
| `src/application/auth/authSession.js` | Client access-token read/persist/clear (session state, never `localStorage`). |
| `src/application/auth/sessionScope.js` | Registry of per-user resets run on logout or account change. |
| `src/application/AppConnectionError.jsx` | Full-screen error when the backend cannot be reached at startup. |
| `src/components/users/Avatar/` | The single avatar component used by every surface. |
| `src/components/feedback/PendingFeatureNotice/` | Inline notice for features whose backend endpoint does not exist yet. |
| `collections/` | Example JSON datasets, identical to the backend's `collections/` (see `collections/DATA_GUIDE.md`). They are an optional starting point so the data does not have to be generated from scratch: use your own backend data if you prefer. The frontend does not read them and they are not a live database mirror. |
| `vite.config.mjs` | Vite config: `/api` proxy to backend, CSP headers, `@` path alias. |

---

## 📊 Data Sources

All domains are served by the backend: posts, users, auth, lists, forums, featured sources, media, following, history, notifications, search and explore. There is no mock mode and no local fixture layer; screens show a loading state while data is requested, then either the data, an empty state or an error.

Known gaps, handled as unavailable rather than simulated:

- Forum writes (create, edit, join, leave, roles, moderation, reports) — `canWriteForums()` is `false`.
- Follow / unfollow and notification preferences — no endpoint yet.
- Comment and reply creation, and poll publishing — no endpoint yet; the composers stay visible with a `PendingFeatureNotice` and nothing typed there is saved.
- Create forum, edit profile and the secondary (context) menu actions — the editors and menus stay visible and show a pending notice; nothing is saved.
- Search filters (filter buttons and `\` commands) — commands are only highlighted for now; see `docs/ARCHITECTURE.md` (Search filters and commands).
- Trends: `GET /explore/trends/{trendId}/posts` uses a temporary selection (posts attached to the trend, then topic matches, then recent public news) until trends are AI-generated.

**Do not wire ad-hoc remote APIs inside individual views**: every request goes through a domain repository in `src/features/*/repositories/` (or an interface-level `feature-data/*.api.js`) and the shared HTTP client.

---

## 🌐 Internationalization (i18n)

All client-facing copy must use the `t(...)` hook engine provided in `src/i18n/`. **Hardcoded UI string tokens in components are strictly prohibited**. Backend-provided text fields (user content) are excluded from this client translation layer.

- Translation keys and locale resources live under `src/i18n/locales/`.

---

## ♿ Accessibility

Accessibility is a fundamental design principle of SunReach, not an optional enhancement.

The project aims to conform to **WCAG 2.2 Level AA** wherever applicable and incorporates accessibility considerations throughout the entire application, including navigation, media, forms, reusable components and user preferences.

Current accessibility goals include:

- Full keyboard navigation.
- Consistent focus management across the SPA.
- Screen reader compatibility through semantic HTML and appropriate ARIA usage.
- Configurable accessibility preferences (contrast, text size, reduced motion, feed density and more).
- Accessible multimedia (alternative text, captions and playback controls).
- Responsive and device-independent interactions.

Accessibility is considered a cross-cutting concern and should be taken into account when developing every new feature or reusable component.

For implementation details, development guidelines and reusable accessibility patterns, see **docs/ACCESSIBILITY.md**.

---

## 🔒 Security Notes

- `VITE_*` variables are public and exposed to the browser — never put secrets, tokens, or private URLs in them.
- Never hardcode external avatar/CDN URLs; avatars come from the backend `avatarUrl` through the shared `Avatar` component.
- Tokens are held in client session state (`src/application/auth/authSession`); refresh uses the backend's HttpOnly cookie via `credentials: "include"`.
- Content Security Policy is configured in `vite.config.mjs` (dev, strict, and preview variants).
- Password hashes and refresh-token hashes are stored only by the backend; see the backend README **🔒 Security Notes** for backend-side rules (never commit `.env`, strong `JWT_SECRET_KEY`, short access tokens, refresh-token rotation).

---

## 📚 Documentation

Additional documentation is available in the `docs/` directory.

- CONTRIBUTING.md
- CODE_OF_CONDUCT.md
- SECURITY.md
- AUTHORS.md
- DCO
- LICENSE
- docs/ARCHITECTURE.md
- docs/ACCESSIBILITY.md
- docs/TUNING.md
- docs/ThreeColumnScreenPolicy.md
- collections/DATA_GUIDE.md (example data, identical in the frontend and backend repositories)

---

## 🤝 Code Quality & Contribution Policies

We welcome community collaboration to scale this project rapidly! To participate, please note:

- **Branch Security:** Direct pushes to `main` are restricted. All alterations require an open Pull Request.
- **Pre-flight Checks:** You must run `npm run lint` and `npm run test` cleanly before opening your PR. Failing pipelines or residual debugging flags (`console.log`) will get flagged automatically.
- **Developer Certificate of Origin (DCO):** Every commit must be signed off using `git commit -s`. The DCO certifies that you have the right to submit your contribution under the project's license.
- Ready to contribute? Please read `CONTRIBUTING.md`, review the open Issues, and feel free to submit a Pull Request.
- Please follow our `CODE_OF_CONDUCT.md` to help maintain a welcoming and respectful community.
- Security vulnerabilities should be reported according to the instructions in `SECURITY.md`.

---

## 📄 License & Shared Ownership

This project is open-source software distributed under the terms of the **GNU AGPL v3 (Affero General Public License)**.

- **Authorship Rights:** You maintain individual ownership of your specific contributions, and your profile will be recorded inside `AUTHORS.md`.
- **Contributions:** By contributing to this project, you agree that your contributions will be licensed under the GNU AGPL v3 (or any later version), while retaining copyright over your own contributions.
- **Copyleft Security:** Under AGPL v3 terms, anyone hosting a modified version of this frontend or its companion backend as a network service **is legally bound to make their source code adjustments publicly available**.
- Full text documentation can be read inside the `LICENSE` file.
