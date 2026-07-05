# 🤝 Contributing to Sunreach (Frontend)

Thank you for your interest in contributing to Sunreach! Every contribution, no matter how small, helps improve the project.

Before you get started, please review this guide. It ensures a smooth, secure, and highly efficient workflow for both you and the maintainers.

---

## 🤝 Code of Conduct

This project is committed to providing a welcoming, respectful, and inclusive environment for everyone.

By participating, you agree to abide by the project's `CODE_OF_CONDUCT.md`.

---

## 🧭 Project Scope

This repository contains the **frontend application** for **Sunreach**. Since the production backend is currently detached, the client simulates server synchronization.

* **The Mission:** Build an exceptionally clean, accessible, scalable, and modular UI.
* **The Architecture:** Keep the presentation layer (`src/interfaces/`) fully decoupled from the data layer (`src/repositories/`). This guarantees that when the real REST API goes live, we can swap data clients without breaking the interface.

---

## ⚡ Quick Developer Onboarding

### 1. Prerequisites

* Node.js `>=20.9.0`
* npm `>=10.0.0`

### 2. Local Environment Setup

```bash
# 1. Fork this repository on GitHub and clone your fork:
git clone https://github.com/<your-username>/Sunreach.git
cd Sunreach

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
  
## 🔀 Branch Naming

To keep the network graph clean, always branch off from `main` using the following strict format: `type/short-descriptive-slug`.

| Branch Type | Target Domain | Example Reference |
| :--- | :--- | :--- |
| `feature/` | New UI capabilities or modules. | `feature/language-selector` |
| `fix/` | Bug remedies or visual regressions. | `fix/feed-card-mobile-spacing` |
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

* Prefer TypeScript strict typing whenever possible.
* Write small, focused React components.
* Avoid inline styles unless strictly necessary.
* Follow the ESLint configuration without disabling rules.
* Prefer reusable hooks and utility functions over duplicated logic.
* Remove unused imports, variables, and commented code before submitting a Pull Request.
* Keep functions and components as small and readable as possible.
  
---

## 📐 Frontend Architecture Guidelines

To prevent architectural drift while the application relies on mock engines, all contributions must strictly abide by these guardrails:

* **Decoupled Interfaces:** UI components inside `src/interfaces/` and `src/components/` must **never** import JSON data files natively.
* **Repository Isolation:** All network simulations, dummy data arrays, and state selectors must live exclusively inside `src/repositories/`, `src/features/`, and `src/mockData/`.
* **Immutable Contracts:** When creating features, wrap data access inside reusable functional hooks or repository methods. Components should only consume data contracts, never the raw mockup structure.
**No Debug Code:** Production code must be clean. Do not commit debugging code such as `console.log()`, `alert()`, or temporary debugging helpers.

---

## 🌐 Specialized Code Assembly Guidelines

### ♿ Accessibility (a11y) Boundaries

* Enforce fully accessible semantic tags (`<main>`, `<article>`, `<nav>`) over arbitrary layout `<div>` containers.
* Ensure all interactive elements are fully keyboard accessible.
* Retain a visible, high-contrast outline focus map for keyboard navigation.
* Never rely solely on color codes to transmit state changes or errors.

### 🌍 Internationalization (i18n) Boundaries

* Every raw interface text string must pass through the `t(...)` hook orchestration mapped inside `src/i18n/`.
* **Do not translate dynamic user-generated simulation fields** (such as dummy posts, user text descriptions, comment arrays, or forum mock threads).

### 📊 Mock Data Assembly

* Keep mock arrays consistent with future production SQL database schemas.
* **Security Lock:** Under no circumstances should real personal records, private credentials, or live API security hashes be committed.
* Keep mock data deterministic whenever possible to simplify testing.
  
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

Sunreach uses the **Developer Certificate of Origin (DCO)** instead of a Contributor License Agreement (CLA).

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
