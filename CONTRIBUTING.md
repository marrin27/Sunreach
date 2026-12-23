# 🤝 Contributing to Sunreach (Frontend)

Thank you for your interest in contributing to Sunreach! Every contribution, no matter how small, helps improve the project.

Before you get started, please review this guide. It ensures a smooth, secure, and highly efficient workflow for both you and the maintainers.

---

## 📜 Code of Conduct

This project is committed to providing a welcoming, respectful, and inclusive environment for everyone.

By participating, you agree to abide by the project's `CODE_OF_CONDUCT.md`.

---

## 🧭 Project Scope

This repository contains the **frontend application** for **Sunreach**. All data comes from the backend API; the client never simulates server data.

* **The Mission:** Build an exceptionally clean, accessible, scalable, and modular UI.
* **The Architecture:** Keep the presentation layer (`src/interfaces/`) fully decoupled from the data layer (`src/features/*/repositories/` and the `feature-data/*.api.js` files). Components never talk to the HTTP client directly.

---

## ⚡ Quick Developer Onboarding

### 1. Prerequisites

* Node.js `>=20.9.0`
* npm `>=10.0.0`

### 2. Local Environment Setup

```bash
# 1. Fork this repository on GitHub and clone your fork:
git clone https://github.com/<your-username>/SunreachFrontend.git
cd SunreachFrontend

# 2. Install project dependencies:
npm install

# 3. Start the development server:
npm run dev
```

## 🐞 Reporting Bugs

Before opening a bug report, please:

* Search the existing Issues to avoid duplicates.

* Ensure the problem can be reproduced consistently.

* Include clear reproduction steps.
* Provide screenshots or recordings when reporting UI issues.
* Include browser, operating system, and version information when relevant.
  
## 💡 Suggesting New Features

We welcome ideas for improving Sunreach.

When suggesting a feature, please:

* Clearly explain the problem your proposal solves.
* Describe the expected behavior.
* Include mockups or diagrams whenever possible.
* Keep proposals focused on a single feature.

## 💬 Questions & Conversation

