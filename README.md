# 📰 Sunreach (Frontend)

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/status-early%20alpha-orange)](https://github.com/marrin27/Sunreach)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**Sunreach** is a modern social news web application built with **Vite, React 19, and React Router**. The project curates an interactive community experience, organizing modules for user posts, profiles, forums, customized lists, real-time notifications, activity history, and deep search/exploration.

> ⚠️ **Important Notice for Contributors**
> This project is in an **early, incomplete, and highly active development phase (Early Alpha)**. The frontend is moving from local mock repositories to the real backend API domain by domain: some domains already call the backend, while others still use local mock data. See `docs/MOCK_DATA.md` for the mock/real rules.

---

## 🚧 Project Status

Sunreach is currently under active development.

Features, APIs, folder structures and documentation may change until the first stable release.

Community contributions are welcome, although some discussions may take place before large architectural changes are accepted.

---

## 🗺️ System Architecture

To accelerate development and separate concerns cleanly, the ecosystem is decoupled into two dedicated repositories:

1. **Frontend (This Repo):** User interface layers, routing mechanics, view styling, and local feature simulation.
2. **Backend (Sister Repo):** [SunreachBackend](https://github.com/marrin27/SunreachBackend) Manages database orchestration, persistent authentication, media handling, and core business logic.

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

## ⚙️ Development Setup

### System Prerequisites

* Node.js `>=20.9.0`
* npm `>=10.0.0`
*(Engine limits are declared natively inside `package.json`).*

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

---

## 📊 Mock Data & Future REST Migration

Mock and real data are selected per domain (see `docs/MOCK_DATA.md` and `VITE_MOCK_DOMAINS` in `.env`). Domains that are still mocked query a local mock engine; the rest call the backend through the shared HTTP client. **Do not wire ad-hoc remote APIs inside individual views**.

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

## 📚 Documentation

Additional documentation is available in the `docs/` directory.

* CONTRIBUTING.md
* CODE_OF_CONDUCT.md
* SECURITY.md
* AUTHORS.md
* DCO
* LICENSE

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
