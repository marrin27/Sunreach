# 📰 Sunreach (Frontend)

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/status-early%20alpha-orange)](https://github.com/marrin27/Sunreach)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**Sunreach** is a modern social news web application built with **Vite, React 19, and React Router**. The project curates an interactive community experience, organizing modules for user posts, profiles, forums, customized lists, real-time notifications, activity history, and deep search/exploration.

> ⚠️ **Important Notice for Contributors**
> This project is in an **early, incomplete, and highly active development phase (Early Alpha)**. The frontend is moving from local mock repositories to the real backend API domain by domain: some domains already call the backend, while others still use local mock data. See `docs/MOCK_DATA.md` for the mock/real rules.

## ✨ Features

- Vite + React 19 + React Router SPA
- Hybrid CSS architecture (Global CSS, CSS Modules, and isolated interface stylesheets)
- Mock-to-real domain migration (`VITE_API_MODE`, `VITE_MOCK_DOMAINS`)
- Cursor-based pagination UI support
- Internationalization via custom localized context provider (`src/i18n/`)
- WCAG 2.2 Level AA accessibility targets (`docs/ACCESSIBILITY.md`)
- Jest + React Testing Library test suite
- ESLint and `check:profile-css-boundaries` validation

See the backend README **✨ Features** section for the sibling backend feature list.

---

## 🗺️ System Architecture

To accelerate development and separate concerns cleanly, the ecosystem is decoupled into two dedicated repositories:

1. **Frontend (This Repo):** User interface layers, routing mechanics, view styling, and local feature simulation.
2. **Backend (Sister Repo):** [SunreachBackend](https://github.com/marrin27/SunreachBackend) Manages database orchestration, persistent authentication, media handling, and core business logic.

```mermaid
flowchart TD
  Browser["Browser / Client"]
  Vite["Vite dev server / production build"]
  Router["React Router<br/>(src/application)"]
  UI["src/interfaces/<br/>(Pages & views)"]
  Hooks["src/hooks/ +<br/>src/features/*/repositories/"]
  Boundary["src/api/httpClient.js<br/>(Shared HTTP client)"]
  Backend["Backend API<br/>http://127.0.0.1:8000/api/v1"]
  Mock["src/dataSource/<br/>collections/*.json"]
  Mongo[("MongoDB")]:::external

  Browser --> Vite
  Vite --> Router
  Router --> UI
  UI --> Hooks
  Hooks --> Boundary

  Boundary -. real .-> Backend
  Boundary -. mock .-> Mock

  Backend --> Mongo

  classDef external fill:#f9f,stroke:#333,stroke-width:2px;
```

Flow summary: the browser loads the Vite-served SPA. React Router renders pages from `src/interfaces/`, which read data through hooks and domain repositories in `src/features/*/repositories/`. All data traffic passes through `src/api/httpClient.js`, which resolves real vs. mock per domain via `isMockApiMode(domain)` (`VITE_API_MODE` / `VITE_MOCK_DOMAINS`). Real mode calls the backend API; mock mode reads local canonical data from `src/dataSource/` and `collections/`.

See the backend README **🗺️ System Architecture** section for the sibling backend diagram, and `docs/ARCHITECTURE.md` for layer descriptions and data-flow guidelines.

---

## 🛠️ Tech Stack

* **Core UI:** React 19 + JavaScript (JSX).
* **Build Engine:** Vite.
* **Routing:** React Router (`src/application`).
* **Styling:** Hybrid CSS architecture (Global CSS, CSS Modules, and isolated interface stylesheets).
* **Mock Repositories:** Isolated data providers (`src/dataSource/`, `src/features/`, and `collections/`).
* **Internationalization:** Custom localized context provider (`src/i18n/`).
* **Testing Suite:** Jest + `jest-environment-jsdom` + React Testing Library.
* **Package Manager:** npm.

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

# 🚦 Operational Mode
# Options: 'mock' (uses local mock repositories) or 'real' (connects to the backend API)
VITE_API_MODE=real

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

# Comma-separated domains forced into mock mode even when VITE_API_MODE=real,
# for backend surfaces that are not live yet.
VITE_MOCK_DOMAINS=following,history,notifications,search,explore
```

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_MODE` | `mock` | `mock` or `real`. Global switch between local mock repositories and the backend API. |
| `VITE_API_URL` | `/api/v1` | Relative API path, proxied to the backend during dev via Vite. |
| `VITE_API_PROXY_TARGET` | `http://127.0.0.1:8000` | Dev proxy target for backend requests. Requires a running backend for real mode. |
| `VITE_MEDIA_ORIGIN` | `http://localhost:8000` | Media URL origin. ⚠️ Must match the backend's `PUBLIC_BASE_URL` exactly (cross-repo coupling). |
| `VITE_DEFAULT_LANGUAGE` | `en` | Default i18n language. |
| `VITE_MOCK_DOMAINS` | `following,history,notifications,search,explore` | Comma-separated domains forced to mock even in real mode. |

The full set of variables with defaults is also available in `.env.example`. Copy it to `.env` and adjust the values to match your local setup. Never commit `.env` with real credentials.

**Cross-references:**
- Backend README **🌱 Environment Variables** for the matching `PUBLIC_BASE_URL`, `CORS_ALLOWED_ORIGINS`, and `STORAGE_DRIVER` variables.
- `docs/MOCK_DATA.md` "Forcing a domain to mock independently of the global mode" for `VITE_MOCK_DOMAINS`.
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
| `/lists` | User-curated bookmarks and list management (overview and per-list detail routes with separate view/scroll state). |
| `/notifications` | Chronological interactive user notifications. |
| `/history` | Local user activity and read log history. |
| `/settings` | User configurations, UI parameters, and accessibility switches. |
| `/login` | Isolated authentication sandbox interface. |
| `/u/...`, `/f/...` | Scoped deep dynamic routing for profile detail and context navigation. |

---

## 🔐 Authentication

All authenticated requests go through the shared HTTP client at `src/api/httpClient.js`. The client:

- Attaches `Authorization: Bearer <accessToken>` to every request marked as authenticated.
- Sends `credentials: "include"` so the backend's HttpOnly refresh-token cookie round-trips on login, refresh, and logout.
- Automatically retries a `401` once by calling `POST /api/v1/auth/refresh` (cookie-based rotation). If refresh fails, the client session is cleared.
- Never stores tokens in `localStorage`; tokens live in client session state via `src/application/auth/authSession`.

Protected routes (feed, posts, lists, forums, followed users, media) require a valid access token. Public routes (login, public post detail, health/readiness) do not.

**Cross-reference:** The full backend login / refresh / logout / current-user request and response payloads are documented in the backend README **🔐 Authentication Endpoints** section. This frontend document intentionally does not repeat those payloads.

---

## 🔌 Backend API Consumed

The following backend endpoints are consumed by the frontend. Full request/response contracts, query-parameter semantics, and error codes live in the backend README; this table maps each endpoint to its frontend use.

| Endpoint | Method | Auth | Frontend use |
|---|---|---|---|
| `/api/v1/auth/login` | POST | No | Login |
| `/api/v1/auth/refresh` | POST | Cookie (HttpOnly) | Access-token refresh |
| `/api/v1/auth/logout` | POST | Cookie (HttpOnly) | Logout / refresh-token revocation |
| `/api/v1/auth/me` | GET | Bearer | Current user |
| `/api/v1/posts` | GET | Bearer | Personalized feed (cursor pagination: `source`, `types`, `limit`, `cursor`) |
| `/api/v1/posts/{scope}/{ownerSlug}/{postType}/{postId}` | GET | No | Public post detail |
| `/api/v1/posts/{...}/vote` | POST / DELETE | Bearer | Like / dislike |
| `/api/v1/posts/{...}/repost` | POST | Bearer | Repost |
| `/api/v1/posts/{...}/comments` | GET | Bearer | Parent comments for a post |
| `/api/v1/posts/{...}/comments/{commentId}/replies` | GET | Bearer | Replies to a comment |
| `/api/v1/posts` | POST | Bearer | Post creation |
| `/api/v1/users` | GET | Bearer | Followed users |
| `/api/v1/users/{user_id}` | GET | Bearer | User detail |
| `/api/v1/users/{userId}/posts` | GET | Bearer | User posts |
| `/api/v1/lists` | GET | Bearer | Lists overview (with `preview` and `newsCount`) |
| `/api/v1/lists` | POST | Bearer | Create list |
| `/api/v1/lists/{listId}/posts` | GET | Bearer | List posts (cursor-paginated) |
| `/api/v1/forums` | GET | Bearer | Forums hub |
| `/api/v1/forums/{forumId}/posts` | GET | Bearer | Forum posts |
| `/api/v1/featured-sources` | GET | Bearer | Featured sources rail |
| `/api/v1/media` | POST | Bearer | Media upload |
| `/api/v1/media/{media_id}` | GET | Bearer | Media metadata |
| `/api/v1/media/{media_id}` | DELETE | Bearer | Media deletion |
| `/api/v1/healthz` | GET | No | Backend process alive |
| `/api/v1/readyz` | GET | No | Backend can reach MongoDB |

List ordering is owned by the backend (`sort` values `manual`, `recent`, `oldest`, `addedRecent`, `addedFirst`, `popular`); the frontend renders the returned order without re-sorting. List responses include `preview` and `newsCount`. See the backend README **Lists** section and `docs/ARCHITECTURE.md` "Domain contract notes → Lists".

Media URLs are consumed as the `url` field returned by the backend; the frontend never builds local file paths. `VITE_MEDIA_ORIGIN` must match the backend's `PUBLIC_BASE_URL`. See the backend README **🖼️ Media Storage** section.

---

## ⚙️ Development Setup

### System Prerequisites

* Node.js `>=20.9.0`
* npm `>=10.0.0`
*(Engine limits are declared natively inside `package.json`).*

### Backend Dependency

Real mode (`VITE_API_MODE=real`) requires a running backend at `VITE_API_PROXY_TARGET` (`http://127.0.0.1:8000` by default). Start the backend first — see the backend README **🚀 Run the API** section. During `npm run dev`, Vite proxies `/api` requests to `VITE_API_PROXY_TARGET` (see `vite.config.mjs`).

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

* `npm run build`: Compiles production-optimized bundles into `dist/`.
* `npm run preview`: Locally serves the production build.
* `npm run lint`: Runs ESLint and project-specific validation scripts.
* `npm run test`: Fires the Jest suite sequentially.
* `npm run test:watch`: Runs Jest in active listener/watch mode.
* `npm run test:ci`: Executes testing pipelines optimized for CI/CD runners.
* `npm run check:profile-css-boundaries`: Programmatic test to check that profile layout styles do not couple across modules.

---

## 📂 Repository Structure

```txt
docs/                        Architecture blueprints, accessibility matrix, and mock contracts.
public/                      Static asset binaries directly served by Vite.
scripts/                     Data generators, collection migrations, contract tooling, and validation utilities.
src/application/             Global routers, view states, boundary providers, and core application shell.
src/contracts/               Unified entity contracts, timestamp resolution, and normalizers.
src/components/              Highly reusable components and complex modal systems.
src/dataSource/              Canonical data adapters, collection utilities, and schema governance.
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
|---|---|
| `src/api/httpClient.js` | Shared HTTP client; `getApiMode()`, `isMockApiMode(domain)`, `getApiBaseUrl()`, and the 401 refresh interceptor. |
| `src/api/apiRepository.js` | `resolveApiOrMock` / `mutateApiOrMock` repository boundary between real API and mock. |
| `src/application/AppRouter.jsx` | Routing shell; renders `MockDataIndicator` while any domain is mocked. |
| `src/application/auth/authSession.js` | Client access-token read/persist/clear (session state, never `localStorage`). |
| `src/dataSource/` | Canonical adapters deriving JS entities from `collections/*.json`; strips backend-only fields. |
| `collections/` | JSON seed fixtures (users, posts, lists, forums, etc.). See `collections/DATA_GUIDE.md`. |
| `vite.config.mjs` | Vite config: `/api` proxy to backend, CSP headers, path aliases. |

---

## 📊 Mock Data & Future REST Migration

Mock and real data are selected per domain (see `docs/MOCK_DATA.md` and `VITE_MOCK_DOMAINS` in `.env`). Domains that are still mocked query a local mock engine; the rest call the backend through the shared HTTP client. **Do not wire ad-hoc remote APIs inside individual views**.

| Domain | Status | Backed by |
|---|---|---|
| posts | Real | Backend API |
| users | Real | Backend API |
| auth | Real | Backend API |
| lists | Real | Backend API |
| forums | Real | Backend API |
| featured sources | Real | Backend API |
| media | Real | Backend API |
| following | Mock | Local mock (in `VITE_MOCK_DOMAINS`) |
| history | Mock | Local mock |
| notifications | Mock | Local mock |
| search | Mock | Local mock |
| explore | Mock | Local mock |

The `VITE_MOCK_DOMAINS` value in `.env` is the single source of truth for the mock split. Do not duplicate that list here — it will go stale. Read `.env` directly (see `docs/MOCK_DATA.md` "Forcing a domain to mock independently of the global mode").

* **Canonical data:** Sourced from `src/dataSource/` (posts, comments, notifications, users, lists, follows, trends).
* **Feature repositories:** Contained within `src/features/*/repositories/`.
* **Seed collections:** JSON fixtures under `collections/` (posts, post_comments, notifications, users, forums, and more).
* More details: See `docs/MOCK_DATA.md`.

**The Migration Blueprint:** As each domain's backend endpoint goes live, its local adapters in `src/dataSource/` and `src/features/*/repositories/` will be cleanly replaced with network clients without forcing a rewrite of the visual `src/interfaces/` layouts.

---

## 🌐 Internationalization (i18n)

All client-facing copy must use the `t(...)` hook engine provided in `src/i18n/`. **Hardcoded UI string tokens in components are strictly prohibited**. Raw backend mockup data text fields are excluded from this client translation layer.

* Translation keys and locale resources live under `src/i18n/locales/`.

---

## ♿ Accessibility

Accessibility is a fundamental design principle of SunReach, not an optional enhancement.

The project aims to conform to **WCAG 2.2 Level AA** wherever applicable and incorporates accessibility considerations throughout the entire application, including navigation, media, forms, reusable components and user preferences.

Current accessibility goals include:

* Full keyboard navigation.
* Consistent focus management across the SPA.
* Screen reader compatibility through semantic HTML and appropriate ARIA usage.
* Configurable accessibility preferences (contrast, text size, reduced motion, feed density and more).
* Accessible multimedia (alternative text, captions and playback controls).
* Responsive and device-independent interactions.

Accessibility is considered a cross-cutting concern and should be taken into account when developing every new feature or reusable component.

For implementation details, development guidelines and reusable accessibility patterns, see **docs/ACCESSIBILITY.md**.

---

## 🔒 Security Notes

* `VITE_*` variables are public and exposed to the browser — never put secrets, tokens, or private URLs in them.
* Never hardcode external avatar/CDN URLs (see `docs/MOCK_DATA.md` "Do not hardcode external avatar URLs").
* Tokens are held in client session state (`src/application/auth/authSession`); refresh uses the backend's HttpOnly cookie via `credentials: "include"`.
* Content Security Policy is configured in `vite.config.mjs` (dev, strict, and preview variants).
* Password hashes and refresh-token hashes are stored only by the backend; see the backend README **🔒 Security Notes** for backend-side rules (never commit `.env`, strong `JWT_SECRET_KEY`, short access tokens, refresh-token rotation).

---

## 📚 Documentation

Additional documentation is available in the `docs/` directory.

* CONTRIBUTING.md
* CODE_OF_CONDUCT.md
* SECURITY.md
* AUTHORS.md
* DCO
* LICENSE
* docs/ARCHITECTURE.md
* docs/MOCK_DATA.md
* docs/ACCESSIBILITY.md
* docs/ThreeColumnScreenPolicy.md
* collections/DATA_GUIDE.md

---

## 🤝 Code Quality & Contribution Policies

We welcome community collaboration to scale this project rapidly! To participate, please note:

* **Branch Security:** Direct pushes to `main` are restricted. All alterations require an open Pull Request.
* **Pre-flight Checks:** You must run `npm run lint` and `npm run test` cleanly before opening your PR. Failing pipelines or residual debugging flags (`console.log`) will get flagged automatically.
* **Developer Certificate of Origin (DCO):** Every commit must be signed off using `git commit -s`. The DCO certifies that you have the right to submit your contribution under the project's license.
* Ready to contribute? Please read `CONTRIBUTING.md`, review the open Issues, and feel free to submit a Pull Request.
* Please follow our `CODE_OF_CONDUCT.md` to help maintain a welcoming and respectful community.
* Security vulnerabilities should be reported according to the instructions in `SECURITY.md`.

---

## 📄 License & Shared Ownership

This project is open-source software distributed under the terms of the **GNU AGPL v3 (Affero General Public License)**.

* **Authorship Rights:** You maintain individual ownership of your specific contributions, and your profile will be recorded inside `AUTHORS.md`.
* **Contributions:** By contributing to this project, you agree that your contributions will be licensed under the GNU AGPL v3 (or any later version), while retaining copyright over your own contributions.
* **Copyleft Security:** Under AGPL v3 terms, anyone hosting a modified version of this frontend or its companion backend as a network service **is legally bound to make their source code adjustments publicly available**.
* Full text documentation can be read inside the `LICENSE` file.