Use [GitHub Discussions](https://github.com/marrin27/SunreachFrontend/discussions) for questions, ideas, and open-ended conversation about the project. Use issues for reproducible bugs and concrete feature requests.

Discussions are public: do not post private or sensitive information, and follow the `CODE_OF_CONDUCT.md` in every space.

## 🔀 Branch Naming

To keep the network graph clean, always branch off from `main` using the following strict format: `type/short-descriptive-slug`.

| Branch Type | Target Domain | Example Reference |
| :--- | :--- | :--- |
| `feature/` | New UI capabilities or modules. | `feature/language-selector` |
| `fix/` | Bug remedies or visual regressions. | `fix/post-card-mobile-spacing` |
| `refactor/` | Structural code adjustments without feature mutations. | `refactor/profile-repository-cleanup` |
| `a11y/` | Direct accessibility compliance enhancements. | `a11y/keyboard-traversal-focus` |
| `i18n/` | Localization resources and translation schemas. | `i18n/add-french-dictionary` |
| `test/` | Adding Jest test specifications or pipeline validations. | `test/auth-modal-behavior` |
| `docs/` | Updates restricted strictly to markdown files. | `docs/update-architecture-blueprint` |

---

## 💾 Commit Messages

Sunreach follows the **Conventional Commits** specification.

Please write commit messages using the following format:

```text
type: short description
```

Examples:

* `feat: add language selector`
* `fix: resolve mobile navigation overlap`
* `refactor: simplify profile repository`
* `docs: update installation guide`
* `test: add authentication integration tests`
* `a11y: improve keyboard navigation`
* `i18n: add french translations`

Write commit messages in the imperative mood using lowercase.

Please keep commit messages concise and focused on a single logical change.

---

## 🧹 Coding Guidelines

To keep the codebase consistent:

* Document public functions and components with JSDoc, in English.
* Write small, focused React components.
* Avoid inline styles unless strictly necessary.
* Follow the ESLint configuration without disabling rules.
* Prefer reusable hooks and utility functions over duplicated logic.
* Remove unused imports, variables, and commented code before submitting a Pull Request.
* Keep functions and components as small and readable as possible.
  
---

## 📐 Frontend Architecture Guidelines

To prevent architectural drift, all contributions must strictly abide by these guardrails:

* **Decoupled Interfaces:** UI components inside `src/interfaces/` and `src/components/` must **never** import JSON data files or call the HTTP client directly.
* **Repository Isolation:** All backend requests live exclusively inside `src/features/*/repositories/` and interface-level `feature-data/*.api.js` files. There are no mocks or local fixtures.
* **Immutable Contracts:** When creating features, wrap data access inside reusable functional hooks or repository methods. Components should only consume data contracts, never raw backend payloads.
* **Component Layout:** Put new components in the group that describes them (`users/`, `buttons/`, `feedback/`, `texts/`...) with their own folder and `index.js`; see `docs/ARCHITECTURE.md` (Component layout). Contexts live in their domain's `contexts/` folder; a component never imports a context of another domain.
* **Tunable Constants:** Page sizes, render limits and durations go in `src/config/` (see `docs/TUNING.md`), not inline.
* **No Debug Code:** Production code must be clean. Do not commit debugging code such as `console.log()`, `alert()`, or temporary debugging helpers.

---

## 🌐 Specialized Code Assembly Guidelines

### ♿ Accessibility (a11y) Boundaries

* Enforce fully accessible semantic tags (`<main>`, `<article>`, `<nav>`) over arbitrary layout `<div>` containers.
* Ensure all interactive elements are fully keyboard accessible.
* Retain a visible, high-contrast outline focus map for keyboard navigation.
* Never rely solely on color codes to transmit state changes or errors.

### 🌍 Internationalization (i18n) Boundaries

* Every raw interface text string must pass through the `t(...)` hook orchestration mapped inside `src/i18n/`.
* **Do not translate user-generated content** (posts, user descriptions, comments, forum content).

### 📊 Seed Data

* Seed collections (`collections/`) are produced by the generators in `scripts/data_generators/` and belong to the backend seed workflow; the frontend never reads them. Change the generator, not the JSON.
* Do not commit videos or other media files you do not have the right to redistribute. Test videos are generated locally with `scripts/generate_test_videos.mjs`.
* **Security Lock:** Under no circumstances should real personal records, private credentials, or live API security hashes be committed.
* Keep generated data deterministic whenever possible to simplify testing.
  
---

## 🧪 Before Opening a Pull Request

Before opening a Pull Request, ensure the project passes all local quality checks.

Our CI pipeline will automatically reject Pull Requests that fail these validations.

```bash
# Validate code architecture, structural limits, and ensure no stray console logs exist:
npm run lint

# Confirm that Profile styles do not leak across modules:
npm run check:profile-css-boundaries

# Verify the health of the application by running the Jest test matrix:
npm run test
```

---

## 🚀 Submitting a Pull Request (PR)

1. Ensure all local checks pass.
2. Keep the Pull Request focused on a single logical change.
3. Link the related Issue whenever applicable.
4. Open your Pull Request against `main`.
5. Complete the Pull Request template.

```markdown
### Summary
- Brief bulleted summary highlighting the specific code mutations introduced.

### Rationale
- Why is this mutation required? What open issue does this resolve?

### Verification Checklist
- [ ] Ran `npm run lint` and all linting protocols passed.
- [ ] Ran `npm run test` and all structural tests passed.
- [ ] Attached graphic screenshots/screencasts if UI layouts were modified.
```

---

## ✍️ Developer Certificate of Origin (DCO)

Sunreach uses the **Developer Certificate of Origin (DCO)**.

By signing off your commits, you certify that you have the right to submit your contribution under the project's license.

Every commit must include a `Signed-off-by` line.

Pull Requests containing unsigned commits may be rejected until all commits are properly signed.

Create signed commits using:

```bash
git commit -s -m "Your commit message"
```

Git will automatically append:

```text
Signed-off-by: Your Name <your.email@example.com>
```

If you forgot to sign a commit:

```bash
git commit --amend --signoff
```

For more information, see the `DCO` file included in this repository.

---

## 📄 License

Unless explicitly stated otherwise, all accepted contributions will be licensed under the GNU Affero General Public License v3.0 or any later version, consistent with the project's LICENSE file.
